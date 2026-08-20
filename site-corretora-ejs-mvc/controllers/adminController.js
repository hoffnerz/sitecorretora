const bcrypt = require('bcryptjs');
const adminModel = require('../models/adminModel');
const imovelAdminModel = require('../models/imovelAdminModel');
const configuracaoModel = require('../models/configuracaoModel');
const leadModel = require('../models/leadModel');
const { flash } = require('../middleware/adminAuth');

const CAMPOS_CONTEUDO = [
    { grupo: 'Página inicial', chave: 'home.hero_eyebrow', label: 'Texto acima do título', tipo: 'text' },
    { grupo: 'Página inicial', chave: 'home.hero_titulo', label: 'Título principal', tipo: 'text' },
    { grupo: 'Página inicial', chave: 'home.hero_destaque', label: 'Trecho em destaque', tipo: 'text' },
    { grupo: 'Página inicial', chave: 'home.hero_descricao', label: 'Descrição principal', tipo: 'textarea' },
    { grupo: 'Página inicial', chave: 'home.hero_nota_rotulo', label: 'Rótulo do destaque visual', tipo: 'text' },
    { grupo: 'Página inicial', chave: 'home.hero_nota_texto', label: 'Texto do destaque visual', tipo: 'text' },
    { grupo: 'Página inicial', chave: 'home.servicos_eyebrow', label: 'Rótulo da seção de serviços', tipo: 'text' },
    { grupo: 'Página inicial', chave: 'home.servicos_titulo', label: 'Título da seção de serviços', tipo: 'text' },
    { grupo: 'Página inicial', chave: 'home.servicos_intro', label: 'Introdução da seção de serviços', tipo: 'textarea' },
    { grupo: 'Página inicial', chave: 'home.catalogo_eyebrow', label: 'Rótulo do catálogo', tipo: 'text' },
    { grupo: 'Página inicial', chave: 'home.catalogo_titulo', label: 'Título do catálogo', tipo: 'text' },
    { grupo: 'Página inicial', chave: 'home.catalogo_intro', label: 'Introdução do catálogo', tipo: 'textarea' },

    { grupo: 'Catálogo de imóveis', chave: 'catalogo.eyebrow', label: 'Rótulo', tipo: 'text' },
    { grupo: 'Catálogo de imóveis', chave: 'catalogo.titulo', label: 'Título', tipo: 'text' },
    { grupo: 'Catálogo de imóveis', chave: 'catalogo.intro', label: 'Introdução', tipo: 'textarea' },

    { grupo: 'Página de serviços', chave: 'servicos.eyebrow', label: 'Rótulo', tipo: 'text' },
    { grupo: 'Página de serviços', chave: 'servicos.titulo', label: 'Título', tipo: 'text' },
    { grupo: 'Página de serviços', chave: 'servicos.intro', label: 'Introdução', tipo: 'textarea' },

    { grupo: 'Serviço 1', chave: 'servico.1.titulo', label: 'Título', tipo: 'text' },
    { grupo: 'Serviço 1', chave: 'servico.1.descricao', label: 'Descrição', tipo: 'textarea' },
    { grupo: 'Serviço 1', chave: 'servico.1.link_texto', label: 'Texto do link', tipo: 'text' },
    { grupo: 'Serviço 1', chave: 'servico.1.link_url', label: 'Destino do link', tipo: 'text' },
    { grupo: 'Serviço 2', chave: 'servico.2.titulo', label: 'Título', tipo: 'text' },
    { grupo: 'Serviço 2', chave: 'servico.2.descricao', label: 'Descrição', tipo: 'textarea' },
    { grupo: 'Serviço 2', chave: 'servico.2.link_texto', label: 'Texto do link', tipo: 'text' },
    { grupo: 'Serviço 2', chave: 'servico.2.link_url', label: 'Destino do link', tipo: 'text' },
    { grupo: 'Serviço 3', chave: 'servico.3.titulo', label: 'Título', tipo: 'text' },
    { grupo: 'Serviço 3', chave: 'servico.3.descricao', label: 'Descrição', tipo: 'textarea' },
    { grupo: 'Serviço 3', chave: 'servico.3.link_texto', label: 'Texto do link', tipo: 'text' },
    { grupo: 'Serviço 3', chave: 'servico.3.link_url', label: 'Destino do link', tipo: 'text' },
    { grupo: 'Serviço 4', chave: 'servico.4.titulo', label: 'Título', tipo: 'text' },
    { grupo: 'Serviço 4', chave: 'servico.4.descricao', label: 'Descrição', tipo: 'textarea' },
    { grupo: 'Serviço 4', chave: 'servico.4.link_texto', label: 'Texto do link', tipo: 'text' },
    { grupo: 'Serviço 4', chave: 'servico.4.link_url', label: 'Destino do link', tipo: 'text' },

    { grupo: 'Sobre', chave: 'sobre.eyebrow', label: 'Rótulo', tipo: 'text' },
    { grupo: 'Sobre', chave: 'sobre.titulo', label: 'Título', tipo: 'text' },
    { grupo: 'Sobre', chave: 'sobre.lead', label: 'Texto principal', tipo: 'textarea' },
    { grupo: 'Sobre', chave: 'sobre.texto', label: 'Texto complementar', tipo: 'textarea' },

    { grupo: 'Contato', chave: 'contato.eyebrow', label: 'Rótulo', tipo: 'text' },
    { grupo: 'Contato', chave: 'contato.titulo', label: 'Título', tipo: 'text' },
    { grupo: 'Contato', chave: 'contato.intro', label: 'Introdução', tipo: 'textarea' }
].map(campo => ({
    ...campo,
    formName: `conteudo_${campo.chave.replace(/\./g, '__')}`
}));

exports.renderLogin = (req, res) => {
    res.render('admin/login', {
        titulo: 'Entrar no painel',
        erroLogin: null
    });
};

exports.login = async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const senha = String(req.body.senha || '');
    const agora = Date.now();

    if (req.session.loginBlockedUntil && agora < req.session.loginBlockedUntil) {
        return res.status(429).render('admin/login', {
            titulo: 'Entrar no painel',
            erroLogin: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
        });
    }

    try {
        const usuario = await adminModel.buscarPorEmail(email);
        const senhaValida = usuario && usuario.ativo
            ? await bcrypt.compare(senha, usuario.senha_hash)
            : false;

        if (!senhaValida) {
            req.session.loginAttempts = (req.session.loginAttempts || 0) + 1;
            if (req.session.loginAttempts >= 5) {
                req.session.loginBlockedUntil = agora + 10 * 60 * 1000;
                req.session.loginAttempts = 0;
            }
            return res.status(401).render('admin/login', {
                titulo: 'Entrar no painel',
                erroLogin: 'E-mail ou senha inválidos.'
            });
        }

        req.session.loginAttempts = 0;
        delete req.session.loginBlockedUntil;
        req.session.admin = {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email
        };
        req.session.regenerate(err => {
            if (err) return res.status(500).send('Não foi possível iniciar a sessão.');
            req.session.admin = {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            };
            req.session.csrfToken = require('crypto').randomBytes(32).toString('hex');
            adminModel.registrarLogin(usuario.id).catch(console.error);
            res.redirect('/admin');
        });
    } catch (err) {
        console.error(err);
        res.status(500).render('admin/login', {
            titulo: 'Entrar no painel',
            erroLogin: 'Não foi possível acessar o painel agora.'
        });
    }
};

exports.logout = (req, res) => {
    req.session.destroy(() => res.redirect('/admin/login'));
};

exports.dashboard = async (req, res, next) => {
    try {
        const [resumo, leadsRecentes] = await Promise.all([
            adminModel.resumoDashboard(),
            leadModel.recentes(6)
        ]);
        res.render('admin/dashboard', {
            titulo: 'Painel administrativo',
            paginaAdmin: 'dashboard',
            resumo,
            leadsRecentes
        });
    } catch (err) {
        next(err);
    }
};

exports.listarImoveis = async (req, res, next) => {
    try {
        const imoveis = await imovelAdminModel.listarTodos();
        res.render('admin/imoveis/index', {
            titulo: 'Gerenciar imóveis',
            paginaAdmin: 'imoveis',
            imoveis
        });
    } catch (err) {
        next(err);
    }
};

exports.novoImovel = (req, res) => {
    res.render('admin/imoveis/form', {
        titulo: 'Novo imóvel',
        paginaAdmin: 'imoveis',
        modo: 'novo',
        imovel: {
            finalidade: 'venda',
            quartos: 0,
            banheiros: 0,
            vagas: 0,
            imagem: '/images/imoveis-demo.jpg',
            imagem_posicao: 'center center',
            ordem: 0,
            ativo: true,
            destaque: false,
            demonstracao: false,
            caracteristicas: [],
            imagens: []
        },
        erros: []
    });
};

exports.criarImovel = async (req, res) => {
    try {
        const imovel = await imovelAdminModel.criar(req.body, req.files || []);
        flash(req, 'sucesso', `Imóvel ${imovel.codigo} adicionado com sucesso.`);
        res.redirect('/admin/imoveis');
    } catch (err) {
        const imovel = {
            ...imovelAdminModel.normalizarDados(req.body),
            imagens: []
        };
        res.status(400).render('admin/imoveis/form', {
            titulo: 'Novo imóvel',
            paginaAdmin: 'imoveis',
            modo: 'novo',
            imovel,
            erros: err.validationErrors || [err.message]
        });
    }
};

exports.editarImovel = async (req, res, next) => {
    try {
        const imovel = await imovelAdminModel.buscarPorId(req.params.id);
        if (!imovel) return res.status(404).send('Imóvel não encontrado.');
        res.render('admin/imoveis/form', {
            titulo: `Editar ${imovel.codigo}`,
            paginaAdmin: 'imoveis',
            modo: 'editar',
            imovel,
            erros: []
        });
    } catch (err) {
        next(err);
    }
};

exports.atualizarImovel = async (req, res) => {
    try {
        const atualizado = await imovelAdminModel.atualizar(req.params.id, req.body, req.files || []);
        flash(req, 'sucesso', `Imóvel ${atualizado.codigo} atualizado.`);
        res.redirect(`/admin/imoveis/${req.params.id}/editar`);
    } catch (err) {
        let existente = null;
        try { existente = await imovelAdminModel.buscarPorId(req.params.id); } catch (_) {}
        const imovel = {
            ...(existente || {}),
            ...imovelAdminModel.normalizarDados(req.body),
            imagens: existente?.imagens || []
        };
        res.status(400).render('admin/imoveis/form', {
            titulo: `Editar ${imovel.codigo || 'imóvel'}`,
            paginaAdmin: 'imoveis',
            modo: 'editar',
            imovel,
            erros: err.validationErrors || [err.message]
        });
    }
};

exports.excluirImovel = async (req, res, next) => {
    try {
        const removido = await imovelAdminModel.excluir(req.params.id);
        flash(req, removido ? 'sucesso' : 'erro', removido ? 'Imóvel excluído.' : 'Imóvel não encontrado.');
        res.redirect('/admin/imoveis');
    } catch (err) {
        next(err);
    }
};

exports.excluirImagem = async (req, res, next) => {
    try {
        const ok = await imovelAdminModel.excluirImagem(req.params.id, req.params.imagemId);
        flash(req, ok ? 'sucesso' : 'erro', ok ? 'Imagem removida.' : 'Imagem não encontrada.');
        res.redirect(`/admin/imoveis/${req.params.id}/editar`);
    } catch (err) {
        next(err);
    }
};

exports.definirImagemPrincipal = async (req, res, next) => {
    try {
        await imovelAdminModel.definirImagemPrincipal(req.params.id, req.params.imagemId);
        flash(req, 'sucesso', 'Imagem principal atualizada.');
        res.redirect(`/admin/imoveis/${req.params.id}/editar`);
    } catch (err) {
        next(err);
    }
};

exports.renderConfiguracoes = async (req, res, next) => {
    try {
        const [configuracao, conteudo] = await Promise.all([
            configuracaoModel.obterConfiguracao(),
            configuracaoModel.obterConteudo()
        ]);
        res.render('admin/configuracoes', {
            titulo: 'Configurações do site',
            paginaAdmin: 'configuracoes',
            configuracao: configuracao || {},
            conteudo,
            camposConteudo: CAMPOS_CONTEUDO
        });
    } catch (err) {
        next(err);
    }
};

exports.salvarConfiguracoes = async (req, res, next) => {
    try {
        const dadosConfig = {
            nome_profissional: String(req.body.nome_profissional || '').trim() || 'Corretora de Imóveis',
            creci: String(req.body.creci || '').trim(),
            cnai: String(req.body.cnai || '').trim(),
            whatsapp: String(req.body.whatsapp || '').replace(/\D/g, ''),
            email: String(req.body.email || '').trim(),
            regiao_atuacao: String(req.body.regiao_atuacao || '').trim() || 'Mato Grosso do Sul',
            foto_profissional: String(req.body.foto_profissional || '').trim()
        };

        const conteudo = {};
        for (const campo of CAMPOS_CONTEUDO) {
            conteudo[campo.chave] = String(req.body[campo.formName] || '').trim();
        }

        await Promise.all([
            configuracaoModel.atualizarConfiguracao(dadosConfig),
            configuracaoModel.atualizarConteudo(conteudo)
        ]);
        flash(req, 'sucesso', 'Configurações do site atualizadas.');
        res.redirect('/admin/configuracoes');
    } catch (err) {
        next(err);
    }
};

exports.listarLeads = async (req, res, next) => {
    try {
        const filtros = {
            status: req.query.status || 'todos',
            tipo: req.query.tipo || 'todos'
        };
        const leads = await leadModel.listar(filtros);
        res.render('admin/leads', {
            titulo: 'Contatos recebidos',
            paginaAdmin: 'leads',
            leads,
            filtros,
            statusValidos: leadModel.STATUS_VALIDOS
        });
    } catch (err) {
        next(err);
    }
};

exports.atualizarLead = async (req, res, next) => {
    try {
        await leadModel.atualizarStatus(req.params.id, req.body.status);
        flash(req, 'sucesso', 'Status do contato atualizado.');
        res.redirect('/admin/leads');
    } catch (err) {
        next(err);
    }
};

exports.excluirLead = async (req, res, next) => {
    try {
        await leadModel.excluir(req.params.id);
        flash(req, 'sucesso', 'Contato removido.');
        res.redirect('/admin/leads');
    } catch (err) {
        next(err);
    }
};

exports.renderConta = async (req, res, next) => {
    try {
        const usuario = await adminModel.buscarPorId(req.session.admin.id);
        res.render('admin/conta', {
            titulo: 'Minha conta',
            paginaAdmin: 'conta',
            usuario,
            erroConta: null
        });
    } catch (err) {
        next(err);
    }
};

exports.salvarConta = async (req, res, next) => {
    try {
        const nome = String(req.body.nome || '').trim();
        const email = String(req.body.email || '').trim().toLowerCase();
        const novaSenha = String(req.body.nova_senha || '');
        const confirmarSenha = String(req.body.confirmar_senha || '');

        if (!nome || !email) {
            throw new Error('Nome e e-mail são obrigatórios.');
        }
        if (novaSenha && novaSenha.length < 10) {
            throw new Error('A nova senha deve ter pelo menos 10 caracteres.');
        }
        if (novaSenha !== confirmarSenha) {
            throw new Error('A confirmação da nova senha não confere.');
        }

        const senhaHash = novaSenha ? await bcrypt.hash(novaSenha, 12) : null;
        const atualizado = await adminModel.atualizarConta(req.session.admin.id, { nome, email, senhaHash });
        req.session.admin.nome = atualizado.nome;
        req.session.admin.email = atualizado.email;
        flash(req, 'sucesso', 'Dados da conta atualizados.');
        res.redirect('/admin/conta');
    } catch (err) {
        if (err.code === '23505') err.message = 'Esse e-mail já está em uso.';
        const usuario = {
            id: req.session.admin.id,
            nome: req.body.nome,
            email: req.body.email
        };
        res.status(400).render('admin/conta', {
            titulo: 'Minha conta',
            paginaAdmin: 'conta',
            usuario,
            erroConta: err.message
        });
    }
};

exports.CAMPOS_CONTEUDO = CAMPOS_CONTEUDO;
