const imovelModel = require('../models/imovelModel');

exports.renderImoveis = async (req, res) => {
    try {
        const finalidade = ['venda', 'aluguel'].includes(req.query.finalidade)
            ? req.query.finalidade
            : 'todos';
        const tipo = req.query.tipo && req.query.tipo !== 'todos' ? req.query.tipo : 'todos';

        const [imoveis, tipos] = await Promise.all([
            imovelModel.listar({ finalidade, tipo }),
            imovelModel.listarTipos()
        ]);

        res.render('imoveis', {
            paginaAtual: 'imoveis',
            titulo: 'Imóveis',
            imoveis,
            tipos,
            filtros: { finalidade, tipo }
        });
    } catch (err) {
        console.error(err);
        res.status(500).render('erro', {
            paginaAtual: 'imoveis',
            titulo: 'Erro ao carregar imóveis',
            mensagem: 'Não foi possível carregar o catálogo. Confira a conexão com o PostgreSQL.'
        });
    }
};

exports.renderDetalhes = async (req, res) => {
    try {
        const imovel = await imovelModel.buscarPorCodigo(req.params.codigo);

        if (!imovel) {
            return res.status(404).render('erro', {
                paginaAtual: 'imoveis',
                titulo: 'Imóvel não encontrado',
                mensagem: 'Esse imóvel não está disponível no catálogo.'
            });
        }

        res.render('imovel-detalhes', {
            paginaAtual: 'imoveis',
            titulo: imovel.titulo,
            imovel
        });
    } catch (err) {
        console.error(err);
        res.status(500).render('erro', {
            paginaAtual: 'imoveis',
            titulo: 'Erro ao carregar imóvel',
            mensagem: 'Não foi possível carregar os detalhes desse imóvel.'
        });
    }
};
