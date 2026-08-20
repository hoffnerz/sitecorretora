try {
    process.loadEnvFile('.env');
} catch (err) {
    // .env é opcional.
}

const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const databaseName = process.env.PGDATABASE || 'corretora_imoveis';

if (!/^[a-zA-Z0-9_]+$/.test(databaseName)) {
    throw new Error('PGDATABASE deve conter apenas letras, números e underscore.');
}

const baseConfig = {
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || ''
};

async function main() {
    const maintenance = new Client({ ...baseConfig, database: 'postgres' });
    await maintenance.connect();

    const exists = await maintenance.query('SELECT 1 FROM pg_database WHERE datname = $1', [databaseName]);
    if (!exists.rowCount) {
        await maintenance.query(`CREATE DATABASE "${databaseName}"`);
        console.log(`Banco ${databaseName} criado.`);
    } else {
        console.log(`Banco ${databaseName} já existe.`);
    }
    await maintenance.end();

    const target = new Client({ ...baseConfig, database: databaseName });
    await target.connect();
    await target.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
    await target.query(fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8'));
    await target.end();

    console.log('Tabelas e dados iniciais preparados com sucesso.');
}

main().catch(err => {
    console.error('Falha ao preparar o PostgreSQL:', err.message);
    process.exit(1);
});
