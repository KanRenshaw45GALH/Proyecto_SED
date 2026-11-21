
const { poolPromise, sql } = require('../config/database');
const fs = require('fs');
const path = require('path');

// Ruta física donde se almacenan las imágenes.
const carpetaImagenes = path.join(
    __dirname,
    '..',
    '..',
    'Frontend',
    'Imagenes',
    'Productos'
);

// Obtener la ruta relativa de una imagen.
const obtenerRutaImagen = (nombreArchivo) => {
    return nombreArchivo
        ? `/Imagenes/Productos/${nombreArchivo}`
        : null;
};

// Eliminar una imagen del almacenamiento local.
const eliminarImagen = (rutaImagen) => {
    if (!rutaImagen) return;

    const nombreArchivo = path.basename(rutaImagen);
    const rutaCompleta = path.join(carpetaImagenes, nombreArchivo);

    if (fs.existsSync(rutaCompleta)) {
        fs.unlinkSync(rutaCompleta);
    }
};

// Listar productos.
const listarProductos = async (req, res) => {
    try {
        const pool = await poolPromise;
        const categoria = req.query.categoria || null;

        const resultado = await pool.request()
            .input('Categoria', sql.VarChar(15), categoria)
            .execute('sp_ListarProductos');

        res.status(200).json({
            mensaje: 'Productos obtenidos correctamente.',
            cantidad: resultado.recordset.length,
            productos: resultado.recordset
        });

    } catch (error) {
        console.error('Error al listar productos:', error);

        res.status(500).json({
            mensaje: 'Error al consultar los productos.'
        });
    }
};


// Registrar un producto.
const registrarProducto = async (req, res) => {
    try {
        const {
            Categoria,
            Nombre,
            Descripcion,
            Precio,
            Stock
        } = req.body;

        const categoriasPermitidas = [
            'Comedor',
            'Sala',
            'Dormitorio',
            'Patio'
        ];
        
        // Validar categoría.
        if (!categoriasPermitidas.includes(Categoria)) {
            return res.status(400).json({
                mensaje: 'La categoría no es válida.'
            });
        }
        // Validar nombre.
        if (
            typeof Nombre !== 'string' ||
            Nombre.trim() === '' ||
            Nombre.trim().length > 70
        ) {
            return res.status(400).json({
                mensaje: 'El nombre es obligatorio y no debe superar 70 caracteres.'
            });
        }
        // Validar descripción.
        if (
            Descripcion !== undefined &&
            Descripcion !== null &&
            (typeof Descripcion !== 'string' || Descripcion.length > 200)
        ) {
            return res.status(400).json({
                mensaje: 'La descripción no debe superar 200 caracteres.'
            });
        }

        // Validar precio.
        const precio = Number(Precio);
        if (
            Precio === undefined ||
            Precio === null ||
            Precio === '' ||
            !Number.isFinite(precio) ||
            precio < 0
        ) {
            return res.status(400).json({
                mensaje: 'El precio debe ser mayor o igual a cero.'
            });
        }

        // Validar stock.
        const stock = Number(Stock);
        if (
            Stock === undefined ||
            Stock === null ||
            Stock === '' ||
            !Number.isInteger(stock) ||
            stock < 0
        ) {
            return res.status(400).json({
                mensaje: 'El stock debe ser un entero mayor o igual a cero.'
            });
        }

        // Obtener la ruta de la imagen, si se proporcionó.
        const imagen = obtenerRutaImagen(req.file?.filename);
        // Registrar en SQL Server.
        const pool = await poolPromise;
        const resultado = await pool.request()
            .input('Categoria', sql.VarChar(15), Categoria)
            .input('Nombre', sql.VarChar(70), Nombre.trim())
            .input('Descripcion', sql.VarChar(200), Descripcion || null)
            .input('Precio', sql.Decimal(8, 2), precio)
            .input('Stock', sql.Int, stock)
            .input('Imagen', sql.VarChar(255), imagen)
            .execute('sp_RegistrarProducto');

        res.status(201).json({
            mensaje: 'Producto registrado correctamente.',
            ID_Producto: resultado.recordset[0].ID_Producto,
            Imagen: imagen
        });
    } catch (error) {
        console.error('Error al registrar producto:', error);

        // Si falla el registro, retirar la imagen recién subida.
        if (req.file) {
            eliminarImagen(req.file.filename);
        }
        res.status(500).json({
            mensaje: 'Error al registrar el producto.'
        });
    }
};


// Consultar un producto por su ID.
const consultarProducto = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido.'
            });
        }

        const pool = await poolPromise;

        const resultado = await pool.request()
            .input('ID_Producto', sql.Int, id)
            .execute('sp_ConsultarProducto');

        if (resultado.recordset.length === 0) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado.'
            });
        }

        res.status(200).json({
            mensaje: 'Producto obtenido correctamente.',
            producto: resultado.recordset[0]
        });

    } catch (error) {
        console.error('Error al consultar producto:', error);

        res.status(500).json({
            mensaje: 'Error al consultar el producto.'
        });
    }
};


// Editar un producto.
const editarProducto = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const {
            Categoria,
            Nombre,
            Descripcion,
            Precio
        } = req.body;

        const categoriasPermitidas = [
            'Comedor',
            'Sala',
            'Dormitorio',
            'Patio'
        ];

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido.'
            });
        }

        if (!categoriasPermitidas.includes(Categoria)) {
            return res.status(400).json({
                mensaje: 'La categoría no es válida.'
            });
        }

        if (
            typeof Nombre !== 'string' ||
            Nombre.trim() === '' ||
            Nombre.trim().length > 70
        ) {
            return res.status(400).json({
                mensaje: 'El nombre es obligatorio y no debe superar 70 caracteres.'
            });
        }

        if (
            Descripcion !== undefined &&
            Descripcion !== null &&
            (typeof Descripcion !== 'string' || Descripcion.length > 200)
        ) {
            return res.status(400).json({
                mensaje: 'La descripción no debe superar 200 caracteres.'
            });
        }

        const precio = Number(Precio);

        if (
            Precio === undefined ||
            Precio === null ||
            Precio === '' ||
            !Number.isFinite(precio) ||
            precio < 0
        ) {
            return res.status(400).json({
                mensaje: 'El precio debe ser un número mayor o igual a cero.'
            });
        }

        const pool = await poolPromise;

        // Consultar la imagen anterior.
        const consultaAnterior = await pool.request()
            .input('ID_Producto', sql.Int, id)
            .execute('sp_ConsultarProducto');

        if (consultaAnterior.recordset.length === 0) {
            if (req.file) {
                eliminarImagen(req.file.filename);
            }

            return res.status(404).json({
                mensaje: 'Producto no encontrado.'
            });
        }

        const imagenAnterior = consultaAnterior.recordset[0].Imagen;

        // Conservar la imagen anterior si no se envió una nueva.
        const imagen = req.file
            ? obtenerRutaImagen(req.file.filename)
            : imagenAnterior;

        const resultado = await pool.request()
            .input('ID_Producto', sql.Int, id)
            .input('Categoria', sql.VarChar(15), Categoria)
            .input('Nombre', sql.VarChar(70), Nombre.trim())
            .input('Descripcion', sql.VarChar(200), Descripcion || null)
            .input('Precio', sql.Decimal(8, 2), precio)
            .input('Imagen', sql.VarChar(255), imagen)
            .execute('sp_EditarProducto');

        // Eliminar la imagen anterior solamente después de actualizar SQL.
        if (req.file && imagenAnterior) {
            eliminarImagen(imagenAnterior);
        }

        res.status(200).json({
            mensaje: 'Producto actualizado correctamente.',
            producto: resultado.recordset[0]
        });

    } catch (error) {
        console.error('Error al editar producto:', error);

        // Si falla la actualización, retirar la imagen nueva.
        if (req.file) {
            eliminarImagen(req.file.filename);
        }

        if (error.number === 50001) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado o desactivado.'
            });
        }

        res.status(500).json({
            mensaje: 'Error al actualizar el producto.'
        });
    }
};


// Actualizar stock de un producto.
const actualizarStock = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { NuevoStock } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido.'
            });
        }

        if (
            NuevoStock === undefined ||
            NuevoStock === null ||
            NuevoStock === '' ||
            !Number.isInteger(Number(NuevoStock)) ||
            Number(NuevoStock) < 0
        ) {
            return res.status(400).json({
                mensaje: 'El stock debe ser un número entero mayor o igual a cero.'
            });
        }

        const pool = await poolPromise;

        const resultado = await pool.request()
            .input('ID_Producto', sql.Int, id)
            .input('NuevoStock', sql.Int, Number(NuevoStock))
            .execute('sp_ActualizarStock');

        res.status(200).json({
            mensaje: 'Stock actualizado correctamente.',
            producto: resultado.recordset[0]
        });

    } catch (error) {
        console.error('Error al actualizar stock:', error);

        res.status(500).json({
            mensaje: 'Error al actualizar el stock.'
        });
    }
};


// Desactivar un producto.
const desactivarProducto = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido.'
            });
        }

        const pool = await poolPromise;

        const resultado = await pool.request()
            .input('ID_Producto', sql.Int, id)
            .execute('sp_DesactivarProducto');

        res.status(200).json({
            mensaje: 'Producto desactivado correctamente.',
            producto: resultado.recordset[0]
        });

    } catch (error) {
        console.error('Error al desactivar producto:', error);

        if (error.number === 50002) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado o ya desactivado.'
            });
        }

        res.status(500).json({
            mensaje: 'Error al desactivar el producto.'
        });
    }
};


module.exports = {
    listarProductos,
    registrarProducto,
    consultarProducto,
    editarProducto,
    actualizarStock,
    desactivarProducto
};
