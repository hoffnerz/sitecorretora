const pool = require('../db');

exports.renderIndex = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, codigo, finalidade, tipo, titulo, localizacao, preco_texto,
                   quartos, banheiros, vagas, area_texto, imagem, imagem_posicao, demonstracao
            FROM imoveis
            WHERE ativo = TRUE AND destaque = TRUE
            ORDER BY ordem ASC, id DESC
            LIMIT 3
        `);

        res.render('index', {
            paginaAtual: 'inicio',
            titulo: 'Imóveis com orientação profissional',
            imoveisDestaque: result.rows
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
