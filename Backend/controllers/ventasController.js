const { poolPromise, sql } = require('../config/database');

// Crear venta con sus productos
const crearVenta = async(req, res) => {
    try {
        const pool = await poolPromise;
        const { id_usuario, productos } = req.body;

        if (!productos || productos.length === 0) {
            return res.status(400).json({
                mensaje: 'La compra debe incluir al menos un producto'
            });
        }

        const resVenta = await pool.request()
            .input('ID_Usuario', sql.Int, id_usuario)
            .execute('sp_CrearVenta');

        const id_venta = resVenta.recordset[0].Id_Venta;
        const codigo_factura = resVenta.recordset[0].Factura_Codigo;

        // Registrar detalles de productos
        for (const prod of productos) {
            await pool.request()
                .input('ID_Venta', sql.Int, id_venta)
                .input('ID_Producto', sql.Int, prod.id_producto)
                .input('Cantidad', sql.Int, prod.cantidad)
                .execute('sp_AgregarDetalleVenta');
        }

        res.status(201).json({
            mensaje: 'La venta se registró exitosamente',
            id_venta: id_venta,
            codigo_factura: codigo_factura
        });

    } catch(error) {
        console.error('Error al procesar la venta:', error);
        res.status(500).json({
            mensaje: 'No se pudo crear la venta',
            error: error.message
        });
    }
};

// Confirmar pago de la venta
const confirmarPago = async(req, res) => {
    try {
        const pool = await poolPromise;
        const { id_venta, metodoPago } = req.body;

        const resultado = await pool.request()
            .input('ID_Venta', sql.Int, id_venta)
            .input('Metodo_Pago', sql.VarChar(20), metodoPago)
            .execute('sp_ConfirmarPago');

        res.status(200).json({
            mensaje: 'Pago confirmado exitosamente',
            venta: resultado.recordset[0]
        });

    } catch(error) {
        console.error('Error al confirmar el pago:', error);
        res.status(500).json({
            mensaje: 'No se pudo procesar el pago',
            error: error.message
        });
    }
};


// Procesar compra completa desde Checkout
const procesarCheckout = async (req, res) => {
    let transaccion;
    let transaccionIniciada = false;
    try {
        // 1. Comprobar sesión
        if (!req.session || !req.session.usuario) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión para realizar una compra.'
            });
        }
        // 2. Comprobar rol
        if (req.session.usuario.Rol !== 'Comprador') {
            return res.status(403).json({
                mensaje: 'No tienes permiso para realizar compras.'
            });
        }
        const { productos, metodoPago } = req.body;
        // 3. Validar método de pago
        if (!['Tarjeta', 'Bitcoin'].includes(metodoPago)) {
            return res.status(400).json({
                mensaje: 'El método de pago no es válido.'
            });
        }
        // 4. Validar productos
        if (!Array.isArray(productos) || productos.length === 0) {
            return res.status(400).json({
                mensaje: 'La compra debe incluir al menos un producto.'
            });
        }
        if (productos.length > 50) {
            return res.status(400).json({
                mensaje: 'La compra contiene demasiados productos.'
            });
        }
        // Agrupar productos repetidos y validar cantidades
        const productosAgrupados = new Map();
        for (const producto of productos) {
            const idProducto = Number(producto.id_producto);
            const cantidad = Number(producto.cantidad);
            if (
                !Number.isSafeInteger(idProducto) ||
                idProducto <= 0 ||
                !Number.isSafeInteger(cantidad) ||
                cantidad <= 0
            ) {
                return res.status(400).json({
                    mensaje: 'Los productos o sus cantidades no son válidos.'
                });
            }
            const nuevaCantidad =
                (productosAgrupados.get(idProducto) || 0) + cantidad;
            if (!Number.isSafeInteger(nuevaCantidad)) {
                return res.status(400).json({
                    mensaje: 'La cantidad solicitada no es válida.'
                });
            }
            productosAgrupados.set(idProducto, nuevaCantidad);
        }
        // 5. Obtener el comprador desde la sesión
        const idUsuario = req.session.usuario.ID_Usuario;
        const pool = await poolPromise;
        // 6. Iniciar transacción SQL
        transaccion = new sql.Transaction(pool);
        await transaccion.begin();
        transaccionIniciada = true;
        // 7. Crear venta pendiente
        const resVenta = await transaccion.request()
            .input('ID_Usuario', sql.Int, idUsuario)
            .execute('sp_CrearVenta');
        if (!resVenta.recordset || !resVenta.recordset[0]) {
            throw new Error('No se pudo obtener la venta creada.');
        }
        const idVenta = resVenta.recordset[0].Id_Venta;
        const codigoFactura = resVenta.recordset[0].Factura_Codigo;
        // 8. Registrar los detalles de la venta
        for (const [idProducto, cantidad] of productosAgrupados) {
            await transaccion.request()
                .input('ID_Venta', sql.Int, idVenta)
                .input('ID_Producto', sql.Int, idProducto)
                .input('Cantidad', sql.Int, cantidad)
                .execute('sp_AgregarDetalleVenta');
        }
        // 9. Confirmar pago y descontar inventario
        const resultadoPago = await transaccion.request()
            .input('ID_Venta', sql.Int, idVenta)
            .input('Metodo_Pago', sql.VarChar(20), metodoPago)
            .execute('sp_ConfirmarPago');
        // 10. Confirmar transacción
        await transaccion.commit();
        transaccionIniciada = false;
        // 11. Responder al frontend
        return res.status(201).json({
            mensaje: '¡Compra realizada exitosamente!',
            id_venta: idVenta,
            codigo_factura: codigoFactura,
            venta: resultadoPago.recordset[0]
        });
    } catch (error) {
        console.error('Error al procesar Checkout:', error);
        // Revertir operaciones si la transacción sigue activa
        if (transaccionIniciada) {
            try {
                await transaccion.rollback();
            } catch (errorRollback) {
                console.error('Error al revertir la compra:', errorRollback);
            }
        }
        return res.status(500).json({
            mensaje: error.message || 'No se pudo procesar la compra.'
        });
    }
};


// Consultar factura por código (consulta general existente)
const consultarFactura = async(req, res) => {
    try {
        const pool = await poolPromise;
        const { codigo } = req.params;

        const resultado = await pool.request()
            .input('Factura_Codigo', sql.Int, codigo)
            .execute('sp_ConsultarFactura');

        if (resultado.recordset.length === 0) {
            return res.status(404).json({
                mensaje: 'Factura no encontrada'
            });
        }

        res.status(200).json({
            mensaje: 'Factura obtenida exitosamente',
            factura: resultado.recordset
        });

    } catch(error) {
        console.error('Error al consultar la factura:', error);
        res.status(500).json({
            mensaje: 'No se pudo obtener la factura',
            error: error.message
        });
    }
};

// Consultar factura del comprador autenticado
const consultarMiFactura = async(req, res) => {
    try {
        // Comprobar sesión
        if (!req.session || !req.session.usuario) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión para consultar tus facturas.'
            });
        }

        // Comprobar rol
        if (req.session.usuario.Rol !== 'Comprador') {
            return res.status(403).json({
                mensaje: 'No tienes permiso para consultar esta factura.'
            });
        }

        const { codigo } = req.params;
        const codigoFactura = Number(codigo);

        // Validar código
        if (!Number.isInteger(codigoFactura) || codigoFactura <= 0) {
            return res.status(400).json({
                mensaje: 'El código de factura no es válido.'
            });
        }

        const pool = await poolPromise;

        // Obtener ID del comprador desde la sesión
        const idUsuario = req.session.usuario.ID_Usuario;

        const resultado = await pool.request()
            .input('Factura_Codigo', sql.Int, codigoFactura)
            .input('ID_Usuario', sql.Int, idUsuario)
            .execute('sp_ConsultarFacturaUsuario');

        if (resultado.recordset.length === 0) {
            return res.status(404).json({
                mensaje: 'La factura no existe o no pertenece a tu cuenta.'
            });
        }

        res.status(200).json({
            mensaje: 'Factura obtenida exitosamente',
            factura: resultado.recordset
        });

    } catch(error) {
        console.error('Error al consultar la factura del comprador:', error);

        res.status(500).json({
            mensaje: 'No se pudo obtener la factura.'
        });
    }
};

// Listar todas las ventas
const listarVentas = async(req, res) => {
    try {
        const pool = await poolPromise;
        const resultado = await pool.request()
            .execute('sp_ListarVentas');

        res.status(200).json({
            mensaje: 'Ventas obtenidas exitosamente',
            cantidad: resultado.recordset.length,
            ventas: resultado.recordset
        });

    } catch(error) {
        console.error('Error al listar las ventas:', error);
        res.status(500).json({
            mensaje: 'No se pudieron obtener las ventas',
            error: error.message
        });
    }
};

// Listar compras del usuario que inició sesión
const listarMisCompras = async(req, res) => {
    try {
        if (!req.session || !req.session.usuario) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión para consultar tus compras.'
            });
        }

        if (req.session.usuario.Rol !== 'Comprador') {
            return res.status(403).json({
                mensaje: 'No tienes permiso para consultar esta sección.'
            });
        }

        const pool = await poolPromise;
        const idUsuario = req.session.usuario.ID_Usuario;

        const resultado = await pool.request()
            .input('ID_Usuario', sql.Int, idUsuario)
            .execute('sp_ListarComprasUsuario');

        res.status(200).json({
            mensaje: 'Tus compras fueron obtenidas exitosamente',
            cantidad: resultado.recordset.length,
            compras: resultado.recordset
        });

    } catch(error) {
        console.error('Error al consultar las compras:', error);

        res.status(500).json({
            mensaje: 'No se pudieron obtener tus compras'
        });
    }
};


module.exports = {
    crearVenta,
    confirmarPago,
    procesarCheckout,
    consultarFactura,
    consultarMiFactura,
    listarVentas,
    listarMisCompras
};