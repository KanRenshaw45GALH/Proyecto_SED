Auth.proteger();

const aviso = document.getElementById('aviso-ventas');
const tablaVentas = document.getElementById('tabla-ventas');
const formBuscarFactura = document.getElementById('form-buscar-factura');
const inputCodigoFactura = document.getElementById('input-codigo-factura');
const filtroEstadoVenta = document.getElementById('filtro-estado-venta');
const btnRecargarVentas = document.getElementById('btn-recargar-ventas');

// Modal Detalle de Factura
const modalFactura = document.getElementById('modal-factura');
const tituloModalFactura = document.getElementById('titulo-modal-factura');
const resumenCabeceraFactura = document.getElementById('resumen-cabecera-factura');
const tablaDetalleFactura = document.getElementById('tabla-detalle-factura');
const facturaMontoTotal = document.getElementById('factura-monto-total');
const btnCerrarModalFactura = document.getElementById('btn-cerrar-modal-factura');
const btnCerrarFacturaPie = document.getElementById('btn-cerrar-factura-pie');
const btnImprimirFactura = document.getElementById('btn-imprimir-factura');

let listaVentas = [];

function mostrarAviso(texto, tipo = 'error') {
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

function formatearFecha(fechaIso) {
  if (!fechaIso) return '—';
  const fecha = new Date(fechaIso);
  return Number.isNaN(fecha.getTime())
    ? String(fechaIso)
    : fecha.toLocaleDateString('es-SV', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
}

function renderizarBadgeEstado(estado) {
  if (estado === 'Confirmado') return '<span class="badge badge-ok">Confirmado</span>';
  if (estado === 'Cancelado') return '<span class="badge badge-error">Cancelado</span>';
  return '<span class="badge badge-alerta">Pendiente</span>';
}

function renderizarTablaVentas() {
  const estadoSeleccionado = filtroEstadoVenta.value;

  const filtradas = listaVentas.filter(v => {
    if (!estadoSeleccionado) return true;
    return v.Estado_Pago === estadoSeleccionado;
  });

  if (filtradas.length === 0) {
    tablaVentas.innerHTML = '<tr><td colspan="9">No se encontraron ventas para el filtro seleccionado.</td></tr>';
    return;
  }

  tablaVentas.innerHTML = filtradas.map(v => {
    const idVenta = v.ID_Venta ?? v.Id_Venta;
    const codigoFactura = v.Factura_Codigo ?? v.Factura_codigo;
    const nombreComprador = `${v.Comprador_Nombre || ''} ${v.Comprador_Apellido || ''}`.trim() || `Usuario #${v.ID_Usuario}`;
    const correo = v.Comprador_Email || '—';
    const metodo = v.Metodo_Pago || v.Metodo_pago || 'Sin definir';

    return `
      <tr>
        <td>#${idVenta}</td>
        <td><strong>#${codigoFactura}</strong></td>
        <td>${escaparHtml(nombreComprador)}</td>
        <td>${escaparHtml(correo)}</td>
        <td>${formatearFecha(v.Fecha_Compra)}</td>
        <td>${formatearMoneda(v.Monto_Total)}</td>
        <td>${renderizarBadgeEstado(v.Estado_Pago)}</td>
        <td>${escaparHtml(metodo)}</td>
        <td>
          <button type="button" class="btn btn-pequeno btn-roble" data-factura="${codigoFactura}">Ver Factura</button>
        </td>
      </tr>
    `;
  }).join('');
}

async function cargarVentas() {
  try {
    const datos = await Api.get('/ventas');
    listaVentas = datos.ventas || [];
    renderizarTablaVentas();
  } catch (err) {
    mostrarAviso(err.message, 'error');
    tablaVentas.innerHTML = '<tr><td colspan="9">No se pudo cargar el historial de ventas.</td></tr>';
  }
}

async function consultarYMostrarFactura(codigo) {
  mostrarAviso('');

  try {
    const datos = await Api.get(`/ventas/factura/${encodeURIComponent(codigo)}`);
    const filas = datos.factura || [];

    if (filas.length === 0) {
      throw new Error(`No se encontró desglose para la factura #${codigo}.`);
    }

    const cabecera = filas[0];
    const cod = cabecera.Factura_Codigo ?? cabecera.Factura_codigo ?? codigo;
    const comprador = `${cabecera.Comprador || ''} ${cabecera.Apellido || ''}`.trim();
    const metodo = cabecera.Metodo_Pago || cabecera.Metodo_pago || 'Sin definir';

    tituloModalFactura.textContent = `Factura #${cod}`;
    resumenCabeceraFactura.innerHTML = `
      <div><strong>Cliente:</strong><br>${escaparHtml(comprador)}</div>
      <div><strong>Fecha de compra:</strong><br>${formatearFecha(cabecera.Fecha_Compra)}</div>
      <div><strong>Estado de pago:</strong><br>${renderizarBadgeEstado(cabecera.Estado_Pago)}</div>
      <div><strong>Método de pago:</strong><br>${escaparHtml(metodo)}</div>
    `;

    tablaDetalleFactura.innerHTML = filas.map(item => `
      <tr>
        <td><strong>${escaparHtml(item.Producto)}</strong></td>
        <td>${escaparHtml(item.Categoria)}</td>
        <td>${Number(item.Cantidad)}</td>
        <td>${formatearMoneda(item.Precio_Unitario)}</td>
        <td>${formatearMoneda(item.Subtotal)}</td>
      </tr>
    `).join('');

    facturaMontoTotal.textContent = `Monto Total: ${formatearMoneda(cabecera.Monto_Total)}`;
    modalFactura.hidden = false;
  } catch (err) {
    mostrarAviso(err.message, 'error');
  }
}

function cerrarModalFactura() {
  modalFactura.hidden = true;
}

// Eventos
filtroEstadoVenta.addEventListener('change', renderizarTablaVentas);
btnRecargarVentas.addEventListener('click', () => {
  mostrarAviso('');
  cargarVentas();
});

formBuscarFactura.addEventListener('submit', (e) => {
  e.preventDefault();
  const codigo = Number(inputCodigoFactura.value);
  if (!Number.isInteger(codigo) || codigo <= 0) {
    mostrarAviso('Ingresa un código de factura válido mayor a cero.', 'error');
    return;
  }
  consultarYMostrarFactura(codigo);
});

tablaVentas.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-factura]');
  if (!btn) return;
  consultarYMostrarFactura(btn.dataset.factura);
});

btnCerrarModalFactura.addEventListener('click', cerrarModalFactura);
btnCerrarFacturaPie.addEventListener('click', cerrarModalFactura);
btnImprimirFactura.addEventListener('click', () => window.print());

cargarVentas();
