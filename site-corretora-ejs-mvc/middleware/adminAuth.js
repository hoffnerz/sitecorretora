const crypto = require('crypto');

function carregarLocaisAdmin(req, res, next) {
    res.locals.adminUser = req.session?.admin || null;
    res.locals.adminFlash = req.session?.flash || null;
    if (req.session?.flash) delete req.session.flash;
    next();
}

function exigirLogin(req, res, next) {
    if (!req.session?.admin?.id) {
        if (req.session) {
            req.session.flash = { tipo: 'erro', mensagem: 'Entre com sua conta para acessar o painel.' };
        }
        return res.redirect('/admin/login');
    }
    next();
}

function redirecionarSeLogado(req, res, next) {
    if (req.session?.admin?.id) return res.redirect('/admin');
    next();
}

function garantirCsrf(req, res, next) {
    if (!req.session.csrfToken) {
        req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    }
    res.locals.csrfToken = req.session.csrfToken;
    next();
}

function verificarCsrf(req, res, next) {
    const esperado = String(req.session?.csrfToken || '');
    const recebido = String(req.body?._csrf || req.get('x-csrf-token') || '');

    if (!esperado || !recebido) {
        return res.status(403).send('Requisição inválida. Atualize a página e tente novamente.');
    }

    const a = Buffer.from(esperado);
    const b = Buffer.from(recebido);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return res.status(403).send('Requisição inválida. Atualize a página e tente novamente.');
    }

    next();
}

function flash(req, tipo, mensagem) {
    req.session.flash = { tipo, mensagem };
}

module.exports = {
    carregarLocaisAdmin,
    exigirLogin,
    redirecionarSeLogado,
    garantirCsrf,
    verificarCsrf,
    flash
};
