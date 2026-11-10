// Cliente para el backend.
// Todas las rutas son relativas a /api.
const API_BASE = '/api';

async function peticion(ruta, metodo = 'GET', cuerpo) {
  const config = {
    method: metodo,
    headers: {}
  };
  if (cuerpo !== undefined) {
    // Permitir el envío de fotografías mediante FormData.
    if (cuerpo instanceof FormData) {
      config.body = cuerpo;

    } else {
      // Enviar información normal mediante JSON.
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
    // La respuesta no contiene JSON.
  }
  if (!respuesta.ok) {
    throw new Error(
      (datos && datos.mensaje) || 'Error ' + respuesta.status
    );
  }
  return datos;
}

const Api = {
  get: (ruta) => peticion(ruta, 'GET'),
  post: (ruta, cuerpo) => peticion(ruta, 'POST', cuerpo),
  put: (ruta, cuerpo) => peticion(ruta, 'PUT', cuerpo),
  patch: (ruta, cuerpo) => peticion(ruta, 'PATCH', cuerpo),
  del: (ruta) => peticion(ruta, 'DELETE')
};
