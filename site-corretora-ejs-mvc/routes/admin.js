const express = require('express');
const adminController = require('../controllers/adminController');
const upload = require('../middleware/uploadImoveis');
const {
    carregarLocaisAdmin,
    exigirLogin,
    redirecionarSeLogado,
    garantirCsrf,
    verificarCsrf,
    flash
} = require('../middleware/adminAuth');

const router = express.Router();

router.use(carregarLocaisAdmin);
router.use(garantirCsrf);

router.get('/login', redirecionarSeLogado, adminController.renderLogin);
router.post('/login', redirecionarSeLogado, verificarCsrf, adminController.login);

router.use(exigirLogin);

router.get('/', adminController.dashboard);
router.post('/logout', verificarCsrf, adminController.logout);

router.get('/imoveis', adminController.listarImoveis);
router.get('/imoveis/novo', adminController.novoImovel);
router.post('/imoveis', (req, res, next) => {
    upload.array('imagens', 10)(req, res, err => {
        if (err) {
            flash(req, 'erro', err.message || 'Não foi possível enviar as imagens.');
            return res.redirect('/admin/imoveis/novo');
        }
        next();
    });
}, verificarCsrf, adminController.criarImovel);
router.get('/imoveis/:id/editar', adminController.editarImovel);
router.post('/imoveis/:id', (req, res, next) => {
    upload.array('imagens', 10)(req, res, err => {
        if (err) {
            flash(req, 'erro', err.message || 'Não foi possível enviar as imagens.');
            return res.redirect(`/admin/imoveis/${req.params.id}/editar`);
        }
        next();
    });
}, verificarCsrf, adminController.atualizarImovel);
router.post('/imoveis/:id/excluir', verificarCsrf, adminController.excluirImovel);
router.post('/imoveis/:id/imagens/:imagemId/excluir', verificarCsrf, adminController.excluirImagem);
router.post('/imoveis/:id/imagens/:imagemId/principal', verificarCsrf, adminController.definirImagemPrincipal);

router.get('/configuracoes', adminController.renderConfiguracoes);
router.post('/configuracoes', verificarCsrf, adminController.salvarConfiguracoes);

router.get('/leads', adminController.listarLeads);
router.post('/leads/:id/status', verificarCsrf, adminController.atualizarLead);
router.post('/leads/:id/excluir', verificarCsrf, adminController.excluirLead);

router.get('/conta', adminController.renderConta);
router.post('/conta', verificarCsrf, adminController.salvarConta);

module.exports = router;
