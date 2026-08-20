exports.renderContato = (req, res) => {
    res.render('contato', {
        paginaAtual: 'contato',
        titulo: 'Contato'
    });
};
