const contenedorFactura = document.getElementById('contenedorFactura');
const mensajeFactura = document.getElementById('mensajeFactura');
const btnImprimir = document.getElementById('btnImprimir');

const parametros = new URLSearchParams(window.location.search);
const codigoFactura = parametros.get('codigo');

// Imprimir factura
btnImprimir.addEventListener('click', () => {
    window.print();
});

// Escapar contenido HTML
function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caracter]);
}

// Formatear dinero
function formatoDinero(valor) {
    return Number(valor || 0).toLocaleString('es-SV', {
        style: 'currency',
        currency: 'USD'
    });
}

// Formatear fecha
function formatoFecha(fecha) {
    return new Date(fecha).toLocaleDateString('es-SV', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Consultar factura
async function cargarFactura() {

    try {

        if (
            !codigoFactura ||
            !/^\d+$/.test(codigoFactura) ||
            Number(codigoFactura) <= 0
        ) {
            throw new Error('El código de factura no es válido.');
        }

        const respuesta = await Api.get(
            `/ventas/factura/${encodeURIComponent(codigoFactura)}`
        );

        if (!respuesta.factura || respuesta.factura.length === 0) {
            throw new Error('No se encontraron detalles de esta factura.');
        }

        mostrarFactura(respuesta.factura);

    } catch (error) {

        btnImprimir.disabled = true;

        contenedorFactura.innerHTML = `
            <div class="factura-error">
                <h2>No se pudo cargar la factura</h2>
                <p>${escaparHTML(error.message)}</p>
            </div>
        `;

    }
}

// Mostrar factura
function mostrarFactura(factura) {

    const datos = factura[0];

    const productosHTML = factura.map(producto => `
        <tr>
            <td>${escaparHTML(producto.Producto)}</td>
            <td>${escaparHTML(producto.Categoria)}</td>
            <td>${Number(producto.Cantidad)}</td>
            <td>${formatoDinero(producto.Precio_Unitario)}</td>
            <td>${formatoDinero(producto.Subtotal)}</td>
        </tr>
    `).join('');

    const estado = escaparHTML(datos.Estado_Pago);

    contenedorFactura.innerHTML = `
        <div class="factura-superior">

            <div>
                <h1>MueblExpress</h1>
                <p>Tu hogar, nuestro compromiso.</p>
            </div>

            <div>
                <h2>FACTURA</h2>
                <p class="factura-codigo">
                    Código: ${escaparHTML(datos.Factura_Codigo)}
                </p>
            </div>

        </div>

        <section class="factura-seccion">

            <h2>Información del comprador</h2>

            <div class="factura-datos">

                <div class="factura-dato">
                    <strong>Nombre completo</strong>
                    ${escaparHTML(datos.Comprador)}
                    ${escaparHTML(datos.Apellido)}
                </div>

                <div class="factura-dato">
                    <strong>Correo electrónico</strong>
                    ${escaparHTML(datos.Email)}
                </div>

                <div class="factura-dato">
                    <strong>Fecha de compra</strong>
                    ${formatoFecha(datos.Fecha_Compra)}
                </div>

                <div class="factura-dato">
                    <strong>Estado del pago</strong>
                    <span class="factura-estado">${estado}</span>
                </div>

                <div class="factura-dato">
                    <strong>Método de pago</strong>
                    ${escaparHTML(datos.Metodo_Pago)}
                </div>

            </div>

        </section>

        <section class="factura-seccion">

            <h2>Detalle de productos</h2>

            <table class="factura-tabla">

                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Categoría</th>
                        <th>Cantidad</th>
                        <th>Precio</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>

                <tbody>
                    ${productosHTML}
                </tbody>

            </table>

            <div class="factura-total">

                <div>
                    <p>Total de la compra</p>
                    <strong>${formatoDinero(datos.Monto_Total)}</strong>
                </div>

            </div>

        </section>
    `;

    mensajeFactura.textContent = 'Factura cargada correctamente.';
}

// Inicializar
cargarFactura();

//-d MueblExpress \
