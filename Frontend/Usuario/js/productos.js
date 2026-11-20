// Catálogo: carga productos, filtra por categoría / búsqueda y agrega al carrito.
(function () {
  const params = new URLSearchParams(location.search);
  let categoria = params.get('categoria') || '';
  const busqueda = (params.get('q') || '').trim().toLowerCase();
  const grid = document.getElementById('grid');
  const estado = document.getElementById('estado');
  const pills = document.querySelectorAll('.pill');
  let productos = [];

  function marcarPills() {
    pills.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === categoria)));
  }

  function dibujar() {
    marcarPills();
    const lista = productos.filter((p) =>
      (!categoria || p.Categoria === categoria) &&
      (!busqueda || (p.Nombre + ' ' + (p.Descripcion || '')).toLowerCase().includes(busqueda)));

    estado.className = 'estado';
    estado.textContent = lista.length
      ? lista.length + (lista.length === 1 ? ' producto' : ' productos')
      : 'No encontramos productos con esos filtros.';

    grid.innerHTML = lista.map((p) =>
      '<article class="prod">' +
        '<div class="foto">' + (p.Imagen ? '<img src="' + esc(p.Imagen) + '" alt="' + esc(p.Nombre) + '" loading="lazy">' : esc(p.Categoria)) + '</div>' +
        '<div class="prod-cuerpo">' +
          '<h3>' + esc(p.Nombre) + '</h3>' +
          '<p class="desc">' + esc(p.Descripcion) + '</p>' +
          '<span class="stock">' + (p.Stock > 0 ? p.Stock + ' disponibles' : 'Agotado') + '</span>' +
          '<span class="precio">' + dinero.format(p.Precio) + '</span>' +
          '<button class="btn btn-oro" type="button" data-agregar="' + p.ID_Producto + '"' + (p.Stock < 1 ? ' disabled' : '') + '>' +
            (p.Stock < 1 ? 'Agotado' : 'Agregar al carrito') + '</button>' +
        '</div>' +
      '</article>').join('');
  }

  async function cargar() {
    estado.textContent = 'Cargando productos...';
    try {
      productos = (await Api.get('/productos')).productos || [];
      dibujar();
    } catch (err) {
      estado.textContent = err.message;
      estado.className = 'estado aviso-error';
    }
  }

  pills.forEach((b) => b.addEventListener('click', () => {
    categoria = b.dataset.cat;
    const url = new URL(location.href);
    categoria ? url.searchParams.set('categoria', categoria) : url.searchParams.delete('categoria');
    history.replaceState(null, '', url);
    dibujar();
  }));

  grid.addEventListener('click', (e) => {
    const b = e.target.closest('[data-agregar]');
    if (!b) return;
    const p = productos.find((x) => x.ID_Producto === Number(b.dataset.agregar));
    if (p) Carrito.agregar(p);
  });

  cargar();
})();

//-C