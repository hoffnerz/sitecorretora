const pool = require('../db');

const STATUS_VALIDOS = ['novo', 'em_contato', 'concluido', 'arquivado'];

async function listar({ status = 'todos', tipo = 'todos' } = {}) {
    const filtros = [];
    const params = [];

    if (status !== 'todos' && STATUS_VALIDOS.includes(status)) {
        params.push(status);
        filtros.push(`status = $${params.length}`);
    }

    if (tipo !== 'todos' && ['avaliacao', 'anuncio'].includes(tipo)) {
        params.push(tipo);
        filtros.push(`tipo = $${params.length}`);
    }

    const where = filtros.length ? `WHERE ${filtros.join(' AND ')}` : '';
    const result = await pool.query(`
        SELECT *
        FROM leads
        ${where}
        ORDER BY criado_em DESC, id DESC
    `, params);
    return result.rows;
}

async function recentes(limite = 6) {
    const result = await pool.query(`
        SELECT id, tipo, nome, whatsapp, status, criado_em
        FROM leads
        ORDER BY criado_em DESC, id DESC
        LIMIT $1
    `, [limite]);
    return result.rows;
}

async function atualizarStatus(id, status) {
    if (!STATUS_VALIDOS.includes(status)) {
        throw new Error('Status inválido.');
    }

    const result = await pool.query(`
        UPDATE leads
        SET status = $1
        WHERE id = $2
        RETURNING *
    `, [status, id]);
    return result.rows[0] || null;
}

async function excluir(id) {
    const result = await pool.query('DELETE FROM leads WHERE id = $1 RETURNING id', [id]);
    return result.rows[0] || null;
}

module.exports = { listar, recentes, atualizarStatus, excluir, STATUS_VALIDOS };
