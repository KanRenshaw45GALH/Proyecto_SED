
document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.getElementById('form-login');
    const mensaje = document.getElementById('mensaje-login');
    const botonLogin = document.getElementById('btn-login');

    function mostrarMensaje(texto, tipo = 'error') {
        mensaje.textContent = texto;
        mensaje.className = `cuenta-mensaje ${tipo}`;
        mensaje.hidden = false;
    }

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        mensaje.hidden = true;

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        if (!email || !password) {
            mostrarMensaje('Ingresa tu correo y contraseña.');
            return;
        }

        botonLogin.disabled = true;
        botonLogin.textContent = 'Verificando...';

        try {
            const respuesta = await Api.post('/usuarios/login', {
                email,
                password
            });

            const usuario = respuesta.usuario;

            if (!usuario) {
                throw new Error('El servidor no devolvió los datos del usuario.');
            }

            if (usuario.Rol !== 'Comprador') {
                throw new Error(
                    'Esta cuenta no pertenece a un comprador. Utiliza el acceso correspondiente a tu rol.'
                );
            }

            // Guardar los datos básicos del comprador.
            sessionStorage.setItem('usuario', JSON.stringify(usuario));

            mostrarMensaje(
                respuesta.mensaje || '¡Inicio de sesión exitoso!',
                'exito'
            );

            botonLogin.textContent = '¡Bienvenido!';

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1200);

        } catch (error) {
            console.error('Error al iniciar sesión:', error);

            mostrarMensaje(
                error.message || 'No fue posible iniciar sesión.'
            );

        } finally {
            if (botonLogin.textContent !== '¡Bienvenido!') {
                botonLogin.disabled = false;
                botonLogin.textContent = 'Iniciar sesión';
            }
        }
    });
});

//SELECT TOP 10 * FROM dbo.Productos;
