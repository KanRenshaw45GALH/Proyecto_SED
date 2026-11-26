
document.addEventListener('DOMContentLoaded', async () => {

    const contenido = document.getElementById('compras-contenido');
    const mensaje = document.getElementById('compras-mensaje');

    const totalCompras = document.getElementById('total-compras');
    const comprasConfirmadas = document.getElementById('compras-confirmadas');
    const totalInvertido = document.getElementById('total-invertido');
    const contador = document.getElementById('compras-contador');

    try {

        mensaje.textContent = '';
        contenido.innerHTML = '<div class="compras-cargando">Cargando tus compras...</div>';

        const respuesta = await Api.get('/ventas/mis-compras');

        const compras = respuesta.compras || [];

        // Actualizar resumen
        totalCompras.textContent = compras.length;

        const confirmadas = compras.filter(
            compra => compra.Estado_Pago === 'Confirmado'
        );

        comprasConfirmadas.textContent = confirmadas.length;

        const total = confirmadas.reduce(
            (acumulado, compra) => acumulado + Number(compra.Monto_Total || 0),
            0
        );

        totalInvertido.textContent = total.toLocaleString('es-SV', {
            style: 'currency',
            currency: 'USD'
        });

        contador.textContent = `${compras.length} registros`;

        // Mostrar mensaje si no existen compras
        if (compras.length === 0) {

            contenido.innerHTML = `
                <div class="compras-vacio">
                    <div class="icono">🛍️</div>
                    <h3>Aún no tienes compras</h3>
                    <p>Cuando realices tu primera compra, aparecerá aquí tu historial.</p>
                    <a href="index.html">Explorar productos</a>
                </div>
            `;

            return;
        }

        // Construir historial
        contenido.innerHTML = compras.map(compra => {

            const fecha = new Date(compra.Fecha_Compra);

            const fechaFormateada = fecha.toLocaleDateString('es-SV', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            });

            const estado = compra.Estado_Pago || 'Pendiente';

            let claseEstado = 'estado-pendiente';

            if (estado === 'Confirmado') {
                claseEstado = 'estado-confirmado';
            } else if (estado === 'Cancelado') {
                claseEstado = 'estado-cancelado';
            }

            const monto = Number(compra.Monto_Total || 0).toLocaleString('es-SV', {
                style: 'currency',
                currency: 'USD'
            });

            return `
                <article class="compra-item">

                    <div class="compra-dato">
                        <span>Factura</span>
                        <strong>#${compra.Factura_Codigo}</strong>
                    </div>

                    <div class="compra-dato">
                        <span>Fecha de compra</span>
                        <strong>${fechaFormateada}</strong>
                    </div>

                    <div class="compra-dato">
                        <span>Total</span>
                        <strong>${monto}</strong>
                        <span class="compra-estado ${claseEstado}">
                            ${estado}
                        </span>
                    </div>

                    <a
                        href="imprimir-factura.html?codigo=${encodeURIComponent(compra.Factura_Codigo)}"
                        class="compra-factura"
                    >
                        Ver factura
                    </a>

                </article>
            `;

        }).join('');

    } catch (error) {

        console.error('Error al cargar las compras:', error);

        contenido.innerHTML = `
            <div class="compras-vacio">
                <h3>No se pudieron cargar tus compras</h3>
                <p>Comprueba que hayas iniciado sesión.</p>
                <a href="login.html">Iniciar sesión</a>
            </div>
        `;

        mensaje.textContent = error.message;

        if (error.message.toLowerCase().includes('sesión')) {
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1800);
        }

    }

});

//ping -c 4 192.168.56.1
