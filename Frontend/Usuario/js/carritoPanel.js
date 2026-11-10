// Carrito lateral (sidebar): lista, cantidades, total.
const CarritoPanel = (function () {
  const panel = document.getElementById('panel-carrito');
  const overlay = document.getElementById('overlay-carrito');
  const lista = document.getElementById('carrito-lista');
  const total = document.getElementById('carrito-total');
  const msg = document.getElementById('carrito-msg');
  const btnAbrir = document.getElementById('btn-carrito');
  const btnFinalizar = document.getElementById('btn-finalizar');
  const btnVaciar = document.getElementById('btn-vaciar');

  function render() {
    const items = Carrito.lista();
    lista.innerHTML = items.length
      ? items.map((i) =>
          '<div class="item">' +
            '<div class="foto">' + (i.imagen ? '<img src="' + esc(i.imagen) + '" alt="">' : esc(i.nombre.charAt(0))) + '</div>' +
            '<div><h4>' + esc(i.nombre) + '</h4>' +
              '<div class="cant">' +
                '<button type="button" data-menos="' + i.id + '" aria-label="Quitar una unidad">−</button>' +
                '<span>' + i.cantidad + '</span>' +
                '<button type="button" data-mas="' + i.id + '" aria-label="Agregar una unidad">+</button>' +
              '</div>' +
              '<button class="quitar" type="button" data-quitar="' + i.id + '">Quitar</button>' +
            '</div>' +
            '<div class="item-precio">' + dinero.format(i.precio * i.cantidad) + '</div>' +
          '</div>').join('')
      : '<p class="estado">Tu carrito está vacío.</p>';
    total.textContent = dinero.format(Carrito.total());
    btnFinalizar.disabled = btnVaciar.hidden = !items.length;
  }

  function abrir() {
    msg.textContent = '';
    render();
    panel.classList.add('abierto');
    overlay.classList.add('visible');
    panel.setAttribute('aria-hidden', 'false');
    document.getElementById('cerrar-carrito').focus();
  }
  function cerrar() {
    if (!panel.classList.contains('abierto')) return;
    panel.classList.remove('abierto');
    overlay.classList.remove('visible');
    panel.setAttribute('aria-hidden', 'true');
    btnAbrir.focus();
  }

  btnAbrir.addEventListener('click', abrir);
  overlay.addEventListener('click', cerrar);
  document.getElementById('cerrar-carrito').addEventListener('click', cerrar);
  btnVaciar.addEventListener('click', () => Carrito.vaciar());
  btnFinalizar.addEventListener('click', () => { msg.textContent = 'La compra en línea estará disponible pronto.'; });
  document.addEventListener('carrito:cambio', () => { if (panel.classList.contains('abierto')) render(); });

  lista.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.mas) Carrito.cambiar(Number(b.dataset.mas), 1);
    else if (b.dataset.menos) Carrito.cambiar(Number(b.dataset.menos), -1);
    else if (b.dataset.quitar) Carrito.quitar(Number(b.dataset.quitar));
  });

  render();
  return { abrir, cerrar };
})();