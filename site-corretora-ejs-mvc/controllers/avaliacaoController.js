const pool = require('../db');

exports.renderAvaliacao = (req, res) => {
    res.render('avaliacao', {
        paginaAtual: 'avaliacao',
        titulo: 'Avaliação de imóveis',
        erroFormulario: null
    });
};

exports.enviarAvaliacao = async (req, res) => {
    const { nome, whatsapp, localizacao, tipoImovel, area, finalidade, observacoes } = req.body;

    if (!nome || !whatsapp || !localizacao) {
        return res.status(400).render('avaliacao', {
            paginaAtual: 'avaliacao',
            titulo: 'Avaliação de imóveis',
            erroFormulario: 'Preencha nome, WhatsApp e localização do imóvel.'
        });
    }

    try {
        await pool.query(`
            INSERT INTO leads (
                tipo, nome, whatsapp, localizacao, tipo_imovel, finalidade,
                area_aproximada, observacoes
            ) VALUES ('avaliacao', $1, $2, $3, $4, $5, $6, $7)
        `, [nome, whatsapp, localizacao, tipoImovel || null, finalidade || null, area || null, observacoes || null]);

        const mensagem = [
            'Olá! Gostaria de solicitar informações sobre a avaliação do meu imóvel.',
            '',
            `Nome: ${nome}`,
            `WhatsApp: ${whatsapp}`,
            `Localização: ${localizacao}`,
            tipoImovel ? `Tipo: ${tipoImovel}` : null,
            area ? `Área aproximada: ${area}` : null,
            finalidade ? `Finalidade: ${finalidade}` : null,
            observacoes ? `Observações: ${observacoes}` : null
        ].filter(Boolean).join('\n');

        res.redirect(res.locals.whatsappUrl(mensagem));
    } catch (err) {
        console.error(err);
        res.status(500).render('avaliacao', {
            paginaAtual: 'avaliacao',
            titulo: 'Avaliação de imóveis',
            erroFormulario: 'Não foi possível registrar o pedido no banco de dados.'
        });
    }
};
