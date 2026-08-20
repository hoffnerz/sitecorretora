try {
    process.loadEnvFile('.env');
} catch (err) {
    // .env é opcional; em produção as variáveis podem vir do servidor/Coolify.
}

const path = require('path');
const express = require('express');
const pool = require('./db');

const indexRoutes = require('./routes/index');
const imoveisRoutes = require('./routes/imoveis');
const servicosRoutes = require('./routes/servicos');
const avaliacaoRoutes = require('./routes/avaliacao');
const anunciarRoutes = require('./routes/anunciar');
const sobreRoutes = require('./routes/sobre');
const contatoRoutes = require('./routes/contato');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Configuração profissional disponível em todas as views.
app.use(async (req, res, next) => {
    try {
        const result = await pool.query(`
            SELECT nome_profissional, creci, cnai, whatsapp, email, regiao_atuacao
            FROM configuracao_site
            WHERE id = 1
        `);

        res.locals.config = result.rows[0] || {};
    } catch (err) {
        // O site continua renderizando mesmo antes do banco ser configurado.
        res.locals.config = {};
    }

    const config = res.locals.config;
    res.locals.site = {
        nome: config.nome_profissional || 'Corretora de Imóveis',
        creci: config.creci || '14.611',
        cnai: config.cnai || '51.904',
        whatsapp: String(config.whatsapp || '').replace(/\D/g, ''),
        email: config.email || '',
        regiao: config.regiao_atuacao || 'Mato Grosso do Sul'
    };

    res.locals.whatsappUrl = (mensagem) => {
        const numero = res.locals.site.whatsapp;
        const base = numero ? `https://wa.me/${numero}` : 'https://wa.me/';
        return `${base}?text=${encodeURIComponent(mensagem)}`;
    };

    next();
});

app.use('/', indexRoutes);
app.use('/imoveis', imoveisRoutes);
app.use('/servicos', servicosRoutes);
app.use('/avaliacao', avaliacaoRoutes);
app.use('/anunciar', anunciarRoutes);
app.use('/sobre', sobreRoutes);
app.use('/contato', contatoRoutes);

app.use((req, res) => {
    res.status(404).render('erro', {
        paginaAtual: '',
        titulo: 'Página não encontrada',
        mensagem: 'A página que você tentou acessar não existe.'
    });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).render('erro', {
        paginaAtual: '',
        titulo: 'Erro interno',
        mensagem: 'Não foi possível concluir essa operação agora.'
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Site disponível em http://localhost:${PORT}`);
});
