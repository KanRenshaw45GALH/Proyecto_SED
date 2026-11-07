const express = require('express');
const router = express.Router();

const {
    listarProductos,
    registrarProducto,
    consultarProducto,
    editarProducto,
    actualizarStock,
    desactivarProducto
} = require('../controllers/productosController');

// Listar todos los productos o filtrar por categoría
router.get('/', listarProductos);
// Registrar un producto
router.post('/', registrarProducto);
// Consultar un producto específico
router.get('/:id', consultarProducto);
// Editar información del producto
router.put('/:id', editarProducto);
// Actualizar existencias
router.patch('/:id/stock', actualizarStock);
// Desactivar producto
router.delete('/:id', desactivarProducto);

module.exports = router;
