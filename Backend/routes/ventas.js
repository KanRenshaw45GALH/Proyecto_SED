
const express = require('express');
const router = express.Router();

const {
    crearVenta,
    confirmarPago,
    consultarFactura,
    listarVentas,
    listarMisCompras
} = require('../controllers/ventasController');

// POST /api/ventas
router.post('/', crearVenta);
// POST /api/ventas/confirmar
router.post('/confirmar', confirmarPago);
// GET /api/ventas/mis-compras
router.get('/mis-compras', listarMisCompras);
// GET /api/ventas/factura/:codigo
router.get('/factura/:codigo', consultarFactura);
// GET /api/ventas
router.get('/', listarVentas);


module.exports = router;
