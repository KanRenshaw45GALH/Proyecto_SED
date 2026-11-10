USE MueblExpress;

EXEC sp_RegistrarUsuario
    @Nombre = 'Pedro',
    @Apellido = 'Lopez',
    @Fecha_nacimiento = '2000-05-15',
    @Telefono = '70000000',
    @Email = 'pedro@prueba.com',
    @Password = 'HASH_DE_PRUEBA_004';
SELECT * FROM Usuarios;


EXEC sp_RegistrarProducto
    @Categoria = 'Comedor',
    @Nombre = 'Mesa de vidrio',
    @Descripcion = 'Mesa moderna de vidrio para comedor',
    @Precio = 220.00,
    @Stock = 8;
EXEC sp_ListarProductos;
SELECT ID_Producto, Nombre, Stock
FROM Productos
WHERE Nombre = 'Mesa de vidrio';


EXEC sp_ActualizarStock
    @ID_Producto = 13,
    @NuevoStock = 15;


-- Todos los productos activos
EXEC sp_ListarProductos;
-- Productos de Comedor
EXEC sp_ListarProductos
    @Categoria = 'Comedor';
-- Productos de Dormitorio
EXEC sp_ListarProductos
    @Categoria = 'Dormitorio';


EXEC sp_ConsultarFactura
    @Factura_Codigo = 1;
SELECT
    ID_Venta,
    Factura_Codigo,
    Estado_Pago,
    Metodo_Pago
FROM Ventas
WHERE Estado_Pago = 'Pendiente';    


-- Crear una venta pendiente
INSERT INTO Ventas
    (ID_Usuario, Monto_Total, Estado_Pago, Metodo_Pago)
VALUES
    (1, 0, 'Pendiente', NULL);
DECLARE @ID_VentaNueva INT = SCOPE_IDENTITY();

-- Agregar productos a la venta
INSERT INTO Detalle_Venta
    (ID_Venta, ID_Producto, Cantidad, Precio_Unitario)
VALUES
    (@ID_VentaNueva, 2, 2, 35.00),
    (@ID_VentaNueva, 3, 1, 45.00);
SELECT
    @ID_VentaNueva AS ID_Venta_Creada;

EXEC sp_ConfirmarPago
    @ID_Venta = 2,
    @Metodo_Pago = 'Tarjeta';

SELECT * FROM Ventas;
SELECT * FROM Detalle_Venta;
SELECT * FROM Productos;


SELECT *
FROM Productos
WHERE Nombre = 'Mesa de Electrica redonda DELUXE';




USE MueblExpress;
GO

UPDATE Usuarios
SET Password = '$2b$12$kYUQNQ9SSuu8rqHpmcUSYu.cpPfTMszuIytp.SVS3cqQh1cw/5LBy'
WHERE ID_Usuario = 2
  AND Email = 'maria@gmail.com'
  AND Rol = 'Vendedor';
GO

USE MueblExpress;
GO

SELECT
    ID_Usuario,
    Nombre,
    Apellido,
    Email,
    Rol,
    Estado
FROM Usuarios
WHERE Rol = 'Vendedor';