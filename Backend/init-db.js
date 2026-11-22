
const sql = require('mssql');
const fs = require('fs');
const path = require('path');

// Configuracion de SQL Server
const config = {
    server: process.env.DB_SERVER || 'localhost',
    port: Number(process.env.DB_PORT || 1433),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'master',
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate:
            process.env.DB_TRUST_SERVER_CERTIFICATE === 'true'
    },
    connectionTimeout: 10000,
    requestTimeout: 120000
};

// Scripts de inicializacion
const scripts = [
    '01-create-database.sql',
    '02-schema.sql',
    '03-procedimientos.sql',
    '04-productos-prueba.sql',
    '05-usuarios-prueba.sql'
];

const scriptsPath = path.join(
    __dirname,
    '..',
    'DataBase',
    'docker-init'
);

// Esperar entre intentos de conexion
function esperar(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Dividir los scripts utilizando GO como separador
function dividirLotes(contenido) {
    return contenido
        .split(/^\s*GO\s*(?:--.*)?$/gim)
        .map(lote => lote.trim())
        .filter(lote => lote.length > 0);
}

// Ejecutar un archivo SQL
async function ejecutarScript(pool, nombreArchivo) {
    const ruta = path.join(scriptsPath, nombreArchivo);

    if (!fs.existsSync(ruta)) {
        throw new Error(`No se encontro el archivo: ${ruta}`);
    }

    const contenido = fs.readFileSync(ruta, 'utf8');
    const lotes = dividirLotes(contenido);

    console.log(`Ejecutando ${nombreArchivo}...`);

    for (const lote of lotes) {
        await pool.request().batch(lote);
    }

    console.log(`${nombreArchivo} ejecutado correctamente.`);
}

// Crear el usuario de aplicacion
async function configurarUsuario(poolMaster) {
    const usuario = process.env.DB_APP_USER;
    const password = process.env.DB_APP_PASSWORD;

    if (!usuario || !password) {
        throw new Error(
            'Faltan DB_APP_USER o DB_APP_PASSWORD en las variables de entorno.'
        );
    }

    // Escapar identificadores y cadenas SQL
    const usuarioSQL = `[${usuario.replace(/]/g, ']]')}]`;
    const nombreSQL = usuario.replace(/'/g, "''");
    const passwordSQL = password.replace(/'/g, "''");

    // Crear el login si no existe o actualizar su contraseña
    const configurarLogin = `
        IF SUSER_ID(N'${nombreSQL}') IS NULL
        BEGIN
            CREATE LOGIN ${usuarioSQL}
            WITH PASSWORD = N'${passwordSQL}';
        END
        ELSE
        BEGIN
            ALTER LOGIN ${usuarioSQL}
            WITH PASSWORD = N'${passwordSQL}';
        END;
    `;

    await poolMaster.request().batch(configurarLogin);

    console.log('Login de aplicacion sincronizado con .env.docker.');
}


// Asignar permisos dentro de MueblExpress
async function configurarPermisos(poolDB) {
    const usuario = process.env.DB_APP_USER;
    const usuarioSQL = `[${usuario.replace(/]/g, ']]')}]`;

    const crearUsuario = `
        IF DATABASE_PRINCIPAL_ID(N'${usuario.replace(/'/g, "''")}') IS NULL
        BEGIN
            CREATE USER ${usuarioSQL}
            FOR LOGIN ${usuarioSQL};
        END;

        IF NOT EXISTS (
            SELECT 1
            FROM sys.database_role_members DRM
            INNER JOIN sys.database_principals R
                ON DRM.role_principal_id = R.principal_id
            INNER JOIN sys.database_principals U
                ON DRM.member_principal_id = U.principal_id
            WHERE R.name = 'db_datareader'
              AND U.name = N'${usuario.replace(/'/g, "''")}'
        )
        BEGIN
            ALTER ROLE db_datareader ADD MEMBER ${usuarioSQL};
        END;

        IF NOT EXISTS (
            SELECT 1
            FROM sys.database_role_members DRM
            INNER JOIN sys.database_principals R
                ON DRM.role_principal_id = R.principal_id
            INNER JOIN sys.database_principals U
                ON DRM.member_principal_id = U.principal_id
            WHERE R.name = 'db_datawriter'
              AND U.name = N'${usuario.replace(/'/g, "''")}'
        )
        BEGIN
            ALTER ROLE db_datawriter ADD MEMBER ${usuarioSQL};
        END;

        GRANT EXECUTE TO ${usuarioSQL};
    `;

    await poolDB.request().batch(crearUsuario);

    console.log('Permisos de aplicacion configurados.');
}


// Funcion principal
async function inicializarBaseDatos() {
    let poolMaster;
    let poolDB;

    try {
        // 1. Intentar conectar con SQL Server
        console.log('Esperando a SQL Server...');

        for (let intento = 1; intento <= 30; intento++) {
            try {
                poolMaster = await new sql.ConnectionPool(config).connect();
                console.log('Conexion con SQL Server establecida.');
                break;
            } catch (error) {
                console.log(
                    `Intento ${intento}/30. SQL Server aun no esta disponible.`
                );

                if (intento === 30) {
                    throw error;
                }

                await esperar(5000);
            }
        }

        // 2. Comprobar si la base de datos ya existe
        const resultado = await poolMaster.request().query(`
            SELECT DB_ID('MueblExpress') AS databaseId;
        `);

        const baseExiste = resultado.recordset[0].databaseId !== null;

        // 3. Crear la base de datos si no existe
        if (!baseExiste) {
            console.log('Creando base de datos MueblExpress...');

            await ejecutarScript(
                poolMaster,
                '01-create-database.sql'
            );

            console.log('Base de datos creada.');
        } else {
            console.log(
                'La base de datos ya existe. Se conservan los datos actuales.'
            );
        }

        // 4. Crear o verificar el login de aplicacion
        await configurarUsuario(poolMaster);

        // 5. Conectar con MueblExpress
        poolDB = await new sql.ConnectionPool({
            ...config,
            database: 'MueblExpress'
        }).connect();

        console.log('Conexion con MueblExpress establecida.');

        // 6. Comprobar si la estructura existe
        const resultadoEsquema = await poolDB.request().query(`
            SELECT OBJECT_ID('dbo.Usuarios', 'U') AS tablaUsuarios;
        `);

        const esquemaExiste =
            resultadoEsquema.recordset[0].tablaUsuarios !== null;

        // 7. Crear estructura y datos iniciales si no existen
        if (!esquemaExiste) {
            console.log(
                'La estructura no existe. Iniciando configuracion...'
            );

            for (const archivo of scripts.slice(1)) {
                await ejecutarScript(poolDB, archivo);
            }

            console.log('Estructura y datos iniciales creados.');
        } else {
            console.log(
                'La estructura ya existe. Se conservan los datos actuales.'
            );
        }

        // 8. Actualizar las rutas de las imagenes de los productos
        await ejecutarScript(
            poolDB,
            '06-actualizar-imagenes.sql'
        );

        // 9. Configurar permisos de la aplicacion
        await configurarPermisos(poolDB);

        console.log('----------------------------------');
        console.log('MueblExpress inicializado correctamente.');
        console.log('----------------------------------');

    } catch (error) {
        console.error('Error al inicializar MueblExpress:');
        console.error(error);
        process.exitCode = 1;

    } finally {
        // 10. Cerrar las conexiones
        if (poolDB) {
            await poolDB.close();
        }

        if (poolMaster) {
            await poolMaster.close();
        }
    }
}


inicializarBaseDatos();
