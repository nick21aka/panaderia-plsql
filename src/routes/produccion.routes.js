const express = require('express');
const { requireLogin } = require('../middlewares/auth');
const { apoyo, registrar } = require('../controllers/produccion.controller');

const router = express.Router();

router.get('/apoyo', requireLogin, apoyo);
router.post('/', requireLogin, registrar);

module.exports = router;
