// Estado del carrito. Se guarda en localStorage para compartirlo entre páginas.
const CLAVE_CARRITO = 'sed_carrito';
const dinero = new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' });

function esc(texto) {
  return String(texto == null ? '' : texto).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const Carrito = (function () {
  let items = leer();

  function leer() {
    try { return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || []; }
    catch (e) { return []; }
  }
  function emitir(nombre, detalle) { document.dispatchEvent(new CustomEvent(nombre, { detail: detalle })); }
  function cantidad() { return items.reduce((s, i) => s + i.cantidad, 0); }
  function guardar() {
    try { localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items)); } catch (e) { /* sin almacenamiento */ }
    emitir('carrito:cambio', { cantidad: cantidad() });
  }

  const api = {
    lista: () => items,
    cantidad,
    total: () => items.reduce((s, i) => s + i.precio * i.cantidad, 0),
    // p = producto tal como lo devuelve /api/productos
    agregar(p) {
      const it = items.find((i) => i.id === p.ID_Producto);
      if (it) {
        if (it.cantidad >= p.Stock) { emitir('carrito:limite'); return false; }
        it.cantidad++;
        it.stock = p.Stock;
      } else {
        if (p.Stock < 1) { emitir('carrito:limite'); return false; }
        items.push({ id: p.ID_Producto, nombre: p.Nombre, precio: p.Precio, imagen: p.Imagen || '', stock: p.Stock, cantidad: 1 });
      }
      guardar();
      emitir('carrito:agregado', { nombre: p.Nombre });
      return true;
    },
    cambiar(id, delta) {
      const it = items.find((i) => i.id === id);
      if (!it) return;
      const nueva = it.cantidad + delta;
      if (nueva < 1) return api.quitar(id);
      if (nueva > it.stock) { emitir('carrito:limite'); return; }
      it.cantidad = nueva;
      guardar();
    },
    quitar(id) { items = items.filter((i) => i.id !== id); guardar(); },
    vaciar() { items = []; guardar(); },
    recargar() { items = leer(); emitir('carrito:cambio', { cantidad: cantidad() }); }
  };

  emitir('carrito:cambio', { cantidad: cantidad() }); // pinta el contador al cargar
  return api;
})();

//sqlcmd -S 192.168.56.1,1433 \