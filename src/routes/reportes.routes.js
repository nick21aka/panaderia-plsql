const express = require('express');
const { requireLogin } = require('../middlewares/auth');
const { categorias, costoProducto } = require('../controllers/reportes.controller');

const router = express.Router();

router.get('/categorias', requireLogin, categorias);
router.get('/costo-producto', requireLogin, costoProducto);

module.exports = router;
