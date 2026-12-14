
const express = require('express');

const usuarioController = require('../controllers/usuarioController.js');

const verificarToken = require('../middlewares/authMiddleware.js');

const router = express.Router();

// Rotas públicas
router.post('/usuarios', usuarioController.cadastrar);

router.post('/login', usuarioController.login);

// Rotas protegidas
router.get('/usuarios/perfil', verificarToken, usuarioController.perfil);

router.get('/usuarios', verificarToken, usuarioController.listar);

module.exports = router;
