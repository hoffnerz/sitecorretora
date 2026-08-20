const pool = require('../db');

async function obterConfiguracao() {
    const result = await pool.query(`
        SELECT id, nome_profissional, creci, cnai, whatsapp, email,
               regiao_atuacao, foto_profissional, atualizado_em
        FROM configuracao_site
        WHERE id = 1
    `);
    return result.rows[0] || null;
}

async function atualizarConfiguracao(dados) {
    const result = await pool.query(`
        INSERT INTO configuracao_site (
            id, nome_profissional, creci, cnai, whatsapp, email,
            regiao_atuacao, foto_profissional, atualizado_em
        ) VALUES (1, $1, $2, $3, $4, $5, $6, $7, NOW())
        ON CONFLICT (id) DO UPDATE SET
            nome_profissional = EXCLUDED.nome_profissional,
            creci = EXCLUDED.creci,
            cnai = EXCLUDED.cnai,
            whatsapp = EXCLUDED.whatsapp,
            email = EXCLUDED.email,
            regiao_atuacao = EXCLUDED.regiao_atuacao,
            foto_profissional = EXCLUDED.foto_profissional,
            atualizado_em = NOW()
        RETURNING *
    `, [
        dados.nome_profissional,
        dados.creci,
        dados.cnai,
        dados.whatsapp || null,
        dados.email || null,
        dados.regiao_atuacao,
        dados.foto_profissional || null
    ]);
    return result.rows[0];
}

async function obterConteudo() {
    const result = await pool.query('SELECT chave, valor FROM conteudo_site ORDER BY chave');
    return Object.fromEntries(result.rows.map(item => [item.chave, item.valor]));
}

async function atualizarConteudo(campos) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        for (const [chave, valor] of Object.entries(campos)) {
            await client.query(`
                INSERT INTO conteudo_site (chave, valor, atualizado_em)
                VALUES ($1, $2, NOW())
                ON CONFLICT (chave) DO UPDATE SET
                    valor = EXCLUDED.valor,
                    atualizado_em = NOW()
            `, [chave, valor == null ? '' : String(valor)]);
        }
        await client.query('COMMIT');
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

module.exports = {
    obterConfiguracao,
    atualizarConfiguracao,
    obterConteudo,
    atualizarConteudo
};
