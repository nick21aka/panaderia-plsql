const express = require('express');
const { requireLogin } = require('../middlewares/auth');
const { listar } = require('../controllers/auditoria.controller');

const router = express.Router();

router.get('/', requireLogin, listar);

module.exports = router;
