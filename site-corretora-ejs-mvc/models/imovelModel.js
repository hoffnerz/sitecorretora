const pool = require('../db');

const IMAGEM_SQL = `
    COALESCE(
        CASE WHEN img.id IS NOT NULL THEN '/media/imoveis/' || img.id::text END,
        i.imagem
    ) AS imagem
`;

async function listarDestaques(limite = 3) {
    const result = await pool.query(`
        SELECT i.id, i.codigo, i.finalidade, i.tipo, i.titulo, i.localizacao, i.preco_texto,
               i.quartos, i.banheiros, i.vagas, i.area_texto, i.imagem_posicao, i.demonstracao,
               ${IMAGEM_SQL}
        FROM imoveis i
        LEFT JOIN LATERAL (
            SELECT id
            FROM imovel_imagens
            WHERE imovel_id = i.id
            ORDER BY principal DESC, ordem ASC, id ASC
            LIMIT 1
        ) img ON TRUE
        WHERE i.ativo = TRUE AND i.destaque = TRUE
        ORDER BY i.ordem ASC, i.id DESC
        LIMIT $1
    `, [limite]);
    return result.rows;
}

async function listar({ finalidade = 'todos', tipo = 'todos' } = {}) {
    const filtros = ['i.ativo = TRUE'];
    const valores = [];

    if (finalidade !== 'todos') {
        valores.push(finalidade);
        filtros.push(`i.finalidade = $${valores.length}`);
    }

    if (tipo !== 'todos') {
        valores.push(tipo);
        filtros.push(`LOWER(i.tipo) = LOWER($${valores.length})`);
    }

    const result = await pool.query(`
        SELECT i.id, i.codigo, i.finalidade, i.tipo, i.titulo, i.localizacao, i.preco_texto,
               i.quartos, i.banheiros, i.vagas, i.area_texto, i.imagem_posicao,
               i.demonstracao, i.destaque,
               ${IMAGEM_SQL}
        FROM imoveis i
        LEFT JOIN LATERAL (
            SELECT id
            FROM imovel_imagens
            WHERE imovel_id = i.id
            ORDER BY principal DESC, ordem ASC, id ASC
            LIMIT 1
        ) img ON TRUE
        WHERE ${filtros.join(' AND ')}
        ORDER BY i.destaque DESC, i.ordem ASC, i.id DESC
    `, valores);
    return result.rows;
}

async function listarTipos() {
    const result = await pool.query(`
        SELECT DISTINCT tipo
        FROM imoveis
        WHERE ativo = TRUE
        ORDER BY tipo
    `);
    return result.rows.map(item => item.tipo);
}

async function buscarPorCodigo(codigo) {
    const result = await pool.query(`
        SELECT i.*,
               ${IMAGEM_SQL},
               COALESCE(
                   ARRAY_AGG(c.nome ORDER BY c.ordem, c.id) FILTER (WHERE c.id IS NOT NULL),
                   ARRAY[]::TEXT[]
               ) AS caracteristicas
        FROM imoveis i
        LEFT JOIN LATERAL (
            SELECT id
            FROM imovel_imagens
            WHERE imovel_id = i.id
            ORDER BY principal DESC, ordem ASC, id ASC
            LIMIT 1
        ) img ON TRUE
        LEFT JOIN imovel_caracteristicas c ON c.imovel_id = i.id
        WHERE i.codigo = $1 AND i.ativo = TRUE
        GROUP BY i.id, img.id
    `, [codigo]);

    const imovel = result.rows[0];
    if (!imovel) return null;

    const imagens = await pool.query(`
        SELECT id, alt_texto, principal, ordem
        FROM imovel_imagens
        WHERE imovel_id = $1
        ORDER BY principal DESC, ordem ASC, id ASC
    `, [imovel.id]);

    imovel.imagens = imagens.rows.map(item => ({
        ...item,
        url: `/media/imoveis/${item.id}`
    }));

    return imovel;
}

async function buscarImagem(id) {
    const result = await pool.query(`
        SELECT dados, mime_type, nome_arquivo
        FROM imovel_imagens
        WHERE id = $1
        LIMIT 1
    `, [id]);
    return result.rows[0] || null;
}

module.exports = { listarDestaques, listar, listarTipos, buscarPorCodigo, buscarImagem };
