const express = require('express');
const router = express.Router();

const{
    crearVenta,
    confirmarPago,
    consultarFactura,
    listarVentas
} = require('../controllers/ventasController');

//POST/api/ventas
router.post('/', crearVenta);

//POST/api/ventas/confirmar
router.post('/confirmar', confirmarPago);

//GET/api/ventas
router.get('/', listarVentas);
//GET/api/ventas/factura/:codigo
router.get('/factura/:codigo', consultarFactura);

module.exports = router;