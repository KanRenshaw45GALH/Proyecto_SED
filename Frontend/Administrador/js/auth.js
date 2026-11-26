// Manejo de sesión del administrador.
const CLAVE_SESION = 'sed_admin';

const Auth = {
  guardar(usuario) {
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
  },
  usuario() {
    try { return JSON.parse(sessionStorage.getItem(CLAVE_SESION)); }
    catch (e) { return null; }
  },
  esAdmin() {
    const u = this.usuario();
    return !!u && u.Rol === 'Administrador';
  },
  // Llamar al inicio de cada página interna.
  proteger() {
  const usuario = this.usuario();
      if (!usuario || usuario.Rol !== 'Administrador') {
          window.location.replace('index.html');
          return null;
      }
  return usuario;
},  
  cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
    window.location.replace('index.html');
  }
};