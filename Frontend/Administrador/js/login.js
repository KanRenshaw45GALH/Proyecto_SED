if (Auth.esAdmin()) window.location.replace('dashboard.html');

const form = document.getElementById('form-login');
const aviso = document.getElementById('aviso');
const boton = document.getElementById('btn-entrar');

function mostrarError(texto) {
  aviso.textContent = texto;
  aviso.hidden = !texto;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  mostrarError('');
  boton.disabled = true;
  boton.textContent = 'Entrando...';

  try {
    const datos = await Api.post('/usuarios/login', {
      email: form.email.value,
      password: form.password.value
    });

    if (datos.usuario.Rol !== 'Administrador') {
      throw new Error('Esta cuenta no tiene acceso al panel de administración.');
    }
    Auth.guardar(datos.usuario);
    window.location.replace('dashboard.html');
  } catch (err) {
    mostrarError(err.message);
  } finally {
    boton.disabled = false;
    boton.textContent = 'Entrar';
  }
});