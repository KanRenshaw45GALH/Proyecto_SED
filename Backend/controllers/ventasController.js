const { poolPromise, sql } = require('../config/database');

// Crear venta con sus productos
const crearVenta = async(req, res) => {
    try{

        const pool = await poolPromise;
        const { id_usuario, productos } = req.body;

        if(!productos || productos.length === 0){
            return res.status(400).json({
                mensaje: 'La compra debe incluir al menos un producto'
            });
        }

        const resVenta = await pool.request()
            .input('ID_Usuario', sql.Int, id_usuario)
            .execute('sp_CrearVenta');

        const id_venta = resVenta.recordset[0].id_venta;
        const codigo_factura = resVenta.recordset[0].codigo_factura;

        // Registrar detalles de productos
        for(const prod of productos){
            await pool.request()
                .input('ID_Venta', sql.Int, id_venta)
                .input('ID_producto', sql.Int, prod.id_producto)
                .input('Cantidad', sql.Int, prod.cantidad)
                .execute('sp_MostrarDetalleVenta');


        }

        res.status(201).json({
            mensaje: 'La venta se registró exitosamente',
            id_venta: id_venta,
            codigo_factura: codigo_factura
        });

    } catch(error){
        console.error('Error al procesar la venta:', error);
        res.status(500).json({
            mensaje: 'No se pudo crear la venta',
            error: error.message
        });
    }
};

//Confirmar pago de la venta
const confirmarPago = async(req, res) => {
   try{
    const pool = await poolPromise;
    const{id_venta, metodoPago} = req.body;

    const resultado = await pool.request()
        .input('ID_Venta', sql.Int, id_venta)
        .input('MetodoPago', sql.VarChar(25), metodoPago)
        .execute('sp_ConfirmarPago');

        res.status(200).json({
            mensaje: 'Pago confirmado exitosamente',
            venta: resultado.recordset[0]
        });

   } catch(error){
        console.error('Error al confirmar el pago: ', error);
        res.status(500).json({
            mensaje: 'No se pudo procesar el pago', 
            error: error.message
        });
   }

};

//Consultar factura por codigo
const consultarFactura = async(req, res) => {
    try{
        const pool = await poolPromise;
        const{codigo} = req.params;

        const resultado = await pool.request()
            .input('Codigo_Factura', sql.Int, codigo)
            .execute('sp_ConsultarFactura');

        if(resultado.recordset.length === 0){
            return res.status(404).json({
                mensaje: 'Factura no encontrada'
            });
        }

        res.status(200).json({
            mensaje: 'Factura obtenida exitosamente',
            factura: resultado.recordset
        });

    } catch(error){
        console.error('Error al consultar la factura: ', error);
        res.status(500).json({
            mensaje: 'No se pudo obtener la factura',
            error: error.message
        });
    }
};

module.exports = {
    crearVenta,
    confirmarPago,
    consultarFactura
};