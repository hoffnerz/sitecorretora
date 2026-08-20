const imovelModel = require('../models/imovelModel');

exports.imagemImovel = async (req, res) => {
    try {
        const imagem = await imovelModel.buscarImagem(req.params.id);
        if (!imagem) return res.status(404).end();

        res.set('Content-Type', imagem.mime_type);
        res.set('Cache-Control', 'public, max-age=86400');
        const nomeSeguro = String(imagem.nome_arquivo || 'imagem').replace(/[\r\n\"]/g, '').slice(0, 140);
        res.set('Content-Disposition', `inline; filename="${nomeSeguro}"`);
        res.send(imagem.dados);
    } catch (err) {
        console.error(err);
        res.status(500).end();
    }
};
