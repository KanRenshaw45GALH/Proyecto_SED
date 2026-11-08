// Manejo de sesión del vendedor.
const CLAVE_SESION = 'sed_vendedor';

const Auth = {
  guardar(usuario) {
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
  },
  usuario() {
    try { return JSON.parse(sessionStorage.getItem(CLAVE_SESION)); }
    catch (e) { return null; }
  },
  esVendedor() {
    const u = this.usuario();
    return !!u && (u.Rol === 'Vendedor' || u.Rol === 'Administrador');
  },
  // Llamar al inicio de cada página interna del vendedor.
  proteger() {
    if (!this.esVendedor()) {
      window.location.replace('index.html');
      return;
    }
    const u = this.usuario();
    const infoEl = document.getElementById('info-vendedor');
    if (infoEl && u) {
      infoEl.textContent = `${u.Nombre} ${u.Apellido || ''} (${u.Rol})`.trim();
    }
    const btnSalir = document.getElementById('btn-salir');
    if (btnSalir) {
      btnSalir.addEventListener('click', () => this.cerrarSesion());
    }
  },
  cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
    window.location.replace('index.html');
  }
};
