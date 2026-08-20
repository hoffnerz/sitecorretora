const multer = require('multer');

const TIPOS_PERMITIDOS = new Set(['image/jpeg', 'image/png', 'image/webp']);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 8 * 1024 * 1024,
        files: 10
    },
    fileFilter: (req, file, callback) => {
        if (!TIPOS_PERMITIDOS.has(file.mimetype)) {
            return callback(new Error('Envie apenas imagens JPG, PNG ou WEBP.'));
        }
        callback(null, true);
    }
});

module.exports = upload;
