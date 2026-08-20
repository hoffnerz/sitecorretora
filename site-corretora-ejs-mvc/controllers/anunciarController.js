const pool = require('../db');

exports.renderAnunciar = (req, res) => {
    res.render('anunciar', {
        paginaAtual: 'anunciar',
        titulo: 'Anunciar imóvel',
        erroFormulario: null
    });
};

exports.enviarAnuncio = async (req, res) => {
    const { nome, whatsapp, localizacao, tipoImovel, finalidade, faixaPreco, caracteristicas, observacoes } = req.body;

    if (!nome || !whatsapp || !localizacao) {
        return res.status(400).render('anunciar', {
            paginaAtual: 'anunciar',
            titulo: 'Anunciar imóvel',
            erroFormulario: 'Preencha nome, WhatsApp e localização do imóvel.'
        });
    }

    try {
        await pool.query(`
            INSERT INTO leads (
                tipo, nome, whatsapp, localizacao, tipo_imovel, finalidade,
                faixa_preco, caracteristicas, observacoes
            ) VALUES ('anuncio', $1, $2, $3, $4, $5, $6, $7, $8)
        `, [nome, whatsapp, localizacao, tipoImovel || null, finalidade || null, faixaPreco || null, caracteristicas || null, observacoes || null]);

        const mensagem = [
            'Olá! Gostaria de anunciar meu imóvel para venda ou aluguel. Quero saber como funciona o atendimento.',
            '',
            `Nome: ${nome}`,
            `WhatsApp: ${whatsapp}`,
            `Localização: ${localizacao}`,
            tipoImovel ? `Tipo: ${tipoImovel}` : null,
            finalidade ? `Finalidade: ${finalidade}` : null,
            faixaPreco ? `Faixa de preço: ${faixaPreco}` : null,
            caracteristicas ? `Características: ${caracteristicas}` : null,
            observacoes ? `Observações: ${observacoes}` : null
        ].filter(Boolean).join('\n');

        res.redirect(res.locals.whatsappUrl(mensagem));
    } catch (err) {
        console.error(err);
        res.status(500).render('anunciar', {
            paginaAtual: 'anunciar',
            titulo: 'Anunciar imóvel',
            erroFormulario: 'Não foi possível registrar as informações no banco de dados.'
        });
    }
};
