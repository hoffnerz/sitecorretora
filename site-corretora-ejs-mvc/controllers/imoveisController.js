const pool = require('../db');

exports.renderImoveis = async (req, res) => {
    try {
        const finalidade = ['venda', 'aluguel'].includes(req.query.finalidade)
            ? req.query.finalidade
            : 'todos';
        const tipo = req.query.tipo && req.query.tipo !== 'todos' ? req.query.tipo : 'todos';

        const filtros = ['ativo = TRUE'];
        const valores = [];

        if (finalidade !== 'todos') {
            valores.push(finalidade);
            filtros.push(`finalidade = $${valores.length}`);
        }

        if (tipo !== 'todos') {
            valores.push(tipo);
            filtros.push(`LOWER(tipo) = LOWER($${valores.length})`);
        }

        const result = await pool.query(`
            SELECT id, codigo, finalidade, tipo, titulo, localizacao, preco_texto,
                   quartos, banheiros, vagas, area_texto, imagem, imagem_posicao,
                   demonstracao, destaque
            FROM imoveis
            WHERE ${filtros.join(' AND ')}
            ORDER BY destaque DESC, ordem ASC, id DESC
        `, valores);

        const tiposResult = await pool.query(`
            SELECT DISTINCT tipo
            FROM imoveis
            WHERE ativo = TRUE
            ORDER BY tipo
        `);

        res.render('imoveis', {
            paginaAtual: 'imoveis',
            titulo: 'Imóveis',
            imoveis: result.rows,
            tipos: tiposResult.rows.map(item => item.tipo),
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
        const result = await pool.query(`
            SELECT i.*,
                   COALESCE(
                       ARRAY_AGG(c.nome ORDER BY c.ordem) FILTER (WHERE c.id IS NOT NULL),
                       ARRAY[]::TEXT[]
                   ) AS caracteristicas
            FROM imoveis i
            LEFT JOIN imovel_caracteristicas c ON c.imovel_id = i.id
            WHERE i.codigo = $1 AND i.ativo = TRUE
            GROUP BY i.id
        `, [req.params.codigo]);

        if (!result.rows.length) {
            return res.status(404).render('erro', {
                paginaAtual: 'imoveis',
                titulo: 'Imóvel não encontrado',
                mensagem: 'Esse imóvel não está disponível no catálogo.'
            });
        }

        res.render('imovel-detalhes', {
            paginaAtual: 'imoveis',
            titulo: result.rows[0].titulo,
            imovel: result.rows[0]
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
