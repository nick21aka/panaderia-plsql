const express = require('express');
const { requireLogin } = require('../middlewares/auth');
const { apoyo, vender } = require('../controllers/ventas.controller');

const router = express.Router();

router.get('/apoyo', requireLogin, apoyo);
router.post('/', requireLogin, vender);

module.exports = router;
