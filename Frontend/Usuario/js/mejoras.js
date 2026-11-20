// Detalles de uso: aviso al agregar, Escape para cerrar y carrito sincronizado entre pestañas.
(function () {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  let temporizador;

  function mostrar(texto, accion) {
    toast.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = texto;
    toast.appendChild(span);
    if (accion) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = accion.texto;
      b.addEventListener('click', () => { toast.classList.remove('visible'); accion.fn(); });
      toast.appendChild(b);
    }
    toast.classList.add('visible');
    clearTimeout(temporizador);
    temporizador = setTimeout(() => toast.classList.remove('visible'), 3500);
  }

  document.addEventListener('carrito:agregado', (e) =>
    mostrar(e.detail.nombre + ' agregado al carrito', { texto: 'Ver carrito', fn: () => CarritoPanel.abrir() }));
  document.addEventListener('carrito:limite', () => mostrar('No hay más existencias de este producto.'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') CarritoPanel.cerrar(); });
  window.addEventListener('storage', (e) => { if (e.key === CLAVE_CARRITO) Carrito.recargar(); });
})();

//SELECT TOP 10 * FROM dbo.Usuarios;