
document.addEventListener('DOMContentLoaded', async () => {

    const nombre = document.getElementById('perfil-nombre');
    const rol = document.getElementById('perfil-rol');

    const nombreDato = document.getElementById('perfil-nombre-dato');
    const apellido = document.getElementById('perfil-apellido');
    const email = document.getElementById('perfil-email');
    const telefono = document.getElementById('perfil-telefono');
    const fecha = document.getElementById('perfil-fecha');

    const mensaje = document.getElementById('perfil-mensaje');

    try {

        mensaje.textContent = 'Cargando información del perfil...';

        // Consultar los datos del usuario autenticado.
        const respuesta = await Api.get('/usuarios/perfil');

        const usuario = respuesta.usuario;

        if (!usuario) {
            throw new Error('No se encontró la información del usuario.');
        }

        // Mostrar información personal.
        nombre.textContent = `${usuario.Nombre} ${usuario.Apellido}`;
        rol.textContent = usuario.Rol;

        nombreDato.textContent = usuario.Nombre || '--';
        apellido.textContent = usuario.Apellido || '--';
        email.textContent = usuario.Email || '--';
        telefono.textContent = usuario.Telefono || 'No registrado';

        // Formatear fecha de nacimiento.
        if (usuario.Fecha_nacimiento) {
            const fechaUsuario = new Date(usuario.Fecha_nacimiento);

            fecha.textContent = new Intl.DateTimeFormat('es-SV', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC'
            }).format(fechaUsuario);
        } else {
            fecha.textContent = 'No registrada';
        }

        mensaje.textContent = '';

    } catch (error) {

        console.error('Error al cargar el perfil:', error);

        mensaje.textContent = error.message;

        if (error.message.includes('sesión')) {
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1800);
        }
    }

});
    
//-d MueblExpress \