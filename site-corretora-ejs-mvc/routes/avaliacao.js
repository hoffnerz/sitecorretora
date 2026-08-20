const express = require('express');
const router = express.Router();
const avaliacaoController = require('../controllers/avaliacaoController');

router.get('/', avaliacaoController.renderAvaliacao);
router.post('/', avaliacaoController.enviarAvaliacao);

module.exports = router;
