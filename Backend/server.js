const express = require('express');
const path = require('path');
require('dotenv').config();

const { poolPromise } = require('./config/database');
const productosRoutes = require('./routes/productos');
const usuariosRoutes = require('./routes/usuarios');
const ventasRoutes = require('./routes/ventas');

const app = express();
app.use(express.json());
app.use('/api/productos', productosRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/ventas', ventasRoutes);
app.use(express.static(path.join(__dirname, '..', 'Frontend')));

// Verificar funcionamiento del servidor.
app.get('/api/health', (req, res) => {
    res.status(200).json({
        mensaje: 'MueblExpress API funcionando correctamente',
        estado: 'Activo'
    });
});

// Verificar conexión con SQL Server.
app.get('/api/database', async (req, res) => {
    try {
        const pool = await poolPromise;

        const resultado = await pool.request().query(
            'SELECT DB_NAME() AS BaseDatos'
        );

        res.status(200).json({
            mensaje: 'Conexión exitosa con SQL Server',
            baseDatos: resultado.recordset[0].BaseDatos
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar la base de datos'
        });
    }
});

// Iniciar servidor.
const PORT = process.env.PORT || 3126;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
