
// ============================================
// MUEBLEXPRESS - PÁGINA PRINCIPAL
// Productos destacados
// ============================================

(function () {

    // Elementos HTML.
    const gridDestacados = document.getElementById('grid-destacados');
    const estadoDestacados = document.getElementById('estado-destacados');

    // Lista de productos.
    let productosDestacados = [];


    // ============================================
    // MOSTRAR MENSAJES
    // ============================================

    function mostrarEstado(mensaje, error = false) {

        estadoDestacados.textContent = mensaje;

        estadoDestacados.className = error
            ? 'inicio-estado aviso-error'
            : 'inicio-estado';

    }


    // ============================================
    // MOSTRAR PRODUCTOS
    // ============================================

    function mostrarProductos() {

        if (productosDestacados.length === 0) {

            mostrarEstado('No hay productos disponibles actualmente.');

            gridDestacados.innerHTML = '';

            return;
        }

        mostrarEstado(
            `Mostrando ${productosDestacados.length} productos destacados.`
        );


        gridDestacados.innerHTML = productosDestacados.map(producto => {

            const imagen = producto.Imagen
                ? `<img
                      src="${esc(producto.Imagen)}"
                      alt="${esc(producto.Nombre)}"
                      loading="lazy"
                   >`
                : `<div class="inicio-sin-imagen">
                      ${esc(producto.Categoria)}
                   </div>`;

            const agotado = Number(producto.Stock) <= 0;

            return `
                <article class="inicio-producto">

                    <div class="inicio-producto-imagen">
                        ${imagen}
                    </div>

                    <div class="inicio-producto-contenido">

                        <span class="inicio-producto-categoria">
                            ${esc(producto.Categoria)}
                        </span>

                        <h3>
                            ${esc(producto.Nombre)}
                        </h3>

                        <p>
                            ${esc(producto.Descripcion || 'Descubre este producto en MueblExpress.')}
                        </p>

                        <div class="inicio-producto-pie">

                            <strong>
                                ${dinero.format(Number(producto.Precio))}
                            </strong>

                            <button
                                type="button"
                                class="inicio-agregar-carrito"
                                data-agregar="${Number(producto.ID_Producto)}"
                                ${agotado ? 'disabled' : ''}
                            >
                                ${agotado ? 'Agotado' : 'Agregar'}
                            </button>

                        </div>

                    </div>

                </article>
            `;

        }).join('');

    }


    // ============================================
    // CONSULTAR PRODUCTOS EN EL BACKEND
    // ============================================

    async function cargarDestacados() {

        mostrarEstado('Cargando productos...');

        try {

            const respuesta = await Api.get('/productos');

            // Obtener los productos enviados por el backend.
            const productos = respuesta.productos || [];

            // Mostrar únicamente productos con stock disponible.
            productosDestacados = productos
                .filter(producto => Number(producto.Estado) === 1)
                .slice(0, 6);

            mostrarProductos();

        } catch (error) {

            console.error('Error al cargar productos destacados:', error);

            mostrarEstado(
                'No fue posible cargar los productos. Intenta nuevamente.',
                true
            );

        }

    }


    // ============================================
    // AGREGAR PRODUCTOS AL CARRITO
    // ============================================

    gridDestacados.addEventListener('click', (evento) => {

        const boton = evento.target.closest('[data-agregar]');

        if (!boton) return;

        const idProducto = Number(boton.dataset.agregar);

        const producto = productosDestacados.find(
            p => Number(p.ID_Producto) === idProducto
        );

        if (!producto) return;

        const agregado = Carrito.agregar(producto);

        if (agregado) {

            const textoOriginal = boton.textContent;

            boton.textContent = '¡Agregado!';

            boton.disabled = true;

            setTimeout(() => {

                boton.textContent = textoOriginal;

                boton.disabled = false;

            }, 1000);

        }

    });


    // ============================================
    // INICIAR PÁGINA PRINCIPAL
    // ============================================

    cargarDestacados();

})();

//-U user_SED \
