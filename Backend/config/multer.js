const multer = require('multer');
const path = require('path');

// Ubicación donde se guardarán las fotografías.
const rutaImagenes = path.join(
    __dirname,
    '..',
    '..',
    'Frontend',
    'Imagenes',
    'Productos'
);

// Configuración del almacenamiento.
const almacenamiento = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, rutaImagenes);
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const nombre = `producto-${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

        cb(null, nombre);
    }
});

// Validar los formatos permitidos.
const filtroImagen = (req, file, cb) => {
    const formatosPermitidos = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];
    if (formatosPermitidos.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Formato no permitido. Utiliza JPG, PNG o WEBP.'));
    }
};

// Configuración general de Multer.
const subirImagen = multer({
    storage: almacenamiento,
    fileFilter: filtroImagen,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});



module.exports = subirImagen;