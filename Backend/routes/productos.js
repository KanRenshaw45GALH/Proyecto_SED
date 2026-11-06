
const express = require('express');

const router = express.Router();

const {
    listarProductos
} = require('../controllers/productoscontroller');

// GET /api/productos
router.get('/', listarProductos);

module.exports = router;
