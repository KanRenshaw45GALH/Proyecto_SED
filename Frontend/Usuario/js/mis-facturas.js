
// Elementos del historial
const listaFacturas = document.getElementById('listaFacturas');
const cantidadFacturas = document.getElementById('cantidadFacturas');
const mensajeFacturas = document.getElementById('mensajeFacturas');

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

// Mostrar las facturas
function mostrarFacturas(facturas) {

    cantidadFacturas.textContent =
        `${facturas.length} ${facturas.length === 1 ? 'registro' : 'registros'}`;

    if (facturas.length === 0) {
        listaFacturas.innerHTML = `
            <div class="facturas-vacias">
                <h3>Aún no tienes facturas</h3>
                <p>Cuando realices una compra, podrás consultar aquí tus facturas.</p>
                <a href="Productos.html">Explorar productos</a>
            </div>
        `;
        return;
    }

    listaFacturas.innerHTML = facturas.map(factura => {

        const codigo = Number(factura.Factura_Codigo);
        const estado = String(factura.Estado_Pago || '');

        return `
            <article class="factura-registro">

                <div class="factura-registro-codigo">
                    <span>Factura</span>
                    <strong>#${escaparHTML(codigo)}</strong>
                </div>

                <div class="factura-registro-fecha">
                    <span>Fecha de compra</span>
                    <strong>${escaparHTML(formatoFecha(factura.Fecha_Compra))}</strong>
                </div>

                <div class="factura-registro-total">
                    <span>Total</span>
                    <strong>${formatoDinero(factura.Monto_Total)}</strong>

                    <span class="factura-registro-estado">
                        ${escaparHTML(estado)}
                    </span>
                </div>

                <div class="factura-registro-accion">
                    <a
                        href="imprimir-factura.html?codigo=${encodeURIComponent(codigo)}"
                        class="btn-ver-factura"
                    >
                        Imprimir factura
                    </a>
                </div>

            </article>
        `;

    }).join('');
}

// Consultar las facturas del comprador
async function cargarFacturas() {

    try {

        const respuesta = await Api.get('/ventas/mis-compras');

        mostrarFacturas(respuesta.compras || []);

        mensajeFacturas.textContent = '';

    } catch (error) {

        cantidadFacturas.textContent = '';

        listaFacturas.innerHTML = `
            <div class="facturas-error">
                <h3>No se pudieron cargar tus facturas</h3>
                <p>${escaparHTML(error.message)}</p>
            </div>
        `;

        mensajeFacturas.textContent = '';

    }
}

// Inicializar historial
cargarFacturas();

//sqlcmd -S 192.168.56.1,1433 \
