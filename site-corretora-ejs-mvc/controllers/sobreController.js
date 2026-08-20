exports.renderSobre = (req, res) => {
    res.render('sobre', {
        paginaAtual: 'sobre',
        titulo: 'Sobre a corretora'
    });
};
