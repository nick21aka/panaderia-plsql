const express = require('express');
const { requireLogin } = require('../middlewares/auth');
const {
  listar, crear, actualizarSet, actualizarInc, actualizarUnset,
  actualizarMasivo, eliminarUno, eliminarVarios
} = require('../controllers/encargos.controller');

const router = express.Router();

router.get('/', requireLogin, listar);
router.post('/', requireLogin, crear);
router.patch('/masivo', requireLogin, actualizarMasivo);
router.patch('/:codigo/set', requireLogin, actualizarSet);
router.patch('/:codigo/inc', requireLogin, actualizarInc);
router.patch('/:codigo/unset', requireLogin, actualizarUnset);
router.delete('/:codigo', requireLogin, eliminarUno);
router.delete('/', requireLogin, eliminarVarios);

module.exports = router;
