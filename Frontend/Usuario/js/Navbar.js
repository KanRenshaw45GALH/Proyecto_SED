(function () {

    const categorias = [
        'Sala',
        'Comedor',
        'Dormitorio',
        'Patio'
    ];

    const host = document.getElementById('navbar');

    if (!host) return;

    // Iconos SVG.
    const svg = (contenido) => `
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            ${contenido}
        </svg>
    `;

    // Construcción del Navbar.
    host.className = 'navbar';

    host.innerHTML = `

        <div class="nav-contenedor">

            <!-- LOGO -->
            <a class="nav-logo" href="index.html">
                <span class="nav-logo-nombre">MueblExpress</span>
                <span class="nav-logo-descripcion">
                    MUEBLES PARA TU HOGAR
                </span>
            </a>


            <!-- NAVEGACIÓN -->
            <nav class="nav-menu" aria-label="Navegación principal">

                <a class="nav-enlace" href="index.html">
                    Inicio
                </a>


                <!-- CATEGORÍAS -->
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


                <a class="nav-enlace" href="Productos.html">
                    Catálogo
                </a>

                <a class="nav-enlace" href="index.html#contacto">
                    Contacto
                </a>

            </nav>


            <!-- BUSCADOR -->
            <form
                class="nav-buscar"
                action="Productos.html"
                method="GET"
                role="search"
            >

                <input
                    type="search"
                    name="q"
                    placeholder="Buscar muebles..."
                    aria-label="Buscar muebles"
                >

                <button type="submit" aria-label="Buscar">

                    ${svg(`
                        <circle cx="11" cy="11" r="7"/>
                        <path d="m20 20-3.5-3.5"/>
                    `)}

                </button>

            </form>


            <!-- ACCIONES -->
            <div class="nav-acciones">

                <!-- CARRITO -->
                <button
                    id="btn-carrito"
                    class="nav-carrito"
                    type="button"
                    aria-label="Abrir carrito"
                >

                    ${svg(`
                        <circle cx="9" cy="20" r="1.5"/>
                        <circle cx="18" cy="20" r="1.5"/>
                        <path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6"/>
                    `)}

                    <span
                        id="badge-carrito"
                        class="badge"
                        hidden
                    >
                        0
                    </span>

                </button>


                <!-- CUENTA -->
                <a
                    href="login.html"
                    class="nav-login"
                >
                    Iniciar sesión
                </a>

            </div>


            <!-- BOTÓN MÓVIL -->
            <button
                type="button"
                id="btn-menu-movil"
                class="nav-menu-movil"
                aria-label="Abrir menú"
                aria-expanded="false"
            >
                ☰
            </button>

        </div>

    `;


    const buscador = host.querySelector('input[name="q"]');

    buscador.value =
        new URLSearchParams(window.location.search).get('q') || '';


    const menuCategorias = host.querySelector('.nav-categorias');

    document.addEventListener('click', (evento) => {

        if (!menuCategorias.contains(evento.target)) {
            menuCategorias.open = false;
        }

    });


    const btnMenuMovil = document.getElementById('btn-menu-movil');
    const menuPrincipal = host.querySelector('.nav-menu');

    btnMenuMovil.addEventListener('click', () => {

        const abierto = menuPrincipal.classList.toggle('nav-menu-abierto');

        btnMenuMovil.setAttribute(
            'aria-expanded',
            String(abierto)
        );

        btnMenuMovil.textContent = abierto ? '✕' : '☰';

    });


    const badge = document.getElementById('badge-carrito');

    document.addEventListener('carrito:cambio', (evento) => {

        const cantidad = Number(evento.detail?.cantidad || 0);

        badge.textContent = cantidad;
        badge.hidden = cantidad === 0;

    });

})();
