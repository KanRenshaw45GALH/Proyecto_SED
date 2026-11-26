Auth.proteger();


const aviso = document.getElementById('aviso-productos');
const tablaProductos = document.getElementById('tabla-productos');
const filtroCategoria = document.getElementById('filtro-categoria');
const filtroBusqueda = document.getElementById('filtro-busqueda');
const btnRecargar = document.getElementById('btn-recargar-productos');
const btnNuevoProducto = document.getElementById('btn-nuevo-producto');
const modalProducto = document.getElementById('modal-producto');
const tituloModalProducto = document.getElementById('titulo-modal-producto');
const formProducto = document.getElementById('form-producto');
const prodId = document.getElementById('prod-id');
const prodCategoria = document.getElementById('prod-categoria');
const prodPrecio = document.getElementById('prod-precio');
const prodNombre = document.getElementById('prod-nombre');
const prodDescripcion = document.getElementById('prod-descripcion');
const grupoStockInicial = document.getElementById('grupo-stock-inicial');
const prodStock = document.getElementById('prod-stock');
const btnGuardarProducto = document.getElementById('btn-guardar-producto');
const btnCerrarModalProducto = document.getElementById('btn-cerrar-modal-producto');
const btnCancelarProducto = document.getElementById('btn-cancelar-producto');
const prodImagen = document.getElementById('prod-imagen');
const contenedorVistaPrevia = document.getElementById('contenedor-vista-previa');
const vistaPrevia = document.getElementById('vista-previa');
const textoVistaPrevia = document.getElementById('texto-vista-previa');

let urlVistaPrevia = null;


const modalStock = document.getElementById('modal-stock');
const formStock = document.getElementById('form-stock');
const stockIdProducto = document.getElementById('stock-id-producto');
const stockNombreProducto = document.getElementById('stock-nombre-producto');
const stockNuevo = document.getElementById('stock-nuevo');

const btnCerrarModalStock = document.getElementById('btn-cerrar-modal-stock');
const btnCancelarStock = document.getElementById('btn-cancelar-stock');


let catalogoProductos = [];

// Mostrar mensajes.
function mostrarAviso(texto, tipo = 'ok') {
    if (!texto) {
        aviso.hidden = true;
        aviso.textContent = '';
        return;
    }

    aviso.className = `aviso ${tipo === 'error' ? 'aviso-error' : 'aviso-ok'}`;
    aviso.textContent = texto;
    aviso.hidden = false;
}

// Evitar insertar contenido HTML no confiable.
function escaparHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}

// Formatear precios.
function formatearMoneda(monto) {
    return '$' + Number(monto || 0).toFixed(2);
}

// Mostrar estado del stock.
function renderizarBadgeStock(stock) {
    const n = Number(stock);

    if (n === 0) {
        return '<span class="badge badge-error">Agotado (0)</span>';
    }

    if (n <= 5) {
        return `<span class="badge badge-alerta">Bajo (${n})</span>`;
    }

    return `<span class="badge badge-ok">${n} uds</span>`;
}


// Limpiar la vista previa.
function limpiarVistaPrevia() {
    if (urlVistaPrevia) {
        URL.revokeObjectURL(urlVistaPrevia);
        urlVistaPrevia = null;
    }

    vistaPrevia.removeAttribute('src');
    textoVistaPrevia.textContent = '';
    contenedorVistaPrevia.hidden = true;
}

// Mostrar una fotografía.
function mostrarVistaPrevia(origen, texto) {
    limpiarVistaPrevia();

    vistaPrevia.src = origen;
    textoVistaPrevia.textContent = texto;
    contenedorVistaPrevia.hidden = false;
}

// Detectar cuando el vendedor selecciona una fotografía.
prodImagen.addEventListener('change', () => {
    const archivo = prodImagen.files[0];

    if (!archivo) {
        return;
    }

    const formatosPermitidos = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (!formatosPermitidos.includes(archivo.type)) {
        prodImagen.value = '';
        limpiarVistaPrevia();

        mostrarAviso(
            'Formato no permitido. Utiliza JPG, PNG o WEBP.',
            'error'
        );

        return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
        prodImagen.value = '';
        limpiarVistaPrevia();

        mostrarAviso(
            'La fotografía no debe superar los 5 MB.',
            'error'
        );

        return;
    }

    urlVistaPrevia = URL.createObjectURL(archivo);

    mostrarVistaPrevia(
        urlVistaPrevia,
        archivo.name
    );
});


function renderizarTabla() {
    const termino = filtroBusqueda.value.trim().toLowerCase();

    const filtrados = catalogoProductos.filter(producto => {
        if (!termino) return true;

        const nombre = (producto.Nombre || '').toLowerCase();
        const descripcion = (producto.Descripcion || '').toLowerCase();

        return nombre.includes(termino) ||
               descripcion.includes(termino);
    });

    if (filtrados.length === 0) {
        tablaProductos.innerHTML = `
            <tr>
                <td colspan="8">
                    No se encontraron muebles con los criterios seleccionados.
                </td>
            </tr>
        `;

        return;
    }

    tablaProductos.innerHTML = filtrados.map(producto => `
        <tr>

            <td>#${producto.ID_Producto}</td>

            <td>
                ${
                    producto.Imagen
                        ? `
                            <img
                                class="imagen-producto-tabla"
                                src="${escaparHtml(producto.Imagen)}"
                                alt="${escaparHtml(producto.Nombre)}"
                                loading="lazy"
                            >
                        `
                        : '<span class="sin-imagen">Sin imagen</span>'
                }
            </td>

            <td>${escaparHtml(producto.Categoria)}</td>

            <td>
                <strong>${escaparHtml(producto.Nombre)}</strong>
            </td>

            <td>
                ${escaparHtml(producto.Descripcion || 'Sin descripción')}
            </td>

            <td>${formatearMoneda(producto.Precio)}</td>

            <td>${renderizarBadgeStock(producto.Stock)}</td>

            <td>
                <div class="acciones-fila">

                    <button
                        type="button"
                        class="btn btn-pequeno btn-secundario"
                        data-accion="editar"
                        data-id="${producto.ID_Producto}"
                    >
                        Editar
                    </button>

                    <button
                        type="button"
                        class="btn btn-pequeno btn-roble"
                        data-accion="stock"
                        data-id="${producto.ID_Producto}"
                    >
                        Ajustar Stock
                    </button>

                </div>
            </td>

        </tr>
    `).join('');
}


async function cargarProductos() {
    try {
        const categoria = filtroCategoria.value;
        const ruta = categoria
            ? `/productos?categoria=${encodeURIComponent(categoria)}`
            : '/productos';
        const datos = await Api.get(ruta);
        catalogoProductos = datos.productos || [];
        renderizarTabla();
        // Permitir abrir directamente el modal de stock
        // desde el dashboard mediante ?ajustar=ID.
        const parametros = new URLSearchParams(window.location.search);
        const idAjustar = Number(parametros.get('ajustar'));

        if (idAjustar) {
            const encontrado = catalogoProductos.find(
                producto => Number(producto.ID_Producto) === idAjustar
            );

            if (encontrado) {
                abrirModalStock(encontrado);
                window.history.replaceState(
                    {},
                    document.title,
                    'productos.html'
                );
            }
        }

    } catch (err) {
        mostrarAviso(err.message, 'error');

        tablaProductos.innerHTML = `
            <tr>
                <td colspan="8">
                    Error al consultar el catálogo.
                </td>
            </tr>
        `;
    }
}


function abrirModalNuevoProducto() {
    prodId.value = '';
    formProducto.reset();
    limpiarVistaPrevia();

    prodCategoria.value = 'Comedor';
    prodStock.value = '0';
    grupoStockInicial.hidden = false;
    tituloModalProducto.textContent = 'Registrar Mueble';
    modalProducto.hidden = false;
    prodNombre.focus();
}


function abrirModalEditarProducto(producto) {
    prodId.value = producto.ID_Producto;
    prodCategoria.value = producto.Categoria;
    prodPrecio.value = Number(producto.Precio).toFixed(2);
    prodNombre.value = producto.Nombre;
    prodDescripcion.value = producto.Descripcion || '';
    // Limpiar cualquier fotografía seleccionada anteriormente.
    prodImagen.value = '';
    limpiarVistaPrevia();
    // Mostrar la fotografía actual del producto.
    if (producto.Imagen) {
        mostrarVistaPrevia(
            producto.Imagen,
            'Fotografía actual del producto'
        );
    }
    grupoStockInicial.hidden = true;
    tituloModalProducto.textContent =
        `Editar Mueble #${producto.ID_Producto}`;
    modalProducto.hidden = false;
    prodNombre.focus();
}


function cerrarModalProducto() {
    modalProducto.hidden = true;
    formProducto.reset();
    limpiarVistaPrevia();
}


function abrirModalStock(producto) {
    stockIdProducto.value = producto.ID_Producto;
    stockNombreProducto.textContent =
        `${producto.Nombre} (Stock actual: ${producto.Stock} uds)`;
    stockNuevo.value = producto.Stock;
    modalStock.hidden = false;
    stockNuevo.focus();
}

function cerrarModalStock() {
    modalStock.hidden = true;
}


filtroCategoria.addEventListener('change', cargarProductos);
filtroBusqueda.addEventListener('input', renderizarTabla);
btnRecargar.addEventListener('click', () => {
    mostrarAviso('');
    cargarProductos();
});
btnNuevoProducto.addEventListener('click', abrirModalNuevoProducto);
btnCerrarModalProducto.addEventListener(
    'click',
    cerrarModalProducto
);
btnCancelarProducto.addEventListener(
    'click',
    cerrarModalProducto
);
btnCerrarModalStock.addEventListener(
    'click',
    cerrarModalStock
);
btnCancelarStock.addEventListener(
    'click',
    cerrarModalStock
);


tablaProductos.addEventListener('click', (e) => {
    const boton = e.target.closest('button[data-accion]');
    if (!boton) return;
    const id = Number(boton.dataset.id);
    const producto = catalogoProductos.find(
        p => Number(p.ID_Producto) === id
    );

    if (!producto) return;
    if (boton.dataset.accion === 'editar') {
        abrirModalEditarProducto(producto);
    } else if (boton.dataset.accion === 'stock') {
        abrirModalStock(producto);
    }
});


formProducto.addEventListener('submit', async (e) => {
    e.preventDefault();

    mostrarAviso('');

    const idEdicion = prodId.value;
    const archivo = prodImagen.files[0];

    const precio = Number(prodPrecio.value);

    // Validar precio.
    if (!Number.isFinite(precio) || precio < 0) {
        mostrarAviso(
            'El precio debe ser un número válido mayor o igual a cero.',
            'error'
        );

        return;
    }

    // Validar nombre.
    if (!prodNombre.value.trim()) {
        mostrarAviso(
            'El nombre del producto es obligatorio.',
            'error'
        );

        return;
    }

    // Validar stock inicial.
    if (!idEdicion) {
        const stock = Number(prodStock.value);

        if (!Number.isInteger(stock) || stock < 0) {
            mostrarAviso(
                'El stock debe ser un número entero mayor o igual a cero.',
                'error'
            );

            return;
        }
    }

    // Validar archivo seleccionado.
    if (archivo) {
        const formatosPermitidos = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!formatosPermitidos.includes(archivo.type)) {
            mostrarAviso(
                'Formato no permitido. Utiliza JPG, PNG o WEBP.',
                'error'
            );

            return;
        }

        if (archivo.size > 5 * 1024 * 1024) {
            mostrarAviso(
                'La fotografía no debe superar los 5 MB.',
                'error'
            );

            return;
        }
    }

    // Crear FormData para enviar los datos y la fotografía.
    const formulario = new FormData();

    formulario.append('Categoria', prodCategoria.value);
    formulario.append('Nombre', prodNombre.value.trim());

    formulario.append(
        'Descripcion',
        prodDescripcion.value.trim()
    );

    formulario.append('Precio', precio);

    // El stock inicial solo se envía al registrar.
    if (!idEdicion) {
        formulario.append('Stock', Number(prodStock.value));
    }

    // Agregar fotografía únicamente si se seleccionó una.
    if (archivo) {
        formulario.append('Imagen', archivo);
    }

    try {
        btnGuardarProducto.disabled = true;

        if (idEdicion) {

            // Actualizar producto.
            await Api.put(
                `/productos/${idEdicion}`,
                formulario
            );

            mostrarAviso(
                `Producto #${idEdicion} actualizado correctamente.`,
                'ok'
            );

        } else {

            // Registrar producto.
            const respuesta = await Api.post(
                '/productos',
                formulario
            );

            mostrarAviso(
                `Mueble registrado correctamente con ID #${respuesta.ID_Producto}.`,
                'ok'
            );
        }

        cerrarModalProducto();

        await cargarProductos();

    } catch (err) {
        mostrarAviso(err.message, 'error');

    } finally {
        btnGuardarProducto.disabled = false;
    }
});


formStock.addEventListener('submit', async (e) => {
    e.preventDefault();

    mostrarAviso('');

    const id = stockIdProducto.value;
    const nuevoStock = Number(stockNuevo.value);

    if (!Number.isInteger(nuevoStock) || nuevoStock < 0) {
        mostrarAviso(
            'El stock debe ser un entero mayor o igual a cero.',
            'error'
        );

        return;
    }

    try {
        await Api.patch(
            `/productos/${id}/stock`,
            {
                NuevoStock: nuevoStock
            }
        );

        mostrarAviso(
            `Existencias del producto #${id} actualizadas a ${nuevoStock} unidades.`,
            'ok'
        );

        cerrarModalStock();

        await cargarProductos();

    } catch (err) {
        mostrarAviso(err.message, 'error');
    }
});

cargarProductos();
