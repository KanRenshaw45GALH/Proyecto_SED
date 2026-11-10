// Navbar compartido: logo, iconos, buscador y menú. Se dibuja en <header id="navbar">.
(function () {
  const categorias = ['Sala', 'Comedor', 'Dormitorio', 'Patio'];
  const svg = (contenido) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + contenido + '</svg>';
  const host = document.getElementById('navbar');
  host.className = 'navbar';
  host.innerHTML =
    '<div class="nav-in">' +
      '<div class="nav-top">' +
        '<a class="logo" href="index.html">MueblExpress</a>' +
        '<div class="nav-iconos">' +
          '<button id="btn-carrito" class="icono" type="button" aria-label="Abrir carrito">' +
            svg('<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6"/>') +
            '<span id="badge-carrito" class="badge" hidden>0</span>' +
          '</button>' +
          '<a class="icono" href="#" aria-label="Mi cuenta">' + svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>') + '</a>' +
        '</div>' +
      '</div>' +
      '<form class="nav-buscar" action="productos.html" method="get" role="search">' +
        '<input type="search" name="q" placeholder="Buscar muebles..." aria-label="Buscar muebles">' +
        '<button type="submit" aria-label="Buscar">' + svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>') + '</button>' +
      '</form>' +
      '<nav class="nav-links" aria-label="Principal">' +
        '<a href="index.html">Inicio</a>' +
        '<details class="cat"><summary>Categorías ▾</summary><ul>' +
          categorias.map(c => '<li><a href="productos.html?categoria=' + c + '">' + c + '</a></li>').join('') +
        '</ul></details>' +
        '<a href="#">Ofertas</a>' +
        '<a href="#">Contacto</a>' +
      '</nav>' +
    '</div>';

  host.querySelector('input[name="q"]').value = new URLSearchParams(location.search).get('q') || '';

  // Cerrar el menú de categorías al hacer clic fuera.
  const menu = host.querySelector('.cat');
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });

  // Contador del carrito (lo emite carrito.js).
  const badge = document.getElementById('badge-carrito');
  document.addEventListener('carrito:cambio', (e) => {
    badge.textContent = e.detail.cantidad;
    badge.hidden = !e.detail.cantidad;
  });
})();