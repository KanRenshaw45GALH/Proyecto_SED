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
            <td>—</td>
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
const formularioProducto = document.getElementById('form-producto');
const aviso = document.getElementById('aviso');
const botonGuardar = document.getElementById('btn-guardar');

// Mostrar mensajes al administrador.
function mostrarAviso(mensaje, tipo) {
    aviso.textContent = mensaje;
    aviso.className = `aviso aviso-${tipo}`;
    aviso.hidden = false;
}

// Registrar un nuevo producto.
formularioProducto.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Obtener los datos del formulario.
    const producto = {
        Categoria: document.getElementById('categoria').value,
        Nombre: document.getElementById('nombre').value.trim(),
        Descripcion: document.getElementById('descripcion').value.trim(),
        Precio: Number(document.getElementById('precio').value),
        Stock: Number(document.getElementById('stock').value)
    };
    // Validaciones básicas.
    if (
        !producto.Categoria ||
        !producto.Nombre ||
        !producto.Descripcion ||
        !Number.isFinite(producto.Precio) ||
        producto.Precio <= 0 ||
        !Number.isInteger(producto.Stock) ||
        producto.Stock < 0
    ) {
        mostrarAviso('Verifica los datos ingresados. El precio debe ser mayor a cero y el stock un número entero no negativo.', 'error');
        return;
    }

    try {
        botonGuardar.disabled = true;
        botonGuardar.textContent = 'Registrando...';
        aviso.hidden = true;

        // Enviar los datos al Backend.
        const respuesta = await Api.post('/productos', producto);
        mostrarAviso(respuesta.mensaje || 'Producto registrado correctamente.', 'ok');

        // Limpiar el formulario.
        formularioProducto.reset();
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

// Cargar productos al entrar.
cargarProductos();