const imovelModel = require('../models/imovelModel');

exports.renderIndex = async (req, res) => {
    try {
        const imoveisDestaque = await imovelModel.listarDestaques(3);
        res.render('index', {
            paginaAtual: 'inicio',
            titulo: 'Imóveis com orientação profissional',
            imoveisDestaque
        });
    } catch (err) {
        console.error(err);
        res.render('index', {
            paginaAtual: 'inicio',
            titulo: 'Imóveis com orientação profissional',
            imoveisDestaque: []
        });
    }
};
