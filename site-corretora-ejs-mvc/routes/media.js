const express = require('express');
const mediaController = require('../controllers/mediaController');

const router = express.Router();
router.get('/imoveis/:id', mediaController.imagemImovel);

module.exports = router;
