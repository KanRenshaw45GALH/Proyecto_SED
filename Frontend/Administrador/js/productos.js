const usuario = Auth.proteger();
if (usuario) {
    // Mostrar el nombre del administrador.
    console.log('Administrador:', usuario.Nombre);
}

const tablaProductos = document.getElementById('tabla-productos');
const filtroCategoria = document.getElementById('filtro-categoria');
const botonSalir = document.getElementById('btn-salir');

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

// Consultar los productos del Backend.
async function cargarProductos(categoria = '') {
    try {
        tablaProductos.innerHTML = `
            <tr>
                <td colspan="7">Cargando productos...</td>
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
                <td colspan="7">
                    ${escaparHTML(error.message)}
                </td>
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
                <td colspan="7">No se encontraron productos.</td>
            </tr>
        `;
        return;
    }
    tablaProductos.innerHTML = productos.map(producto => `
        <tr>
            <td>${producto.ID_Producto}</td>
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
                <button
                    class="btn btn-editar"
                    type="button"
                    data-id="${producto.ID_Producto}">
                    Editar
                </button>
            </td>
        </tr>
    `).join('');
}

// Filtrar productos por categoría.
filtroCategoria.addEventListener('change', () => {
    cargarProductos(filtroCategoria.value);
});

// Cerrar sesión.
botonSalir.addEventListener('click', () => {
    Auth.cerrarSesion();
});


// Elementos del formulario.
// Elementos del formulario.
const formularioProducto = document.getElementById('form-producto');
const aviso = document.getElementById('aviso');
const botonGuardar = document.getElementById('btn-guardar');
const tituloFormulario = document.getElementById('titulo-formulario');
const botonCancelar = document.getElementById('btn-cancelar');
const campoId = document.getElementById('id-producto');

// Mostrar mensajes al administrador.
function mostrarAviso(mensaje, tipo) {
    aviso.textContent = mensaje;
    aviso.className = `aviso aviso-${tipo}`;
    aviso.hidden = false;
}

// Registrar un nuevo producto.
formularioProducto.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Comprobar si estamos editando y Obtener datos.
    const editando = Boolean(campoId.value);
    const producto = {
        Categoria: document.getElementById('categoria').value,
        Nombre: document.getElementById('nombre').value.trim(),
        Descripcion: document.getElementById('descripcion').value.trim(),
        Precio: Number(document.getElementById('precio').value)
    };

    // Validaciones básicas.
    if (!editando) {
        producto.Stock = Number(document.getElementById('stock').value);
    }
    if (
        !producto.Categoria ||
        !producto.Nombre ||
        !producto.Descripcion ||
        !Number.isFinite(producto.Precio) ||
        producto.Precio <= 0 ||
        (!editando && (
            !Number.isInteger(producto.Stock) ||
            producto.Stock < 0
        ))
    ) {
        mostrarAviso('Verifica los datos ingresados. El precio debe ser mayor a cero y el stock un número entero no negativo.', 'error');
        return;
    }
    try {
        botonGuardar.disabled = true;
        botonGuardar.textContent = editando? 'Actualizando...': 'Registrando...';
        aviso.hidden = true;

        // Registrar o actualizar el producto y Enviar los datos al Backend.
        let respuesta;
        if (editando) {
            respuesta = await Api.put(
                `/productos/${campoId.value}`,
                producto
            );
        } else {
            respuesta = await Api.post('/productos', producto);
        }
        mostrarAviso(respuesta.mensaje || (editando? 'Producto actualizado correctamente.': 'Producto registrado correctamente.'),  'ok'
);
        // Limpiar el formulario.
        formularioProducto.reset(); 
        campoId.value = '';
        tituloFormulario.textContent = 'Registrar producto';
        botonGuardar.textContent = 'Registrar producto';
        botonCancelar.hidden = true;
        // Mostrar nuevamente todos los productos.
        filtroCategoria.value = '';
        await cargarProductos();

    } catch (error) {
        mostrarAviso(error.message, 'error');
    } finally {
        botonGuardar.disabled = false;
        botonGuardar.textContent = 'Registrar producto';
    }
});

// Cargar los datos del producto en el formulario.
function prepararEdicion(producto) {
    campoId.value = producto.ID_Producto;
    document.getElementById('categoria').value = producto.Categoria;
    document.getElementById('nombre').value = producto.Nombre;
    document.getElementById('descripcion').value = producto.Descripcion || '';
    document.getElementById('precio').value = producto.Precio;
    tituloFormulario.textContent = 'Editar producto';
    botonGuardar.textContent = 'Guardar cambios';
    botonCancelar.hidden = false;
    formularioProducto.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Detectar los clics en los botones de la tabla.
tablaProductos.addEventListener('click', async (e) => {
    const boton = e.target.closest('.btn-editar');
    if (!boton) return;

    const id = boton.dataset.id;
    try {
        const datos = await Api.get(`/productos/${id}`);
        prepararEdicion(datos.producto);
    } catch (error) {
        mostrarAviso(error.message, 'error');
    }
});



// Cancelar la edición de un producto.
botonCancelar.addEventListener('click', () => {
    formularioProducto.reset();

    campoId.value = '';
    tituloFormulario.textContent = 'Registrar producto';
    botonGuardar.textContent = 'Registrar producto';
    botonCancelar.hidden = true;

    aviso.hidden = true;
});
// Cargar productos al entrar.
cargarProductos();