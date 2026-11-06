const { poolPromise, sql } = require('../config/database');

// Listar productos
const listarProductos = async (req, res) => {
    try {
        const pool = await poolPromise;

        const categoria = req.query.categoria || null;

        const resultado = await pool.request()
            .input('Categoria', sql.VarChar(15), categoria)
            .execute('sp_ListarProductos');

        res.status(200).json({
            mensaje: 'Productos obtenidos correctamente',
            cantidad: resultado.recordset.length,
            productos: resultado.recordset
        });

    } catch (error) {
        console.error('Error al listar productos:', error);

        res.status(500).json({
            mensaje: 'Error al consultar los productos'
        });
    }
};

module.exports = {
    listarProductos
};
