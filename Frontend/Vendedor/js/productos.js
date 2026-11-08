Auth.proteger();

const aviso = document.getElementById('aviso-productos');
const tablaProductos = document.getElementById('tabla-productos');
const filtroCategoria = document.getElementById('filtro-categoria');
const filtroBusqueda = document.getElementById('filtro-busqueda');
const btnRecargar = document.getElementById('btn-recargar-productos');
const btnNuevoProducto = document.getElementById('btn-nuevo-producto');

// Modal Crear / Editar Producto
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

// Modal Ajustar Stock
const modalStock = document.getElementById('modal-stock');
const formStock = document.getElementById('form-stock');
const stockIdProducto = document.getElementById('stock-id-producto');
const stockNombreProducto = document.getElementById('stock-nombre-producto');
const stockNuevo = document.getElementById('stock-nuevo');
const btnCerrarModalStock = document.getElementById('btn-cerrar-modal-stock');
const btnCancelarStock = document.getElementById('btn-cancelar-stock');

let catalogoProductos = [];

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

function escaparHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

function formatearMoneda(monto) {
  return '$' + Number(monto || 0).toFixed(2);
}

function renderizarBadgeStock(stock) {
  const n = Number(stock);
  if (n === 0) return '<span class="badge badge-error">Agotado (0)</span>';
  if (n <= 5) return `<span class="badge badge-alerta">Bajo (${n})</span>`;
  return `<span class="badge badge-ok">${n} uds</span>`;
}

function renderizarTabla() {
  const termino = filtroBusqueda.value.trim().toLowerCase();

  const filtrados = catalogoProductos.filter(p => {
    if (!termino) return true;
    const nombre = (p.Nombre || '').toLowerCase();
    const desc = (p.Descripcion || '').toLowerCase();
    return nombre.includes(termino) || desc.includes(termino);
  });

  if (filtrados.length === 0) {
    tablaProductos.innerHTML = '<tr><td colspan="7">No se encontraron muebles con los criterios seleccionados.</td></tr>';
    return;
  }

  tablaProductos.innerHTML = filtrados.map(p => `
    <tr>
      <td>#${p.ID_Producto}</td>
      <td>${escaparHtml(p.Categoria)}</td>
      <td><strong>${escaparHtml(p.Nombre)}</strong></td>
      <td>${escaparHtml(p.Descripcion || 'Sin descripción')}</td>
      <td>${formatearMoneda(p.Precio)}</td>
      <td>${renderizarBadgeStock(p.Stock)}</td>
      <td>
        <div class="acciones-fila">
          <button type="button" class="btn btn-pequeno btn-secundario" data-accion="editar" data-id="${p.ID_Producto}">Editar</button>
          <button type="button" class="btn btn-pequeno btn-roble" data-accion="stock" data-id="${p.ID_Producto}">Ajustar Stock</button>
        </div>
      </td>
    </tr>
  `).join('');
}

async function cargarProductos() {
  try {
    const categoria = filtroCategoria.value;
    const ruta = categoria ? `/productos?categoria=${encodeURIComponent(categoria)}` : '/productos';
    const datos = await Api.get(ruta);
    catalogoProductos = datos.productos || [];
    renderizarTabla();

    // Si viene desde el dashboard con ?ajustar=ID, abrir modal de stock
    const params = new URLSearchParams(window.location.search);
    const idAjustar = Number(params.get('ajustar'));
    if (idAjustar) {
      const encontrado = catalogoProductos.find(p => Number(p.ID_Producto) === idAjustar);
      if (encontrado) {
        abrirModalStock(encontrado);
        window.history.replaceState({}, document.title, 'productos.html');
      }
    }
  } catch (err) {
    mostrarAviso(err.message, 'error');
    tablaProductos.innerHTML = '<tr><td colspan="7">Error al consultar el catálogo.</td></tr>';
  }
}

function abrirModalNuevoProducto() {
  prodId.value = '';
  formProducto.reset();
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
  grupoStockInicial.hidden = true;
  tituloModalProducto.textContent = `Editar Mueble #${producto.ID_Producto}`;
  modalProducto.hidden = false;
  prodNombre.focus();
}

function cerrarModalProducto() {
  modalProducto.hidden = true;
}

function abrirModalStock(producto) {
  stockIdProducto.value = producto.ID_Producto;
  stockNombreProducto.textContent = `${producto.Nombre} (Stock actual: ${producto.Stock} uds)`;
  stockNuevo.value = producto.Stock;
  modalStock.hidden = false;
  stockNuevo.focus();
}

function cerrarModalStock() {
  modalStock.hidden = true;
}

// Eventos de filtros y botones principales
filtroCategoria.addEventListener('change', cargarProductos);
filtroBusqueda.addEventListener('input', renderizarTabla);
btnRecargar.addEventListener('click', () => {
  mostrarAviso('');
  cargarProductos();
});
btnNuevoProducto.addEventListener('click', abrirModalNuevoProducto);
btnCerrarModalProducto.addEventListener('click', cerrarModalProducto);
btnCancelarProducto.addEventListener('click', cerrarModalProducto);
btnCerrarModalStock.addEventListener('click', cerrarModalStock);
btnCancelarStock.addEventListener('click', cerrarModalStock);

// Delegación de eventos en la tabla
tablaProductos.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-accion]');
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const producto = catalogoProductos.find(p => Number(p.ID_Producto) === id);
  if (!producto) return;

  if (btn.dataset.accion === 'editar') {
    abrirModalEditarProducto(producto);
  } else if (btn.dataset.accion === 'stock') {
    abrirModalStock(producto);
  }
});

// Guardar creación o edición de producto
formProducto.addEventListener('submit', async (e) => {
  e.preventDefault();
  mostrarAviso('');
  btnGuardarProducto.disabled = true;

  const idEdicion = prodId.value;
  const cuerpo = {
    Categoria: prodCategoria.value,
    Nombre: prodNombre.value.trim(),
    Descripcion: prodDescripcion.value.trim() || null,
    Precio: Number(prodPrecio.value)
  };

  try {
    if (idEdicion) {
      await Api.put(`/productos/${idEdicion}`, cuerpo);
      mostrarAviso(`Producto #${idEdicion} actualizado correctamente.`, 'ok');
    } else {
      cuerpo.Stock = Number(prodStock.value);
      const res = await Api.post('/productos', cuerpo);
      mostrarAviso(`Mueble registrado correctamente con ID #${res.ID_Producto}.`, 'ok');
    }
    cerrarModalProducto();
    await cargarProductos();
  } catch (err) {
    mostrarAviso(err.message, 'error');
  } finally {
    btnGuardarProducto.disabled = false;
  }
});

// Guardar ajuste de stock
formStock.addEventListener('submit', async (e) => {
  e.preventDefault();
  mostrarAviso('');

  const id = stockIdProducto.value;
  const nuevoStock = Number(stockNuevo.value);

  try {
    await Api.patch(`/productos/${id}/stock`, { NuevoStock: nuevoStock });
    mostrarAviso(`Existencias del producto #${id} actualizadas a ${nuevoStock} unidades.`, 'ok');
    cerrarModalStock();
    await cargarProductos();
  } catch (err) {
    mostrarAviso(err.message, 'error');
  }
});

cargarProductos();
