const express = require('express');
const path = require('path');
const session = require('express-session');


require('dotenv').config();

const { poolPromise } = require('./config/database');
const productosRoutes = require('./routes/productos');
const usuariosRoutes = require('./routes/usuarios');
const ventasRoutes = require('./routes/ventas');
const app = express();

console.log(
    'Ruta del frontend:',
    path.join(__dirname, '..', 'Frontend')
);

console.log(
    'Ruta del JS de factura:',
    path.join(__dirname, '..', 'Frontend', 'Usuario', 'js', 'imprimir-factura.js')
);

console.log(
    '¿Existe el archivo?:',
    require('fs').existsSync(
        path.join(__dirname, '..', 'Frontend', 'Usuario', 'js', 'imprimir-factura.js')
    )
);

// Interpretar solicitudes JSON.
app.use(express.json());
// Configuración de sesiones.
app.use(session({
    name: 'mueblexpress.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false, // Cambiar a true cuando utilicemos HTTPS.
        sameSite: 'lax',
        maxAge: 2 * 60 * 60 * 1000
    }
}));

// Rutas de la API.
app.use('/api/productos', productosRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/ventas', ventasRoutes);
// Archivos estáticos del frontend.
app.use(express.static(path.join(__dirname, '..', 'Frontend')));
// Redirigir la pagina principal hacia la tienda.
app.get('/', (req, res) => {    res.redirect('/Usuario/');});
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
