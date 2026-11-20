
/* ========================================
   CONFIGURACIÓN DE CHECKOUT
======================================== */

const productosCheckout = document.getElementById('checkout-productos');
const totalCheckout = document.getElementById('checkout-total');
const datosPago = document.getElementById('datos-pago');
const mensajeCheckout = document.getElementById('checkout-mensaje');
const btnConfirmar = document.getElementById('btn-confirmar-compra');

const formatoDinero = new Intl.NumberFormat('es-SV', {
    style: 'currency',
    currency: 'USD'
});

/* ========================================
   FUNCIONES AUXILIARES
======================================== */

function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caracter]);
}

/* ========================================
   MOSTRAR PRODUCTOS DEL CARRITO
======================================== */

function mostrarProductos() {

    const productos = Carrito.lista();

    if (!productos.length) {
        productosCheckout.innerHTML = `
            <p class="checkout-cargando">
                Tu carrito está vacío.
            </p>
        `;

        totalCheckout.textContent = formatoDinero.format(0);
        btnConfirmar.disabled = true;

        return;
    }

    productosCheckout.innerHTML = productos.map(producto => {

        const imagen = producto.imagen
            ? `<img src="${escaparHTML(producto.imagen)}" alt="${escaparHTML(producto.nombre)}">`
            : `<span>${escaparHTML(producto.nombre.charAt(0))}</span>`;

        return `
            <article class="checkout-producto">

                <div class="checkout-producto-info">

                    <div class="checkout-producto-imagen">
                        ${imagen}
                    </div>

                    <div>
                        <h3>${escaparHTML(producto.nombre)}</h3>
                        <p>
                            Cantidad: ${Number(producto.cantidad)}
                        </p>
                    </div>

                </div>

                <div class="checkout-producto-precio">
                    ${formatoDinero.format(
                        Number(producto.precio) * Number(producto.cantidad)
                    )}
                </div>

            </article>
        `;

    }).join('');

    totalCheckout.textContent = formatoDinero.format(Carrito.total());

    btnConfirmar.disabled = false;
}

/* ========================================
   CAMBIAR MÉTODO DE PAGO
======================================== */

function mostrarDatosPago() {

    const seleccionado = document.querySelector(
        'input[name="metodoPago"]:checked'
    );

    if (!seleccionado) return;

    const metodo = seleccionado.value;

    mensajeCheckout.textContent = '';

    if (metodo === 'Tarjeta') {

        datosPago.innerHTML = `
            <div class="datos-pago">

                <h3>Datos de tarjeta (simulación)</h3>

                <div class="campo-pago">

                    <label for="titular">
                        Titular de la tarjeta
                    </label>

                    <input
                        type="text"
                        id="titular"
                        maxlength="100"
                        placeholder="Nombre del titular"
                        autocomplete="off"
                        required
                    >

                </div>

                <div class="campo-pago">

                    <label for="ultimos4">
                        Últimos 4 dígitos de la tarjeta
                    </label>

                    <input
                        type="text"
                        id="ultimos4"
                        maxlength="4"
                        inputmode="numeric"
                        pattern="[0-9]{4}"
                        placeholder="1234"
                        autocomplete="off"
                        required
                    >

                    <small>
                        Solo guardaremos los últimos cuatro dígitos.
                        No solicitamos CVV ni el número completo.
                    </small>

                </div>

            </div>
        `;

    } else if (metodo === 'Bitcoin') {

        datosPago.innerHTML = `
            <div class="datos-pago">

                <h3>Pago con Bitcoin (simulación)</h3>

                <p>
                    Al confirmar la compra, MueblExpress registrará
                    el pago como una operación simulada.
                </p>

                <p>
                    No necesitas proporcionar tu DUI ni información
                    financiera adicional.
                </p>

            </div>
        `;

    }
}

/* ========================================
   OBTENER DATOS DEL PAGO
======================================== */

function obtenerDatosPago() {

    const seleccionado = document.querySelector(
        'input[name="metodoPago"]:checked'
    );

    if (!seleccionado) {
        throw new Error('Selecciona un método de pago.');
    }

    const metodoPago = seleccionado.value;

    const datos = {};

    if (metodoPago === 'Tarjeta') {

        const titular = document.getElementById('titular').value.trim();
        const ultimos4 = document.getElementById('ultimos4').value.trim();

        if (titular.length < 3) {
            throw new Error('Ingresa el nombre del titular de la tarjeta.');
        }

        if (!/^[0-9]{4}$/.test(ultimos4)) {
            throw new Error('Ingresa los últimos 4 dígitos de la tarjeta.');
        }

        datos.titular = titular;
        datos.ultimos4 = ultimos4;

    }

    return {
        metodoPago,
        datosPago: datos
    };
}

/* ========================================
   CONFIRMAR COMPRA
======================================== */

async function confirmarCompra() {

    try {

        mensajeCheckout.textContent = '';

        const productos = Carrito.lista();

        if (!productos.length) {
            throw new Error('Tu carrito está vacío.');
        }

        const pago = obtenerDatosPago();

        // Evitar múltiples envíos
        btnConfirmar.disabled = true;
        btnConfirmar.textContent = 'Procesando compra...';

        // Enviar productos y método de pago al backend.
        // La ruta se implementará en el siguiente paso.
        const respuesta = await Api.post('/ventas/checkout', {
            productos: productos.map(producto => ({
                id_producto: producto.id,
                cantidad: Number(producto.cantidad)
            })),
            metodoPago: pago.metodoPago,
            datosPago: pago.datosPago
        });

        // Vaciar el carrito después de una compra exitosa
        Carrito.vaciar();

        const codigo = respuesta.codigo_factura;

        productosCheckout.innerHTML = `
            <div class="checkout-exito">

                <h2>¡Compra realizada exitosamente!</h2>

                <p>
                    Tu compra ha sido registrada correctamente.
                </p>

                <p>
                    Código de factura:
                    <strong>${escaparHTML(codigo)}</strong>
                </p>

                href="imprimir-factura.html?codigo=${encodeURIComponent(codigo)}"
                    Consultar mi factura
                </a>

                <br><br>

                <a href="mis-compras.html">
                    Ir a mis compras
                </a>

            </div>
        `;
        totalCheckout.textContent = formatoDinero.format(0);
        datosPago.innerHTML = '';
        btnConfirmar.hidden = true;
        mensajeCheckout.textContent = '';
    } catch (error) {

        mensajeCheckout.textContent = error.message;
        mensajeCheckout.style.color = '#b42318';

        btnConfirmar.disabled = false;
        btnConfirmar.textContent = 'Confirmar compra';

    }

}

/* ========================================
   EVENTOS
======================================== */

// Cambiar campos cuando se selecciona otro método
document.querySelectorAll('input[name="metodoPago"]')
    .forEach(input => {
        input.addEventListener('change', mostrarDatosPago);
    });

// Confirmar compra
btnConfirmar.addEventListener('click', confirmarCompra);

// Actualizar resumen si cambia el carrito
document.addEventListener('carrito:cambio', mostrarProductos);

/* ========================================
   INICIALIZACIÓN
======================================== */

mostrarProductos();
mostrarDatosPago();

//sqlcmd -S 192.168.56.1,1433 \