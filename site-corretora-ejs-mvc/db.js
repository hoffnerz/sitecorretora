const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || '',
    database: process.env.PGDATABASE || 'corretora_imoveis'
});

pool.on('error', (err) => {
    console.error('Erro inesperado no PostgreSQL:', err.message);
});

module.exports = pool;
