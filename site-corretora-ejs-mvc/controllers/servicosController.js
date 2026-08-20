exports.renderServicos = (req, res) => {
    res.render('servicos', {
        paginaAtual: 'servicos',
        titulo: 'Serviços'
    });
};
