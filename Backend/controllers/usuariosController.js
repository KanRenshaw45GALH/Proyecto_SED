const { poolPromise, sql } = require('/..config/database');

//Registrar usuario
const registrarUsuario = async(req, res) => {
    try{
        const pool = await poolPromise;
        const { nombre, apellido, fecha_nacimiento, telefono, email, password } = req.body;

        const resultado = await pool.request()
            .input('Nombre', sql.VarChar(50), nombre)
            .input('Apellido', sql.VarChar(50), apellido)
            .input('Fecha_nacimiento', sql.Date, fecha_nacimiento)
            .input('Telefono', sql.VarChar(12), telefono)
            .input('Email', sql.VarChar(100), email)
            .input('Password', sql.VarChar(255), password)
            .execute('sp_RegistrarUsuario');

        res.status(201).json({
            mensaje: 'Usuario registrado exitosamente',
            id_usuario: resultado.recordset[0].id_usuario
        });

    }catch(error){
        console.error('No se pudo registrar al usuario', error);
        res.status(500).json({
            mensaje: 'Error al registrar al usuario'
        });
    }
};

//Login de usuario
const loginUsuario = async(req, res) => {
    try{
        const pool = await poolPromise()
        const { email, password} = req.body;

        const resultado = await pool.request()
            .input('Email', sql.VarChar(100), email)
            .input('Password', sql.VarChar(255), password)
            .execute('sp_LoginUsuario');

        if(resultado.recordset.length === 0){
            return res.status(401).json({
                mensaje: 'Ingrese su usuario correctamente'
            });
        }

        res.status(200).json({
            mensaje: 'Inicio de sesion exitoso',
            usuario: resultado.recordset[0]
        });

    } catch(error){
        console.error('No se pudo iniciar sesion', error);
        res.status(500).json({
            mensaje: 'Error al iniciar sesion'
        });
    }
};

//Listar usuarios
const listarUsuarios = async(req, res) => {
    try{
        const pool = await poolPromise;

        const resultado = await pool.request()
            .execute('sp_ListarUsuarios');

        res.status(200).json({
            mensaje: 'Usuarios listados exitosamente',
            cantidad: resultado.recordset.length,
            usuarios: resultado.recordset
        });

    } catch(error){
        console.error('No se pudo listar a los usuarios', error)
        res.status(500).json({
            mensaje: 'Error al mostrar a los usuarios'
        });
    }
};

//Eliminar usuario
const eliminarUsuario = async(req, res) => {
    try{
        const pool = await poolPromise;
        const { id } = req.params;

        await pool.request()
            .input('Id', sql.Int, id)
            .execute('sp_EliminarUsuario');

        res.status(200).json({
            mensaje: 'Usuario eliminado exitosamente'
        });

    } catch(error){
        console.error('No se pudo eliminar al usuario', error);
        res.status(500).json({
            mensaje: 'Error al eliminar al usuario'
        });

    }
};

module.exports = {
    registrarUsuario,
    loginUsuario,
    listarUsuarios,
    eliminarUsuario
};