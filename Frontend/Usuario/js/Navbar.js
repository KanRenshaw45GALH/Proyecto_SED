
(function () {

    const categorias = ['Sala', 'Comedor', 'Dormitorio', 'Patio'];
    const host = document.getElementById('navbar');

    if (!host) return;

    // Iconos SVG.
    const svg = (contenido) => `
        <svg viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true">
            ${contenido}
        </svg>
    `;

    // Recuperar la sesión del comprador.
    function obtenerUsuario() {
        try {
            const usuario = JSON.parse(sessionStorage.getItem('usuario'));

            if (usuario && usuario.Rol === 'Comprador') {
                return usuario;
            }

            return null;
        } catch (error) {
            console.error('Error al recuperar la sesión:', error);
            return null;
        }
    }

    // Evitar insertar datos del usuario directamente como HTML.
    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[caracter]);
    }

    // Crear el contenido del apartado de cuenta.
    function crearCuenta() {
        const usuario = obtenerUsuario();

        if (!usuario) {
            return `
                <a href="login.html" class="nav-login">
                    Iniciar sesión
                </a>
            `;
        }

        const nombre = escaparHTML(usuario.Nombre || 'Mi cuenta');
        const email = escaparHTML(usuario.Email || '');

        return `
            <details class="nav-cuenta">

                <summary class="nav-usuario">
                    ${svg(`
                        <circle cx="12" cy="8" r="4"/>
                        <path d="M5 21a7 7 0 0 1 14 0"/>
                    `)}
                    <span>${nombre}</span>
                    <span class="nav-cuenta-flecha">⌄</span>
                </summary>

                <div class="nav-cuenta-menu">

                    <div class="nav-cuenta-info">
                        <strong>${nombre}</strong>
                        <small>${email}</small>
                    </div>

                    <a href="perfil.html" class="nav-opcion-cuenta">
                        ${svg(`
                            <circle cx="12" cy="8" r="4"/>
                            <path d="M5 21a7 7 0 0 1 14 0"/>
                        `)}
                        Mi perfil
                    </a>

                    <a href="mis-compras.html" class="nav-opcion-cuenta">
                        ${svg(`
                            <path d="M3 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 8H6"/>
                            <circle cx="10" cy="21" r="1"/>
                            <circle cx="18" cy="21" r="1"/>
                        `)}
                        Mis compras
                    </a>

                    <a href="mis-facturas.html" class="nav-opcion-cuenta">
                        ${svg(`
                            <path d="M6 2h9l5 5v15H6z"/>
                            <path d="M14 2v6h6M9 13h8M9 17h8"/>
                        `)}
                        Mis facturas
                    </a>

                    <button
                        type="button"
                        id="btn-cerrar-sesion"
                        class="nav-cerrar-sesion">
                        ${svg(`
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                            <path d="M16 17l5-5-5-5"/>
                            <path d="M21 12H9"/>
                        `)}
                        Cerrar sesión
                    </button>

                </div>
            </details>
        `;
    }

    // Construir Navbar.
    host.className = 'navbar';

    host.innerHTML = `
        <div class="nav-contenedor">

            <a class="nav-logo" href="index.html">
                <span class="nav-logo-nombre">MueblExpress</span>
                <span class="nav-logo-descripcion">
                    MUEBLES PARA TU HOGAR
                </span>
            </a>

            <nav class="nav-menu" aria-label="Navegación principal">

                <a class="nav-enlace" href="index.html">Inicio</a>

                <details class="nav-categorias">
                    <summary>
                        Categorías
                        <span>⌄</span>
                    </summary>

                    <ul>
                        ${categorias.map(categoria => `
                            <li>
                                <a href="Productos.html?categoria=${encodeURIComponent(categoria)}">
                                    ${categoria}
                                </a>
                            </li>
                        `).join('')}
                    </ul>
                </details>

                <a class="nav-enlace" href="Productos.html">Catálogo</a>

                <a class="nav-enlace" href="index.html#contacto">Contacto</a>

            </nav>

            <form
                class="nav-buscar"
                action="Productos.html"
                method="GET"
                role="search">

                <input
                    type="search"
                    name="q"
                    placeholder="Buscar muebles..."
                    aria-label="Buscar muebles">

                <button type="submit" aria-label="Buscar">
                    ${svg(`
                        <circle cx="11" cy="11" r="7"/>
                        <path d="m20 20-3.5-3.5"/>
                    `)}
                </button>
            </form>

            <div class="nav-acciones">

                <button
                    id="btn-carrito"
                    class="nav-carrito"
                    type="button"
                    aria-label="Abrir carrito">

                    ${svg(`
                        <circle cx="9" cy="20" r="1.5"/>
                        <circle cx="18" cy="20" r="1.5"/>
                        <path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6"/>
                    `)}

                    <span id="badge-carrito" class="badge" hidden>0</span>
                </button>

                <div id="nav-cuenta-contenedor">
                    ${crearCuenta()}
                </div>

            </div>

            <button
                type="button"
                id="btn-menu-movil"
                class="nav-menu-movil"
                aria-label="Abrir menú"
                aria-expanded="false">
                ☰
            </button>

        </div>
    `;

    // Mantener el texto de búsqueda.
    const buscador = host.querySelector('input[name="q"]');
    buscador.value =
        new URLSearchParams(window.location.search).get('q') || '';

    // Cerrar categorías al hacer clic fuera.
    const menuCategorias = host.querySelector('.nav-categorias');

    document.addEventListener('click', evento => {
        if (!menuCategorias.contains(evento.target)) {
            menuCategorias.open = false;
        }
    });

    // Menú móvil.
    const btnMenuMovil = document.getElementById('btn-menu-movil');
    const menuPrincipal = host.querySelector('.nav-menu');

    btnMenuMovil.addEventListener('click', () => {
        const abierto = menuPrincipal.classList.toggle('nav-menu-abierto');

        btnMenuMovil.setAttribute('aria-expanded', String(abierto));
        btnMenuMovil.textContent = abierto ? '✕' : '☰';
    });

    // Cerrar menú de cuenta al hacer clic fuera.
    const menuCuenta = host.querySelector('.nav-cuenta');

    if (menuCuenta) {
        document.addEventListener('click', evento => {
            if (!menuCuenta.contains(evento.target)) {
                menuCuenta.open = false;
            }
        });
    }

    // Cerrar sesión.
    const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');

    if (btnCerrarSesion) {
        btnCerrarSesion.addEventListener('click', () => {
            sessionStorage.removeItem('usuario');
            window.location.href = 'index.html';
        });
    }

    // Actualizar contador del carrito.
    document.addEventListener('carrito:cambio', evento => {
        const badge = document.getElementById('badge-carrito');

        if (!badge) return;

        const cantidad = Number(evento.detail?.cantidad || 0);

        badge.textContent = cantidad;
        badge.hidden = cantidad === 0;
    });

})();

//-U user_SED \
