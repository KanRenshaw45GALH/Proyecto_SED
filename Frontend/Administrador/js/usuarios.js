document.addEventListener('DOMContentLoaded', () => {

    // Elementos principales.
    const tabla = document.getElementById('tabla-usuarios-body');
    const estado = document.getElementById('estado-usuarios');
    const buscar = document.getElementById('buscar-usuario');
    const botonActualizar = document.getElementById('btn-actualizar-usuarios');

    // Modal para cambiar rol.
    const modalRol = document.getElementById('modal-rol');
    const formularioRol = document.getElementById('form-rol');
    const idUsuarioRol = document.getElementById('id-usuario-rol');
    const nombreUsuarioRol = document.getElementById('nombre-usuario-rol');
    const nuevoRol = document.getElementById('nuevo-rol');
    const avisoRol = document.getElementById('aviso-rol');

    // Modal para desactivar usuario.
    const modalEliminar = document.getElementById('modal-eliminar');
    const formularioEliminar = document.getElementById('form-eliminar');
    const idUsuarioEliminar = document.getElementById('id-usuario-eliminar');
    const nombreUsuarioEliminar = document.getElementById('nombre-usuario-eliminar');
    const passwordAdministrador = document.getElementById('password-administrador');
    const avisoEliminar = document.getElementById('aviso-eliminar');

    let usuarios = [];

    // Escapar contenido HTML.
    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caracter]);
    }

    // Mostrar mensajes en las ventanas.
    function mostrarAviso(elemento, mensaje, tipo = 'error') {
        elemento.textContent = mensaje;
        elemento.className = `modal-aviso modal-aviso-${tipo}`;
        elemento.hidden = false;
    }

    // Ocultar mensajes.
    function limpiarAviso(elemento) {
        elemento.hidden = true;
        elemento.textContent = '';
    }

    // Actualizar indicadores.
    function actualizarResumen(lista) {
        document.getElementById('total-usuarios').textContent = lista.length;

        document.getElementById('total-compradores').textContent =
            lista.filter(u => u.Rol === 'Comprador').length;

        document.getElementById('total-vendedores').textContent =
            lista.filter(u => u.Rol === 'Vendedor').length;

        document.getElementById('total-administradores').textContent =
            lista.filter(u => u.Rol === 'Administrador').length;
    }

    // Mostrar usuarios en la tabla.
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
            const nombreCompleto =
                `${usuario.Nombre || ''} ${usuario.Apellido || ''}`.trim();

            fila.innerHTML = `
                <td>${escaparHTML(usuario.ID_Usuario)}</td>

                <td>${escaparHTML(nombreCompleto)}</td>

                <td>${escaparHTML(usuario.Email)}</td>

                <td>${escaparHTML(usuario.Telefono || 'No registrado')}</td>

                <td>
                    <span class="rol-usuario rol-${rol.toLowerCase()}">
                        ${rol}
                    </span>
                </td>

                <td>
                    <div class="acciones-usuario">

                        <button
                            type="button"
                            class="btn-usuario btn-editar-rol"
                            data-accion="editar-rol"
                            data-id="${Number(usuario.ID_Usuario)}">
                            Editar rol
                        </button>

                        <button
                            type="button"
                            class="btn-usuario btn-eliminar-usuario"
                            data-accion="eliminar"
                            data-id="${Number(usuario.ID_Usuario)}">
                            Eliminar
                        </button>

                    </div>
                </td>
            `;
            tabla.appendChild(fila);
        });
    }

    // Cargar usuarios desde el Backend.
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
            tabla.innerHTML = '';
            estado.textContent =
                error.message || 'No fue posible cargar los usuarios.';
            estado.hidden = false;

        } finally {
            botonActualizar.disabled = false;
        }
    }

    // Buscar usuarios.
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

    // Abrir ventana para editar rol.
    function abrirModalRol(usuario) {
        formularioRol.reset();
        limpiarAviso(avisoRol);
        idUsuarioRol.value = usuario.ID_Usuario;
        nombreUsuarioRol.textContent =
            `${usuario.Nombre} ${usuario.Apellido}`;
        nuevoRol.value = usuario.Rol;
        modalRol.hidden = false;
        nuevoRol.focus();
    }

    // Cerrar ventana de rol.
    function cerrarModalRol() {
        modalRol.hidden = true;
        formularioRol.reset();
        limpiarAviso(avisoRol);
    }

    // Abrir ventana para desactivar usuario.
    function abrirModalEliminar(usuario) {
        formularioEliminar.reset();
        limpiarAviso(avisoEliminar);
        idUsuarioEliminar.value = usuario.ID_Usuario;
        nombreUsuarioEliminar.textContent =
            `Vas a desactivar la cuenta de ${usuario.Nombre} ${usuario.Apellido}.`;
        modalEliminar.hidden = false;
        passwordAdministrador.focus();
    }

    // Cerrar ventana de desactivación.
    function cerrarModalEliminar() {
        modalEliminar.hidden = true;
        formularioEliminar.reset();
        limpiarAviso(avisoEliminar);
    }

    // Detectar acciones de la tabla.
    tabla.addEventListener('click', (e) => {
        const boton = e.target.closest('button[data-accion]');
        if (!boton) return;
        const id = Number(boton.dataset.id);
        const usuario = usuarios.find(
            u => Number(u.ID_Usuario) === id
        );
        if (!usuario) return;
        if (boton.dataset.accion === 'editar-rol') {
            abrirModalRol(usuario);
        }
        if (boton.dataset.accion === 'eliminar') {
            abrirModalEliminar(usuario);
        }
    });

    // Guardar nuevo rol.
    formularioRol.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = idUsuarioRol.value;
        const rol = nuevoRol.value;
        const boton = formularioRol.querySelector(
            'button[type="submit"]'
        );
        boton.disabled = true;
        boton.textContent = 'Guardando...';
        limpiarAviso(avisoRol);
        try {
            const respuesta = await Api.patch(
                `/usuarios/${id}/rol`,
                {
                    nuevoRol: rol
                }
            );
            cerrarModalRol();
            await cargarUsuarios();

            // Mostrar confirmación en la página.
            estado.textContent =
                respuesta.mensaje || 'Rol actualizado correctamente.';
            estado.hidden = false;

        } catch (error) {
            mostrarAviso(avisoRol, error.message);

        } finally {
            boton.disabled = false;
            boton.textContent = 'Guardar cambios';
        }
    });

    // Confirmar desactivación.
    formularioEliminar.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = idUsuarioEliminar.value;
        const password = passwordAdministrador.value;
        const boton = formularioEliminar.querySelector(
            'button[type="submit"]'
        );
        boton.disabled = true;
        boton.textContent = 'Verificando...';
        limpiarAviso(avisoEliminar);
        try {
            const respuesta = await Api.del(
                `/usuarios/${id}`,
                {
                    password
                }
            );
            cerrarModalEliminar();
            await cargarUsuarios();
            estado.textContent =
                respuesta.mensaje || 'Usuario desactivado correctamente.';
            estado.hidden = false;

        } catch (error) {
            mostrarAviso(avisoEliminar, error.message);

        } finally {
            boton.disabled = false;
            boton.textContent = 'Confirmar desactivación';
        }
    });

    // Eventos de los botones de actualización y búsqueda.
    buscar.addEventListener('input', filtrarUsuarios);
    botonActualizar.addEventListener('click', cargarUsuarios);

    // Eventos para cerrar los modales.
    document.getElementById('cerrar-modal-rol').addEventListener('click', cerrarModalRol);
    document.getElementById('cancelar-modal-rol').addEventListener('click', cerrarModalRol);
    document.getElementById('cerrar-modal-eliminar').addEventListener('click', cerrarModalEliminar);
    document.getElementById('cancelar-modal-eliminar').addEventListener('click', cerrarModalEliminar);

    // Cerrar al hacer clic fuera del contenido.
    modalRol.addEventListener('click', (e) => {
        if (e.target === modalRol) cerrarModalRol();
    });
    modalEliminar.addEventListener('click', (e) => {
        if (e.target === modalEliminar) cerrarModalEliminar();
    });

    // Cerrar con Escape.
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            cerrarModalRol();
            cerrarModalEliminar();
        }
    });

    // Cargar usuarios al entrar.
    cargarUsuarios();
});
