const express = require ('express');
const router = express.Router();

const {
    registrarUsuario,
    loginUsuario,
    consultarSesion,
    cerrarSesion,
    obtenerPerfil,
    listarUsuarios,
    eliminarUsuario,
    actualizarRolUsuario
} = require('../controllers/usuariosController');

//POST/api/usuarios/registrar 
router.post('/registrar', registrarUsuario);
//POST/api/usuarios/login 
router.post('/login', loginUsuario);
// GET /api/usuarios/sesion
router.get('/sesion', consultarSesion);
// POST /api/usuarios/logout
router.post('/logout', cerrarSesion);
// GET /api/usuarios/perfil
router.get('/perfil', obtenerPerfil);
//GET/api/usuarios/listar
router.get('/', listarUsuarios);
//DELETE/api/usuarios/eliminar
router.delete('/:id', eliminarUsuario);
// PATCH /api/usuarios/:id/rol
router.patch('/:id/rol', actualizarRolUsuario);


module.exports = router;

