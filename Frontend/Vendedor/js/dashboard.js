Auth.proteger();

const aviso = document.getElementById('aviso-dashboard');
const kpiProductos = document.getElementById('kpi-productos');
const kpiStockBajo = document.getElementById('kpi-stock-bajo');
const kpiVentas = document.getElementById('kpi-ventas');
const kpiIngresos = document.getElementById('kpi-ingresos');
const tablaAlertas = document.getElementById('tabla-alertas-stock');
const tablaVentas = document.getElementById('tabla-ultimas-ventas');

function mostrarError(texto) {
  aviso.textContent = texto;
  aviso.hidden = !texto;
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

function badgeEstadoPago(estado) {
  if (estado === 'Confirmado') return '<span class="badge badge-ok">Confirmado</span>';
  if (estado === 'Cancelado') return '<span class="badge badge-error">Cancelado</span>';
  return '<span class="badge badge-alerta">Pendiente</span>';
}

async function cargarDashboard() {
  mostrarError('');

  try {
    const [resProd, resVentas] = await Promise.allSettled([
      Api.get('/productos'),
      Api.get('/ventas')
    ]);

    if (resProd.status === 'fulfilled') {
      const productos = resProd.value.productos || [];
      const bajos = productos.filter(p => Number(p.Stock) <= 5);

      kpiProductos.textContent = productos.length;
      kpiStockBajo.textContent = bajos.length;

      if (bajos.length === 0) {
        tablaAlertas.innerHTML = '<tr><td colspan="6">Todo el inventario cuenta con stock suficiente (&gt; 5 uds).</td></tr>';
      } else {
        tablaAlertas.innerHTML = bajos.map(p => {
          const stockNum = Number(p.Stock);
          const claseBadge = stockNum === 0 ? 'badge-error' : 'badge-alerta';
          const textoStock = stockNum === 0 ? 'Agotado (0)' : `${stockNum} uds`;
          return `
            <tr>
              <td>#${p.ID_Producto}</td>
              <td>${escaparHtml(p.Categoria)}</td>
              <td><strong>${escaparHtml(p.Nombre)}</strong></td>
              <td>${formatearMoneda(p.Precio)}</td>
              <td><span class="badge ${claseBadge}">${textoStock}</span></td>
              <td>
                <a href="productos.html?ajustar=${p.ID_Producto}" class="btn btn-pequeno btn-roble">Reponer stock</a>
              </td>
            </tr>
          `;
        }).join('');
      }
    } else {
      tablaAlertas.innerHTML = '<tr><td colspan="6">No se pudo cargar el inventario.</td></tr>';
    }

    if (resVentas.status === 'fulfilled') {
      const ventas = resVentas.value.ventas || [];
      const confirmadas = ventas.filter(v => v.Estado_Pago === 'Confirmado');
      const sumaConfirmada = confirmadas.reduce((acc, v) => acc + Number(v.Monto_Total || 0), 0);

      kpiVentas.textContent = ventas.length;
      kpiIngresos.textContent = formatearMoneda(sumaConfirmada);

      const recientes = ventas.slice(0, 6);
      if (recientes.length === 0) {
        tablaVentas.innerHTML = '<tr><td colspan="6">Aún no hay ventas registradas.</td></tr>';
      } else {
        tablaVentas.innerHTML = recientes.map(v => {
          const factura = v.Factura_Codigo ?? v.Factura_codigo;
          const comprador = `${v.Comprador_Nombre || ''} ${v.Comprador_Apellido || ''}`.trim() || `Usuario #${v.ID_Usuario}`;
          return `
            <tr>
              <td><strong>#${factura}</strong></td>
              <td>${escaparHtml(comprador)}</td>
              <td>${formatearFecha(v.Fecha_Compra)}</td>
              <td>${formatearMoneda(v.Monto_Total)}</td>
              <td>${badgeEstadoPago(v.Estado_Pago)}</td>
              <td>${escaparHtml(v.Metodo_Pago || v.Metodo_pago || 'Sin definir')}</td>
            </tr>
          `;
        }).join('');
      }
    } else {
      tablaVentas.innerHTML = '<tr><td colspan="6">No se pudieron cargar las ventas recientes.</td></tr>';
    }
  } catch (err) {
    mostrarError(err.message);
  }
}

cargarDashboard();
