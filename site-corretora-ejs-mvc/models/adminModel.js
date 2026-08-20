const pool = require('../db');

async function buscarPorEmail(email) {
    const result = await pool.query(`
        SELECT id, nome, email, senha_hash, ativo
        FROM admin_usuarios
        WHERE LOWER(email) = LOWER($1)
        LIMIT 1
    `, [email]);
    return result.rows[0] || null;
}

async function buscarPorId(id) {
    const result = await pool.query(`
        SELECT id, nome, email, ativo, ultimo_login_em, criado_em
        FROM admin_usuarios
        WHERE id = $1
        LIMIT 1
    `, [id]);
    return result.rows[0] || null;
}

async function registrarLogin(id) {
    await pool.query('UPDATE admin_usuarios SET ultimo_login_em = NOW() WHERE id = $1', [id]);
}

async function atualizarConta(id, { nome, email, senhaHash }) {
    const params = [nome, email, id];
    let senhaSql = '';

    if (senhaHash) {
        params.push(senhaHash);
        senhaSql = `, senha_hash = $${params.length}`;
    }

    const result = await pool.query(`
        UPDATE admin_usuarios
        SET nome = $1,
            email = $2,
            atualizado_em = NOW()
            ${senhaSql}
        WHERE id = $3
        RETURNING id, nome, email
    `, params);

    return result.rows[0] || null;
}

async function resumoDashboard() {
    const result = await pool.query(`
        SELECT
            (SELECT COUNT(*)::int FROM imoveis) AS total_imoveis,
            (SELECT COUNT(*)::int FROM imoveis WHERE ativo = TRUE) AS imoveis_ativos,
            (SELECT COUNT(*)::int FROM imoveis WHERE destaque = TRUE AND ativo = TRUE) AS destaques,
            (SELECT COUNT(*)::int FROM leads) AS total_leads,
            (SELECT COUNT(*)::int FROM leads WHERE status = 'novo') AS leads_novos
    `);
    return result.rows[0];
}

module.exports = {
    buscarPorEmail,
    buscarPorId,
    registrarLogin,
    atualizarConta,
    resumoDashboard
};
