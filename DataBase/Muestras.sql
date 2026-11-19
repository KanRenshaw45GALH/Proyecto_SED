USE MueblExpress;

INSERT INTO Productos
(
    ID_Producto,
    Categoria,
    Nombre,
    Descripcion,
    Precio,
    Stock,
    Estado,
    Imagen
)
VALUES
(1, 'Comedor', 'Mesa de madera actualizada', 'Mesa de madera para comedor', 185.00, 20, 0, NULL),
(2, 'Comedor', 'Sillas de comedor', 'Silla de madera con respaldo', 35.00, 23, 1, NULL),
(3, 'Comedor', 'Vajilla completa', 'Juego de vajilla para seis personas', 45.00, 14, 1, NULL),
(4, 'Sala', 'Sillon reclinable', 'Sillon individual para sala', 150.00, 8, 1, NULL),
(5, 'Sala', 'Mueble para TV', 'Mueble de madera para television', 120.00, 12, 1, NULL),
(6, 'Sala', 'Centro de mesa', 'Decoracion para mesa de sala', 25.00, 20, 1, NULL),
(7, 'Dormitorio', 'Cama matrimonial', 'Cama de madera matrimonial', 250.00, 5, 1, NULL),
(8, 'Dormitorio', 'Mesa de noche', 'Mesa de noche con gaveta', 65.00, 10, 1, NULL),
(9, 'Dormitorio', 'Ventilador', 'Ventilador electrico de tres velocidades', 40.00, 18, 1, NULL),
(10, 'Patio', 'Hamaca', 'Hamaca de tela resistente', 30.00, 20, 1, NULL),
(11, 'Patio', 'Mesa exterior', 'Mesa para jardin y exteriores', 95.00, 7, 1, NULL),
(12, 'Patio', 'Piscina inflable', 'Piscina inflable familiar', 85.00, 9, 1, NULL),
(13, 'Sala', 'Sillon moderno', 'Sillon de prueba', 152.00, 10, 1, NULL),
(14, 'Sala', 'Sillon de prueba', 'Sillon moderno para sala', 185.50, 12, 1, NULL),
(15, 'Comedor', 'Mesa de Electrica redonda DELUXE', 'Una mesa de la empresa GaMaTECH, con bocinas y un...', 400.00, 1, 1, NULL),
(16, 'Patio', 'Piscina verde inflable', 'Una piscina mediana con color verde', 34.00, 3, 0, NULL),
(17, 'Patio', 'Piscina Verde', 'Piscina verde', 34.00, 2, 1, NULL);
GO

SELECT * FROM Productos;




USE MueblExpress;
GO

INSERT INTO Usuarios
(
    Nombre,
    Apellido,
    Fecha_nacimiento,
    Telefono,
    Email,
    Password,
    Rol
)
VALUES
(
    'Carlos',
    'Lopez',
    '2007-05-15',
    '76543210',
    'carlos@gmail.com',
    'HASH_DE_PRUEBA_001',
    'Comprador'
),
(
    'Maria',
    'Garcia',
    '1998-08-20',
    '76543211',
    'maria@gmail.com',
    'REEMPLAZAR_POR_HASH_BCRYPT_DE_MARIA',
    'Vendedor'
),
(
    'Roberto',
    'Martinez',
    '1985-03-10',
    '76543212',
    'roberto@gmail.com',
    'REEMPLAZAR_POR_HASH_BCRYPT_DE_ROBERTO',
    'Administrador'
),
(
    'Pedro',
    'Lopez',
    '2000-05-15',
    '70000000',
    'pedro@prueba.com',
    'HASH_DE_PRUEBA',
    'Comprador'
);
GO

/**
node -e "const bcrypt=require('bcryptjs'); console.log('MARIA:',bcrypt.hashSync('VendedorMuebl2026*',10)); console.log('ROBERTO:',bcrypt.hashSync('AdminMueblExpress2026*',10));"
*/

SELECT
    Nombre,
    Apellido,
    Fecha_nacimiento,
    Telefono,
    Email,
    Password,
    Rol
FROM Usuarios
ORDER BY ID_Usuario;


DECLARE @ID_Usuario INT = 4;
EXEC sp_CrearVenta
    @ID_Usuario = @ID_Usuario;

EXEC sp_AgregarDetalleVenta
    @ID_Venta = 1,       
    @ID_Producto = 12,    
    @Cantidad = 2;

EXEC sp_ConfirmarPago
    @ID_Venta = 1,
    @Metodo_Pago = 'Tarjeta';

SELECT * FROM Ventas
WHERE ID_Venta = 1;
SELECT * FROM Detalle_Venta
WHERE ID_Venta = 1;
EXEC sp_ConsultarFacturaUsuario
    @Factura_Codigo = 1,
    @ID_Usuario = 4;



/**TODO LO DE ABAJO SE BORRA*/


SELECT
    V.Factura_Codigo,
    V.ID_Usuario,
    U.Nombre,
    U.Apellido,
    V.Monto_Total
FROM Ventas V
INNER JOIN Usuarios U
    ON V.ID_Usuario = U.ID_Usuario
ORDER BY V.Factura_Codigo;


SELECT
    ID_Usuario,
    Nombre,
    Apellido,
    Email,
    Rol,
    Estado
FROM Usuarios
WHERE Email = 'mario@gmail.com';



EXEC sp_helptext 'sp_CrearVenta';
EXEC sp_helptext 'sp_ConfirmarPago';
EXEC sp_help 'Ventas';
EXEC sp_help 'Detalle_Venta';




SELECT
    ID_Producto,
    Nombre,
    Precio,
    Stock,
    Estado
FROM Productos
WHERE Estado = 1
  AND Stock > 0
ORDER BY ID_Producto;

EXEC sp_CrearVenta @ID_Usuario = 8;
EXEC sp_AgregarDetalleVenta
    @ID_Venta = 7,
    @ID_Producto = 10,
    @Cantidad = 1;

SELECT
    V.ID_Venta,
    V.Factura_Codigo,
    V.ID_Usuario,
    V.Monto_Total,
    V.Estado_Pago,
    D.ID_Producto,
    D.Cantidad,
    D.Precio_Unitario,
    D.Subtotal
FROM Ventas V
INNER JOIN Detalle_Venta D
    ON V.ID_Venta = D.ID_Venta
WHERE V.ID_Venta = 7;

EXEC sp_ConfirmarPago
    @ID_Venta = 7,
    @Metodo_Pago = 'Tarjeta';


SELECT *
FROM Ventas
WHERE ID_Venta = 7;

EXEC sp_helptext 'sp_ConsultarFactura';