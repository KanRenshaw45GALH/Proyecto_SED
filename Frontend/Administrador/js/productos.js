const usuario = Auth.proteger();

if (usuario) {
    console.log('Administrador:', usuario.Nombre);
}

// Elementos principales.
const tablaProductos = document.getElementById('tabla-productos');
const filtroCategoria = document.getElementById('filtro-categoria');
const botonSalir = document.getElementById('btn-salir');

// Elementos del formulario.
const formularioProducto = document.getElementById('form-producto');
const aviso = document.getElementById('aviso');
const botonGuardar = document.getElementById('btn-guardar');
const tituloFormulario = document.getElementById('titulo-formulario');
const botonCancelar = document.getElementById('btn-cancelar');
const campoId = document.getElementById('id-producto');

// Elementos de imágenes.
const campoImagen = document.getElementById('imagen');
const contenedorVistaPrevia = document.getElementById('contenedor-vista-previa');
const vistaPrevia = document.getElementById('vista-previa');
const textoVistaPrevia = document.getElementById('texto-vista-previa');

let urlVistaPrevia = null;

// Escapar texto para evitar insertar HTML no confiable.
function escaparHTML(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caracter]);
}

// Formatear precios en dólares.
function formatearPrecio(precio) {
    return Number(precio).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD'
    });
}

// Mostrar mensajes al administrador.
function mostrarAviso(mensaje, tipo) {
    aviso.textContent = mensaje;
    aviso.className = `aviso aviso-${tipo}`;
    aviso.hidden = false;
}

// Limpiar la vista previa.
function limpiarVistaPrevia() {
    if (urlVistaPrevia) {
        URL.revokeObjectURL(urlVistaPrevia);
        urlVistaPrevia = null;
    }

    vistaPrevia.src = '';
    contenedorVistaPrevia.hidden = true;
    textoVistaPrevia.textContent = '';
}

// Mostrar una imagen seleccionada o existente.
function mostrarVistaPrevia(origen, texto) {
    limpiarVistaPrevia();

    vistaPrevia.src = origen;
    textoVistaPrevia.textContent = texto;
    contenedorVistaPrevia.hidden = false;
}

// Seleccionar y validar una fotografía.
campoImagen.addEventListener('change', () => {
    const archivo = campoImagen.files[0];

    if (!archivo) {
        return;
    }

    const formatosPermitidos = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (!formatosPermitidos.includes(archivo.type)) {
        campoImagen.value = '';
        limpiarVistaPrevia();

        mostrarAviso(
            'Formato no permitido. Utiliza JPG, PNG o WEBP.',
            'error'
        );
        return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
        campoImagen.value = '';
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

    aviso.hidden = true;
});

// Consultar los productos del Backend.
async function cargarProductos(categoria = '') {
    try {
        tablaProductos.innerHTML = `
            <tr>
                <td colspan="8">Cargando productos...</td>
            </tr>
        `;
        const ruta = categoria
            ? `/productos?categoria=${encodeURIComponent(categoria)}`
            : '/productos';
        const datos = await Api.get(ruta);
        mostrarProductos(datos.productos);

    } catch (error) {
        tablaProductos.innerHTML = `
            <tr>
                <td colspan="8">${escaparHTML(error.message)}</td>
            </tr>
        `;
        console.error('Error al cargar productos:', error);
    }
}

// Mostrar los productos en la tabla.
function mostrarProductos(productos) {
    if (!productos || productos.length === 0) {
        tablaProductos.innerHTML = `
            <tr>
                <td colspan="8">No se encontraron productos.</td>
            </tr>
        `;
        return;
    }

    tablaProductos.innerHTML = productos.map(producto => `
        <tr>
            <td>${producto.ID_Producto}</td>
            <td>
                ${
                    producto.Imagen
                        ? `<img
                            class="imagen-producto-tabla"
                            src="${escaparHTML(producto.Imagen)}"
                            alt="${escaparHTML(producto.Nombre)}"
                            loading="lazy"
                        >`
                        : '<span class="sin-imagen">Sin imagen</span>'
                }
            </td>
            <td>${escaparHTML(producto.Nombre)}</td>
            <td>${escaparHTML(producto.Categoria)}</td>
            <td>${formatearPrecio(producto.Precio)}</td>
            <td>${producto.Stock}</td>

            <td>
                <span class="${producto.Estado ? 'estado-activo' : 'estado-inactivo'}">
                    ${producto.Estado ? 'Activo' : 'Inactivo'}
                </span>
            </td>

            <td>
                <div class="acciones-fila">
                    <button
                        type="button"
                        class="btn btn-pequeno btn-secundario btn-editar"
                        data-id="${producto.ID_Producto}">
                        Editar
                    </button>

                    <button
                        type="button"
                        class="btn btn-pequeno btn-roble btn-eliminar"
                        data-id="${producto.ID_Producto}">
                        Eliminar
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}



// Desactivar un producto.
async function eliminarProducto(id) {
    // Buscar el producto en la lista actual.
    const producto = await Api.get(`/productos/${id}`);
    const nombre = producto.producto.Nombre;
    // Solicitar confirmación.
    const confirmar = window.confirm(
        `¿Estás seguro de que deseas desactivar "${nombre}"?\n\nEl producto dejará de aparecer en el catálogo, pero sus datos se conservarán.`
    );
    if (!confirmar) {
        return;
    }
    try {
        const respuesta = await Api.del(`/productos/${id}`);
        mostrarAviso(
            respuesta.mensaje || 'Producto desactivado correctamente.',
            'ok'
        );
        // Actualizar la tabla.
        await cargarProductos(filtroCategoria.value);
    } catch (error) {
        mostrarAviso(error.message, 'error');
    }
}

// Filtrar productos por categoría.
filtroCategoria.addEventListener('change', () => {
    cargarProductos(filtroCategoria.value);
});

// Cerrar sesión.
botonSalir.addEventListener('click', () => {
    Auth.cerrarSesion();
});

// Registrar o editar un producto.
formularioProducto.addEventListener('submit', async (e) => {
    e.preventDefault();
    const editando = Boolean(campoId.value);
    const categoria = document.getElementById('categoria').value;
    const nombre = document.getElementById('nombre').value.trim();
    const descripcion = document.getElementById('descripcion').value.trim();
    const precio = Number(document.getElementById('precio').value);
    const stock = Number(document.getElementById('stock').value);

    // Validaciones básicas.
    if (
        !categoria ||
        !nombre ||
        !descripcion ||
        !Number.isFinite(precio) ||
        precio <= 0 ||
        (!editando && (
            !Number.isInteger(stock) ||
            stock < 0
        ))
    ) {
        mostrarAviso(
            'Verifica los datos ingresados. El precio debe ser mayor a cero y el stock un número entero no negativo.',
            'error'
        );
        return;
    }

    // Validar fotografía.
    const archivo = campoImagen.files[0];

    if (archivo) {
        const formatosPermitidos = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!formatosPermitidos.includes(archivo.type)) {
            mostrarAviso('El formato de la fotografía no es válido.', 'error');
            return;
        }

        if (archivo.size > 5 * 1024 * 1024) {
            mostrarAviso('La fotografía no debe superar los 5 MB.', 'error');
            return;
        }
    }

    try {
        botonGuardar.disabled = true;
        botonGuardar.textContent = editando
            ? 'Actualizando...'
            : 'Registrando...';

        aviso.hidden = true;

        // Preparar los datos para enviarlos mediante FormData.
        const formulario = new FormData();

        formulario.append('Categoria', categoria);
        formulario.append('Nombre', nombre);
        formulario.append('Descripcion', descripcion);
        formulario.append('Precio', precio);

        if (!editando) {
            formulario.append('Stock', stock);
        }

        if (archivo) {
            formulario.append('Imagen', archivo);
        }

        // Enviar al Backend.
        let respuesta;
        if (editando) {
            respuesta = await Api.put(
                `/productos/${campoId.value}`,
                formulario
            );
        } else {
            respuesta = await Api.post(
                '/productos',
                formulario
            );
        }

        mostrarAviso(
            respuesta.mensaje || 'Operación realizada correctamente.',
            'ok'
        );

        // Restablecer formulario.
        formularioProducto.reset();
        campoId.value = '';

        limpiarVistaPrevia();

        tituloFormulario.textContent = 'Registrar producto';
        botonGuardar.textContent = 'Registrar producto';
        botonCancelar.hidden = true;

        // Actualizar tabla.
        filtroCategoria.value = '';
        await cargarProductos();

    } catch (error) {
        mostrarAviso(error.message, 'error');

    } finally {
        botonGuardar.disabled = false;

        botonGuardar.textContent = campoId.value
            ? 'Guardar cambios'
            : 'Registrar producto';
    }
});

// Preparar la edición de un producto.
function prepararEdicion(producto) {
    campoId.value = producto.ID_Producto;

    document.getElementById('categoria').value = producto.Categoria;
    document.getElementById('nombre').value = producto.Nombre;
    document.getElementById('descripcion').value = producto.Descripcion || '';
    document.getElementById('precio').value = producto.Precio;

    // El campo de archivo no se puede rellenar automáticamente.
    campoImagen.value = '';

    if (producto.Imagen) {
        mostrarVistaPrevia(
            producto.Imagen,
            'Fotografía actual. Puedes seleccionar otra para reemplazarla.'
        );
    } else {
        limpiarVistaPrevia();
    }

    tituloFormulario.textContent = 'Editar producto';
    botonGuardar.textContent = 'Guardar cambios';
    botonCancelar.hidden = false;

    formularioProducto.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}


// Detectar clics en los botones de edición y eliminación.
tablaProductos.addEventListener('click', async (e) => {
    const botonEditar = e.target.closest('.btn-editar');
    const botonEliminar = e.target.closest('.btn-eliminar');

    // Si se presionó Editar.
    if (botonEditar) {
        const id = botonEditar.dataset.id;

        try {
            const datos = await Api.get(`/productos/${id}`);
            prepararEdicion(datos.producto);
        } catch (error) {
            mostrarAviso(error.message, 'error');
        }
        return;
    }

    // Si se presionó Eliminar.
    if (botonEliminar) {
        const id = botonEliminar.dataset.id;
        await eliminarProducto(id);
    }
});


// Cancelar edición.
botonCancelar.addEventListener('click', () => {
    formularioProducto.reset();
    campoId.value = '';
    limpiarVistaPrevia();
    tituloFormulario.textContent = 'Registrar producto';
    botonGuardar.textContent = 'Registrar producto';
    botonCancelar.hidden = true;
    aviso.hidden = true;
});

// Cargar productos al entrar.
cargarProductos();
