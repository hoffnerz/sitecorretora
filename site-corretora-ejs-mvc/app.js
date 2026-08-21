try {
    process.loadEnvFile('.env');
} catch (err) {
    // .env é opcional; em produção as variáveis vêm do servidor/Coolify.
}

const crypto = require('crypto');
const path = require('path');
const express = require('express');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const pool = require('./db');
const configuracaoModel = require('./models/configuracaoModel');

const indexRoutes = require('./routes/index');
const imoveisRoutes = require('./routes/imoveis');
const servicosRoutes = require('./routes/servicos');
const avaliacaoRoutes = require('./routes/avaliacao');
const anunciarRoutes = require('./routes/anunciar');
const sobreRoutes = require('./routes/sobre');
const contatoRoutes = require('./routes/contato');
const adminRoutes = require('./routes/admin');
const mediaRoutes = require('./routes/media');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

let sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('SESSION_SECRET é obrigatória em produção. Configure-a nas variáveis do Coolify.');
    }
    sessionSecret = crypto.randomBytes(48).toString('hex');
    console.warn('AVISO: SESSION_SECRET não foi definido. Usando uma chave temporária apenas para desenvolvimento.');
}

app.use(session({
    store: new pgSession({
        pool,
        tableName: 'sessoes_admin',
        createTableIfMissing: true
    }),
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    name: 'corretora.admin.sid',
    cookie: {
        httpOnly: true,
        secure: 'auto',
        sameSite: 'lax',
        maxAge: 8 * 60 * 60 * 1000
    }
}));

// Dados globais usados pelas páginas públicas e pelo painel.
app.use(async (req, res, next) => {
    let config = {};
    let conteudo = {};

    try {
        config = (await configuracaoModel.obterConfiguracao()) || {};
    } catch (err) {
        // O site continua abrindo antes da configuração inicial do banco.
    }

    try {
        conteudo = await configuracaoModel.obterConteudo();
    } catch (err) {
        // Conteúdo padrão das views será usado se a tabela ainda não existir.
    }

    res.locals.config = config;
    res.locals.conteudo = conteudo;
    res.locals.texto = (chave, fallback = '') => {
        const valor = conteudo[chave];
        return valor === undefined || valor === null || valor === '' ? fallback : valor;
    };

    res.locals.site = {
        nome: config.nome_profissional || 'Monique Bento',
        creci: config.creci || '14.611',
        cnai: config.cnai || '51.974',
        whatsapp: String(config.whatsapp || '5567992215029').replace(/\D/g, ''),
        email: config.email || 'monique_bento_@hotmail.com',
        regiao: config.regiao_atuacao || 'Mato Grosso do Sul',
        fotoProfissional: config.foto_profissional || '/images/monique-bento.png'
    };

    res.locals.whatsappUrl = mensagem => {
        const numero = res.locals.site.whatsapp;
        const base = numero ? `https://wa.me/${numero}` : 'https://wa.me/';
        return `${base}?text=${encodeURIComponent(mensagem)}`;
    };

    const servicosPadrao = [
        {
            numero: '01', titulo: 'Comprar um imóvel',
            descricao: 'Encontre imóveis urbanos e rurais alinhados ao seu momento, à sua rotina e aos seus planos.',
            linkTexto: 'Ver imóveis à venda', linkUrl: '/imoveis?finalidade=venda'
        },
        {
            numero: '02', titulo: 'Alugar um imóvel',
            descricao: 'Consulte imóveis disponíveis para locação com informações claras e atendimento direto.',
            linkTexto: 'Ver imóveis para alugar', linkUrl: '/imoveis?finalidade=aluguel'
        },
        {
            numero: '03', titulo: 'Anunciar meu imóvel',
            descricao: 'Apresente seu imóvel urbano ou rural para venda ou locação e receba atendimento personalizado.',
            linkTexto: 'Quero anunciar', linkUrl: '/anunciar'
        },
        {
            numero: '04', titulo: 'Avaliar meu imóvel',
            descricao: 'Solicite uma avaliação profissional de imóveis urbanos ou rurais, conforme suas características e finalidade.',
            linkTexto: 'Quero avaliar', linkUrl: '/avaliacao'
        }
    ];

    res.locals.servicosSite = servicosPadrao.map((servico, index) => {
        const n = index + 1;
        return {
            numero: servico.numero,
            titulo: res.locals.texto(`servico.${n}.titulo`, servico.titulo),
            descricao: res.locals.texto(`servico.${n}.descricao`, servico.descricao),
            linkTexto: res.locals.texto(`servico.${n}.link_texto`, servico.linkTexto),
            linkUrl: res.locals.texto(`servico.${n}.link_url`, servico.linkUrl)
        };
    });

    next();
});

app.use('/media', mediaRoutes);
app.use('/admin', adminRoutes);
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
    if (req.path.startsWith('/admin')) {
        return res.status(500).send('Erro interno no painel administrativo. Verifique os logs do servidor.');
    }
    res.status(500).render('erro', {
        paginaAtual: '',
        titulo: 'Erro interno',
        mensagem: 'Não foi possível concluir essa operação agora.'
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Site disponível em http://localhost:${PORT}`);
});
