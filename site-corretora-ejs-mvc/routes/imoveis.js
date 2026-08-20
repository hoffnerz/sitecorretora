const express = require('express');
const router = express.Router();
const imoveisController = require('../controllers/imoveisController');

router.get('/', imoveisController.renderImoveis);
router.get('/:codigo', imoveisController.renderDetalhes);

module.exports = router;
