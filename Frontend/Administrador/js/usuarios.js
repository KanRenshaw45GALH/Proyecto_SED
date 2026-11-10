
document.addEventListener('DOMContentLoaded', () => {
    const tabla = document.getElementById('tabla-usuarios-body');
    const estado = document.getElementById('estado-usuarios');
    const buscar = document.getElementById('buscar-usuario');
    const botonActualizar = document.getElementById('btn-actualizar-usuarios');

    let usuarios = [];

    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caracter]);
    }

    function actualizarResumen(lista) {
        document.getElementById('total-usuarios').textContent = lista.length;

        document.getElementById('total-compradores').textContent =
            lista.filter(u => u.Rol === 'Comprador').length;

        document.getElementById('total-vendedores').textContent =
            lista.filter(u => u.Rol === 'Vendedor').length;

        document.getElementById('total-administradores').textContent =
            lista.filter(u => u.Rol === 'Administrador').length;
    }

    function mostrarUsuarios(lista) {
        tabla.innerHTML = '';

        if (lista.length === 0) {
            estado.textContent = 'No se encontraron usuarios.';
            estado.hidden = false;
            return;
        }

        estado.hidden = true;

        lista.forEach(usuario => {
            const fila = document.createElement('tr');

            const rol = escaparHTML(usuario.Rol);

            fila.innerHTML = `
                <td>${escaparHTML(usuario.ID_Usuario)}</td>
                <td>${escaparHTML(usuario.Nombre)} ${escaparHTML(usuario.Apellido)}</td>
                <td>${escaparHTML(usuario.Email)}</td>
                <td>${escaparHTML(usuario.Telefono || 'No registrado')}</td>
                <td>
                    <span class="rol-usuario rol-${rol.toLowerCase()}">
                        ${rol}
                    </span>
                </td>
            `;

            tabla.appendChild(fila);
        });
    }

    async function cargarUsuarios() {
        botonActualizar.disabled = true;
        estado.hidden = false;
        estado.textContent = 'Cargando usuarios...';

        try {
            const respuesta = await Api.get('/usuarios');

            usuarios = respuesta.usuarios || [];

            actualizarResumen(usuarios);
            filtrarUsuarios();

        } catch (error) {
            console.error('Error al cargar usuarios:', error);
            estado.textContent = error.message || 'No fue posible cargar los usuarios.';
            estado.hidden = false;
        } finally {
            botonActualizar.disabled = false;
        }
    }

    function filtrarUsuarios() {
        const termino = buscar.value.trim().toLowerCase();

        const filtrados = usuarios.filter(usuario => {
            const contenido = [
                usuario.ID_Usuario,
                usuario.Nombre,
                usuario.Apellido,
                usuario.Email,
                usuario.Telefono,
                usuario.Rol
            ].join(' ').toLowerCase();

            return contenido.includes(termino);
        });

        mostrarUsuarios(filtrados);
    }

    buscar.addEventListener('input', filtrarUsuarios);
    botonActualizar.addEventListener('click', cargarUsuarios);

    cargarUsuarios();
});
