const sql = require('mssql');
require('dotenv').config();

// Configuración de SQL Server.
const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_DATABASE,
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate:
            process.env.DB_TRUST_SERVER_CERTIFICATE === 'true'
    }
};

// Crear conexión compartida.
const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('Conexión con SQL Server exitosa.');
        return pool;
    })
    .catch(error => {
        console.error('Error al conectar con SQL Server:', error);
        throw error;
    });

// Exportar la conexión y el módulo SQL.
module.exports = { sql, poolPromise };
