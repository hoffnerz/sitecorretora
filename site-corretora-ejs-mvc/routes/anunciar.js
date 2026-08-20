const express = require('express');
const router = express.Router();
const anunciarController = require('../controllers/anunciarController');

router.get('/', anunciarController.renderAnunciar);
router.post('/', anunciarController.enviarAnuncio);

module.exports = router;
