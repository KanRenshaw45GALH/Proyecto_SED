const { poolPromise, sql } = require('../config/database');
const bcrypt = require('bcrypt');

//Registrar usuario
const registrarUsuario = async (req, res) => {
    try {
        const {
            nombre,
            apellido,
            fecha_nacimiento,
            telefono,
            email,
            password
        } = req.body;

        if (
            typeof nombre !== 'string' || !nombre.trim() ||
            typeof apellido !== 'string' || !apellido.trim() ||
            typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || !password ||
            !fecha_nacimiento
        ) {
            return res.status(400).json({
                mensaje: 'Completa todos los campos obligatorios.'
            });
        }
        if (
            nombre.trim().length > 50 ||
            apellido.trim().length > 50 ||
            email.trim().length > 100 ||
            (telefono && telefono.length > 12)
        ) {
            return res.status(400).json({
                mensaje: 'Uno o más campos superan la longitud permitida.'
            });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                mensaje: 'El correo electrónico no es válido.'
            });
        }
        if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres y no superar 72 bytes.'
            });
        }

        // Generar hash de contraseña.
        const passwordHash = await bcrypt.hash(password, 12);
        const pool = await poolPromise;

        const resultado = await pool.request()
            .input('Nombre', sql.VarChar(50), nombre.trim())
            .input('Apellido', sql.VarChar(50), apellido.trim())
            .input('Fecha_nacimiento', sql.Date, fecha_nacimiento)
            .input('Telefono', sql.VarChar(12), telefono || null)
            .input('Email', sql.VarChar(100), email.trim())
            .input('Password', sql.VarChar(255), passwordHash)
            .execute('sp_RegistrarUsuario');

        res.status(201).json({
            mensaje: 'Usuario registrado exitosamente.',
            id_usuario: resultado.recordset[0].ID_Usuario
        });

    } catch (error) {
        console.error('Error al registrar usuario:', error);

        if (error.number === 50001) {
            return res.status(409).json({
                mensaje: 'El correo electrónico ya está registrado.'
            });
        }
    
        res.status(500).json({
            mensaje: 'Error al registrar al usuario.'
        });
    }
};


//Login de usuario
// Login de usuario
const loginUsuario = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || !password
        ) {
            return res.status(400).json({
                mensaje: 'Debes proporcionar correo y contraseña.'
            });
        }

        const pool = await poolPromise;

        const resultado = await pool.request()
            .input('Email', sql.VarChar(100), email.trim())
            .execute('sp_LoginUsuario');

        if (resultado.recordset.length === 0) {
            return res.status(401).json({
                mensaje: 'Credenciales inválidas.'
            });
        }

        const usuario = resultado.recordset[0];

        const passwordValida = await bcrypt.compare(
            password,
            usuario.PasswordHash
        );

        if (!passwordValida) {
            return res.status(401).json({
                mensaje: 'Credenciales inválidas.'
            });
        }

        // Excluir el hash de la respuesta.
        const {
            PasswordHash,
            ...datosUsuario
        } = usuario;

        // Crear una nueva sesión para el usuario.
        await new Promise((resolve, reject) => {
            req.session.regenerate(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        // Guardar los datos necesarios en la sesión.
        req.session.usuario = {
            ID_Usuario: usuario.ID_Usuario,
            Nombre: usuario.Nombre,
            Apellido: usuario.Apellido,
            Email: usuario.Email,
            Rol: usuario.Rol
        };

        // Asegurar que la sesión se guarde antes de responder.
        await new Promise((resolve, reject) => {
            req.session.save(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        res.status(200).json({
            mensaje: 'Inicio de sesión exitoso.',
            usuario: datosUsuario
        });

    } catch (error) {
        console.error('Error al iniciar sesión:', error);

        res.status(500).json({
            mensaje: 'Error al iniciar sesión.'
        });
    }
};

// Consultar sesión actual
const consultarSesion = (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).json({
            mensaje: 'No hay una sesión activa.'
        });
    }

    res.status(200).json({
        mensaje: 'Sesión activa.',
        usuario: req.session.usuario
    });
};


// Cerrar sesión
const cerrarSesion = (req, res) => {
    req.session.destroy(error => {
        if (error) {
            console.error('Error al cerrar sesión:', error);

            return res.status(500).json({
                mensaje: 'No se pudo cerrar la sesión.'
            });
        }

        res.clearCookie('mueblexpress.sid', {
            httpOnly: true,
            secure: false,
            sameSite: 'lax'
        });

        res.status(200).json({
            mensaje: 'Sesión cerrada exitosamente.'
        });
    });
};


// Consultar información del perfil del comprador
const obtenerPerfil = async (req, res) => {
    try {
        // Comprobar que exista una sesión.
        if (!req.session.usuario) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión para consultar tu perfil.'
            });
        }

        // Obtener el ID desde la sesión, no desde el navegador.
        const idUsuario = req.session.usuario.ID_Usuario;

        const pool = await poolPromise;

        const resultado = await pool.request()
            .input('ID_Usuario', sql.Int, idUsuario)
            .query(`
                SELECT
                    ID_Usuario,
                    Nombre,
                    Apellido,
                    Fecha_nacimiento,
                    Telefono,
                    Email,
                    Rol
                FROM Usuarios
                WHERE ID_Usuario = @ID_Usuario
                  AND Estado = 1;
            `);

        if (resultado.recordset.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró la información del usuario.'
            });
        }

        res.status(200).json({
            mensaje: 'Perfil consultado exitosamente.',
            usuario: resultado.recordset[0]
        });

    } catch (error) {
        console.error('Error al consultar el perfil:', error);

        res.status(500).json({
            mensaje: 'Error al consultar el perfil.'
        });
    }
};


//Listar usuarios
const listarUsuarios = async (req, res) => {
    try {
        const pool = await poolPromise;
        const administrador = await verificarAdministrador(
            req,
            res,
            pool
        );

        if (!administrador) return;
        const resultado = await pool.request()
            .execute('sp_ListarUsuarios');
        res.status(200).json({
            mensaje: 'Usuarios listados exitosamente.',
            cantidad: resultado.recordset.length,
            usuarios: resultado.recordset
        });

    } catch (error) {
        console.error('No se pudo listar a los usuarios:', error);
        res.status(500).json({
            mensaje: 'Error al mostrar a los usuarios.'
        });
    }
};

// Actualizar el rol de un usuario.
const actualizarRolUsuario = async (req, res) => {
    try {
        const pool = await poolPromise;
        const administrador = await verificarAdministrador(
            req,
            res,
            pool
        );

        if (!administrador) return;
        const id = Number(req.params.id);
        const { nuevoRol } = req.body;
        const rolesPermitidos = [
            'Comprador',
            'Vendedor',
            'Administrador'
        ];

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El identificador del usuario no es válido.'
            });
        }
        if (!rolesPermitidos.includes(nuevoRol)) {
            return res.status(400).json({
                mensaje: 'El rol seleccionado no es válido.'
            });
        }
        if (id === administrador) {
            return res.status(400).json({
                mensaje: 'No puedes modificar tu propio rol.'
            });
        }

        // Consultar el usuario que se desea modificar.
        const usuarioActual = await pool.request()
            .input('ID_Usuario', sql.Int, id)
            .query(`
                SELECT Rol, Estado
                FROM Usuarios
                WHERE ID_Usuario = @ID_Usuario;
            `);
        if (
            usuarioActual.recordset.length === 0 ||
            !usuarioActual.recordset[0].Estado
        ) {
            return res.status(404).json({
                mensaje: 'El usuario no existe o está desactivado.'
            });
        }
        if (
            usuarioActual.recordset[0].Rol === 'Administrador' &&
            nuevoRol !== 'Administrador'
        ) {
            const cantidadAdmins = await pool.request().query(`
                SELECT COUNT(*) AS Total
                FROM Usuarios
                WHERE Rol = 'Administrador'
                  AND Estado = 1;
            `);
            if (cantidadAdmins.recordset[0].Total <= 1) {
                return res.status(400).json({
                    mensaje: 'No puedes quitar el rol al último administrador activo.'
                });
            }
        }

        const resultado = await pool.request()
            .input('ID_Usuario', sql.Int, id)
            .input('NuevoRol', sql.VarChar(15), nuevoRol)
            .execute('sp_ActualizarRolUsuario');
        res.status(200).json({
            mensaje: 'Rol actualizado correctamente.',
            usuario: resultado.recordset[0]
        });

    } catch (error) {
        console.error('Error al actualizar el rol:', error);
        res.status(500).json({
            mensaje: 'No se pudo actualizar el rol del usuario.'
        });
    }
};

//Eliminar usuario
const eliminarUsuario = async (req, res) => {
    try {
        const pool = await poolPromise;
        const administrador = await verificarAdministrador(
            req,
            res,
            pool
        );

        if (!administrador) return;
        const id = Number(req.params.id);
        const { password } = req.body;
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El identificador del usuario no es válido.'
            });
        }
        if (id === administrador) {
            return res.status(400).json({
                mensaje: 'No puedes desactivar tu propia cuenta.'
            });
        }
        if (typeof password !== 'string' || !password) {
            return res.status(400).json({
                mensaje: 'Debes ingresar tu contraseña de administrador.'
            });
        }

        const datosAdministrador = await pool.request()
            .input('ID_Usuario', sql.Int, administrador)
            .query(`
                SELECT Password
                FROM Usuarios
                WHERE ID_Usuario = @ID_Usuario
                  AND Estado = 1
                  AND Rol = 'Administrador';
            `);
        if (datosAdministrador.recordset.length === 0) {
            return res.status(403).json({
                mensaje: 'No se pudo verificar al administrador.'
            });
        }

        const passwordValida = await bcrypt.compare(
            password,
            datosAdministrador.recordset[0].Password
        );
        if (!passwordValida) {
            return res.status(401).json({
                mensaje: 'La contraseña del administrador es incorrecta.'
            });
        }

        const usuarioObjetivo = await pool.request()
            .input('ID_Usuario', sql.Int, id)
            .query(`
                SELECT Rol, Estado
                FROM Usuarios
                WHERE ID_Usuario = @ID_Usuario;
            `);
        if (
            usuarioObjetivo.recordset.length === 0 ||
            !usuarioObjetivo.recordset[0].Estado
        ) {
            return res.status(404).json({
                mensaje: 'El usuario no existe o ya está desactivado.'
            });
        }
        if (usuarioObjetivo.recordset[0].Rol === 'Administrador') {
            const cantidadAdmins = await pool.request().query(`
                SELECT COUNT(*) AS Total
                FROM Usuarios
                WHERE Rol = 'Administrador'
                  AND Estado = 1;
            `);
            if (cantidadAdmins.recordset[0].Total <= 1) {
                return res.status(400).json({
                    mensaje: 'No puedes desactivar al último administrador activo.'
                });
            }
        }
        const resultado = await pool.request()
            .input('ID_Usuario', sql.Int, id)
            .execute('sp_EliminarUsuario');
        res.status(200).json({
            mensaje: 'Usuario desactivado exitosamente.',
            usuario: resultado.recordset?.[0] || null
        });

    } catch (error) {
        console.error('No se pudo desactivar al usuario:', error);
        res.status(500).json({
            mensaje: 'Error al desactivar al usuario.'
        });
    }
};

// Verificar que el usuario de la sesión sea un administrador activo.
const verificarAdministrador = async (req, res, pool) => {
    if (!req.session.usuario) {
        res.status(401).json({
            mensaje: 'Debes iniciar sesión.'
        });
        return null;
    }

    const idAdministrador = req.session.usuario.ID_Usuario;
    const resultado = await pool.request()
        .input('ID_Usuario', sql.Int, idAdministrador)
        .query(`
            SELECT Rol, Estado
            FROM Usuarios
            WHERE ID_Usuario = @ID_Usuario;
        `);

    const administrador = resultado.recordset[0];
    if (!administrador || !administrador.Estado ||
        administrador.Rol !== 'Administrador') {
        res.status(403).json({
            mensaje: 'No tienes permisos para realizar esta operación.'
        });
        return null;
    }
    return idAdministrador;
};


module.exports = {
    registrarUsuario,
    loginUsuario,
    consultarSesion,
    cerrarSesion,
    obtenerPerfil,
    listarUsuarios,
    eliminarUsuario,
    actualizarRolUsuario
};