const express = require('express');
const router = express.Router();

const {
    crearVenta,
    confirmarPago,
    procesarCheckout,
    consultarFactura,
    consultarMiFactura,
    listarVentas,
    listarMisCompras
} = require('../controllers/ventasController');

// POST /api/ventas
router.post('/', crearVenta);
// POST /api/ventas/confirmar
router.post('/confirmar', confirmarPago);
// POST /api/ventas/checkout
router.post('/checkout', procesarCheckout);
// GET /api/ventas/mis-compras
router.get('/mis-compras', listarMisCompras);
// GET /api/ventas/mi-factura/:codigo
router.get('/mi-factura/:codigo', consultarMiFactura);
// GET /api/ventas/factura/:codigo
router.get('/factura/:codigo', consultarFactura);
// GET /api/ventas
router.get('/', listarVentas);

module.exports = router;
