try {
    process.loadEnvFile('.env');
} catch (err) {
    // .env é opcional.
}

const bcrypt = require('bcryptjs');
const pool = require('../db');

async function main() {
    const nome = String(process.env.ADMIN_NAME || 'Administrador').trim();
    const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const senha = String(process.env.ADMIN_PASSWORD || '');

    if (!email || !senha) {
        throw new Error('Defina ADMIN_EMAIL e ADMIN_PASSWORD antes de executar este comando.');
    }

    if (senha.length < 10) {
        throw new Error('ADMIN_PASSWORD deve ter pelo menos 10 caracteres.');
    }

    const senhaHash = await bcrypt.hash(senha, 12);

    await pool.query(`
        INSERT INTO admin_usuarios (nome, email, senha_hash, ativo)
        VALUES ($1, $2, $3, TRUE)
        ON CONFLICT (email) DO UPDATE SET
            nome = EXCLUDED.nome,
            senha_hash = EXCLUDED.senha_hash,
            ativo = TRUE,
            atualizado_em = NOW()
    `, [nome, email, senhaHash]);

    console.log(`Administrador ${email} criado/atualizado com sucesso.`);
    await pool.end();
}

main().catch(async err => {
    console.error('Falha ao criar administrador:', err.message);
    try { await pool.end(); } catch (_) {}
    process.exit(1);
});
