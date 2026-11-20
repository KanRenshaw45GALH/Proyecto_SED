
// ============================================
// MUEBLEXPRESS - REGISTRO DE COMPRADORES
// ============================================

document.addEventListener('DOMContentLoaded', () => {

    const formulario = document.getElementById('form-registro');
    const mensaje = document.getElementById('mensaje-registro');
    const botonRegistrar = document.getElementById('btn-registrar');

    const fechaNacimiento = document.getElementById('fecha-nacimiento');

    // Evitar fechas futuras.
    fechaNacimiento.max = new Date().toISOString().split('T')[0];


    // ============================================
    // MOSTRAR MENSAJES
    // ============================================

    function mostrarMensaje(texto, tipo = 'error') {

        mensaje.textContent = texto;
        mensaje.className = `cuenta-mensaje ${tipo}`;
        mensaje.hidden = false;

    }


    // ============================================
    // VALIDAR FORMULARIO
    // ============================================

    function validarDatos(datos) {

        if (!datos.nombre || !datos.apellido || !datos.email ||
            !datos.fecha_nacimiento || !datos.password) {

            return 'Completa todos los campos obligatorios.';
        }

        if (datos.nombre.length > 50 || datos.apellido.length > 50) {
            return 'El nombre y apellido no pueden superar los 50 caracteres.';
        }

        if (datos.password.length < 8) {
            return 'La contraseña debe tener al menos 8 caracteres.';
        }

        if (datos.password.length > 72) {
            return 'La contraseña no puede superar los 72 caracteres.';
        }

        if (datos.password !== datos.confirmar_password) {
            return 'Las contraseñas no coinciden.';
        }

        if (datos.fecha_nacimiento > new Date().toISOString().split('T')[0]) {
            return 'La fecha de nacimiento no puede ser futura.';
        }

        return null;

    }


    // ============================================
    // ENVIAR REGISTRO
    // ============================================

    formulario.addEventListener('submit', async (evento) => {

        evento.preventDefault();

        mensaje.hidden = true;

        const datos = {

            nombre: document.getElementById('nombre').value.trim(),

            apellido: document.getElementById('apellido').value.trim(),

            fecha_nacimiento: fechaNacimiento.value,

            telefono: document.getElementById('telefono').value.trim(),

            email: document.getElementById('email').value.trim(),

            password: document.getElementById('password').value,

            confirmar_password: document.getElementById('confirmar-password').value

        };


        // Validar información.
        const error = validarDatos(datos);

        if (error) {

            mostrarMensaje(error);

            return;

        }


        // Deshabilitar botón durante el proceso.
        botonRegistrar.disabled = true;
        botonRegistrar.textContent = 'Registrando...';


        try {

            // Enviar información al backend.
            const respuesta = await Api.post(
                '/usuarios/registrar',
                {
                    nombre: datos.nombre,
                    apellido: datos.apellido,
                    fecha_nacimiento: datos.fecha_nacimiento,
                    telefono: datos.telefono,
                    email: datos.email,
                    password: datos.password
                }
            );


            mostrarMensaje(
                respuesta.mensaje || '¡Tu cuenta ha sido creada correctamente!',
                'exito'
            );


            // Limpiar formulario.
            formulario.reset();


            // Redirigir al inicio de sesión.
            setTimeout(() => {

                window.location.href = 'login.html';

            }, 1800);


        } catch (error) {

            console.error('Error al registrar comprador:', error);

            mostrarMensaje(
                error.message || 'No fue posible crear tu cuenta.'
            );

        } finally {

            botonRegistrar.disabled = false;
            botonRegistrar.textContent = 'Crear mi cuenta';

        }

    });

});

//SELECT TOP 10 * FROM dbo.Usuarios;
