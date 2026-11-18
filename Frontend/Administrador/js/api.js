
// Cliente para el backend.
// Todas las rutas son relativas a /api.
const API_BASE = '/api';

async function peticion(ruta, metodo = 'GET', cuerpo) {
    const config = {
        method: metodo,
        headers: {}
    };

    if (cuerpo !== undefined) {

        // Detectar si estamos enviando archivos.
        if (cuerpo instanceof FormData) {
            // El navegador establece automáticamente
            // el Content-Type y su boundary.
            config.body = cuerpo;

        } else {
            // Enviar datos convencionales como JSON.
            config.headers['Content-Type'] = 'application/json';
            config.body = JSON.stringify(cuerpo);
        }
    }

    let respuesta;

    try {
        respuesta = await fetch(API_BASE + ruta, config);
    } catch (e) {
        throw new Error('No se pudo conectar con el servidor.');
    }

    let datos = null;

    try {
        datos = await respuesta.json();
    } catch (e) {
        // Respuesta sin contenido JSON.
    }

    if (!respuesta.ok) {
        throw new Error(
            (datos && datos.mensaje) || 'Error ' + respuesta.status
        );
    }

    return datos;
}

const Api = {
    get:   (ruta)         => peticion(ruta, 'GET'),
    post:  (ruta, cuerpo) => peticion(ruta, 'POST', cuerpo),
    put:   (ruta, cuerpo) => peticion(ruta, 'PUT', cuerpo),
    patch: (ruta, cuerpo) => peticion(ruta, 'PATCH', cuerpo),
    del:   (ruta, cuerpo) => peticion(ruta, 'DELETE', cuerpo)
};
