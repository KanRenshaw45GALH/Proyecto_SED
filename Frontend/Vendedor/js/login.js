if (Auth.esVendedor()) window.location.replace('dashboard.html');

const form = document.getElementById('form-login');
const aviso = document.getElementById('aviso-login');
const boton = document.getElementById('btn-ingresar');

function mostrarError(texto) {
  aviso.textContent = texto;
  aviso.hidden = !texto;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  mostrarError('');
  boton.disabled = true;
  boton.textContent = 'Ingresando...';

  try {
    const datos = await Api.post('/usuarios/login', {
      email: form.email.value.trim(),
      password: form.password.value
    });

    if (datos.usuario.Rol !== 'Vendedor' && datos.usuario.Rol !== 'Administrador') {
      throw new Error('Esta cuenta no tiene permisos para acceder al panel de vendedor.');
    }

    Auth.guardar(datos.usuario);
    window.location.replace('dashboard.html');
  } catch (err) {
    mostrarError(err.message);
  } finally {
    boton.disabled = false;
    boton.textContent = 'Ingresar al panel';
  }
});
