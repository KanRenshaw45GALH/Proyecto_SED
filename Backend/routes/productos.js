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

// Importar configuración de Multer.
const subirImagen = require('../config/multer');
// Listar todos los productos o filtrar por categoría
router.get('/', listarProductos);
// Registrar un producto con fotografía
router.post('/', subirImagen.single('Imagen'), registrarProducto);
// Consultar un producto específico
router.get('/:id', consultarProducto);
// Editar información del producto y su fotografía
router.put('/:id', subirImagen.single('Imagen'), editarProducto);
// Actualizar existencias
router.patch('/:id/stock', actualizarStock);
// Desactivar producto
router.delete('/:id', desactivarProducto);



module.exports = router;