// Cliente para el backend. Todas las rutas son relativas a /api
// (Nginx reenvía /api al backend en el puerto 3126).
const API_BASE = '/api';

async function peticion(ruta, metodo = 'GET', cuerpo) {
  const config = { method: metodo, headers: {} };
  if (cuerpo !== undefined) {
    config.headers['Content-Type'] = 'application/json';
    config.body = JSON.stringify(cuerpo);
  }

  let respuesta;
  try {
    respuesta = await fetch(API_BASE + ruta, config);
  } catch (e) {
    throw new Error('No se pudo conectar con el servidor.');
  }

  let datos = null;
  try { datos = await respuesta.json(); } catch (e) { /* respuesta sin JSON */ }

  if (!respuesta.ok) {
    throw new Error((datos && datos.mensaje) || 'Error ' + respuesta.status);
  }
  return datos;
}

//ping -c 4 192.168.56.1

const Api = {
  get:   (ruta)         => peticion(ruta, 'GET'),
  post:  (ruta, cuerpo) => peticion(ruta, 'POST', cuerpo),
  put:   (ruta, cuerpo) => peticion(ruta, 'PUT', cuerpo),
  patch: (ruta, cuerpo) => peticion(ruta, 'PATCH', cuerpo),
  del:   (ruta)         => peticion(ruta, 'DELETE')
};