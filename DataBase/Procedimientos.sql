/**PROCEDIMIENTOS**/
/**Procedimiento para Registrar Productos**/
CREATE OR ALTER PROCEDURE sp_RegistrarProducto
    @Categoria VARCHAR(15),
    @Nombre VARCHAR(70),
    @Descripcion VARCHAR(200),
    @Precio DECIMAL(8,2),
    @Stock INT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO Productos(
        Categoria,
        Nombre,
        Descripcion,
        Precio,
        Stock
    )
    VALUES(
        @Categoria,
        @Nombre,
        @Descripcion,
        @Precio,
        @Stock
    );
    SELECT SCOPE_IDENTITY() AS ID_Producto;
END;


/**Procedimiento para Actualizar Stock**/
CREATE OR ALTER PROCEDURE sp_ActualizarStock
    @ID_Producto INT,
    @NuevoStock INT
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS(
        SELECT 1
        FROM Productos
        WHERE ID_Producto = @ID_Producto
    )
    BEGIN
        THROW 50002, 'El producto no existe.', 1;
    END;

    IF @NuevoStock < 0
    BEGIN
        THROW 50003, 'El stock no puede ser negativo.', 1;
    END;

    UPDATE Productos
    SET Stock = @NuevoStock
    WHERE ID_Producto = @ID_Producto;

    SELECT
        ID_Producto,
        Nombre,
        Stock
    FROM Productos
    WHERE ID_Producto = @ID_Producto;
END;


/**Procedimiento para Consultar Facturas**/
CREATE OR ALTER PROCEDURE sp_ConsultarFactura
    @Factura_Codigo INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS(
        SELECT 1
        FROM Ventas
        WHERE Factura_Codigo = @Factura_Codigo
    )
    BEGIN
        THROW 50004, 'La factura no existe.', 1;
    END;

    SELECT
        V.Factura_Codigo,
        V.Fecha_Compra,
        U.Nombre AS Comprador,
        U.Apellido,
        P.Nombre AS Producto,
        P.Categoria,
        D.Cantidad,
        D.Precio_Unitario,
        D.Subtotal,
        V.Monto_Total,
        V.Metodo_Pago,
        V.Estado_Pago
    FROM Ventas V
    INNER JOIN Usuarios U
        ON V.ID_Usuario = U.ID_Usuario
    INNER JOIN Detalle_Venta D
        ON V.ID_Venta = D.ID_Venta
    INNER JOIN Productos P
        ON D.ID_Producto = P.ID_Producto
    WHERE V.Factura_Codigo = @Factura_Codigo;
END;


/**Procedimiento para Listar Productos**/
CREATE OR ALTER PROCEDURE sp_ListarProductos
    @Categoria VARCHAR(15) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        ID_Producto,
        Categoria,
        Nombre,
        Descripcion,
        Precio,
        Stock,
        Estado
    FROM Productos
    WHERE Estado = 1
    AND (
        @Categoria IS NULL
        OR Categoria = @Categoria
    )
    ORDER BY Categoria, Nombre;
END;


/**Procedimiento para Confirmar Pagos**/
CREATE OR ALTER PROCEDURE sp_ConfirmarPago
    @ID_Venta INT,
    @Metodo_Pago VARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        -- Verifica que la venta exista y esté pendiente.
        IF NOT EXISTS(
            SELECT 1
            FROM Ventas WITH (UPDLOCK, HOLDLOCK)
            WHERE ID_Venta = @ID_Venta
            AND Estado_Pago = 'Pendiente'
        )
        BEGIN
            THROW 50005, 'La venta no existe o ya fue procesada.', 1;
        END;

        -- Verifica que la venta tenga productos.
        IF NOT EXISTS(
            SELECT 1
            FROM Detalle_Venta
            WHERE ID_Venta = @ID_Venta
        )
        BEGIN
            THROW 50006, 'La venta no contiene productos.', 1;
        END;

        -- Valida el método de pago.
        IF @Metodo_Pago IS NULL
           OR @Metodo_Pago NOT IN ('Tarjeta', 'Bitcoin')
        BEGIN
            THROW 50007, 'Metodo de pago no valido.', 1;
        END;

        -- Verifica que todos los productos estén activos
        -- y que exista inventario suficiente.
        IF EXISTS(
            SELECT 1
            FROM Productos P WITH (UPDLOCK, HOLDLOCK)
            INNER JOIN (
                SELECT
                    ID_Producto,
                    SUM(Cantidad) AS Total
                FROM Detalle_Venta
                WHERE ID_Venta = @ID_Venta
                GROUP BY ID_Producto
            ) D
                ON P.ID_Producto = D.ID_Producto
            WHERE P.Stock < D.Total
               OR P.Estado = 0
        )
        BEGIN
            THROW 50008, 'Inventario insuficiente o producto inactivo.', 1;
        END;

        -- Descuenta el inventario.
        UPDATE P
        SET P.Stock = P.Stock - D.Total
        FROM Productos P
        INNER JOIN (
            SELECT
                ID_Producto,
                SUM(Cantidad) AS Total
            FROM Detalle_Venta
            WHERE ID_Venta = @ID_Venta
            GROUP BY ID_Producto
        ) D
            ON P.ID_Producto = D.ID_Producto;

        -- Actualiza el total y confirma el pago.
        UPDATE Ventas
        SET
            Monto_Total = (
                SELECT SUM(Subtotal)
                FROM Detalle_Venta
                WHERE ID_Venta = @ID_Venta
            ),
            Estado_Pago = 'Confirmado',
            Metodo_Pago = @Metodo_Pago
        WHERE ID_Venta = @ID_Venta;
        COMMIT TRANSACTION;
        SELECT
            ID_Venta,
            Factura_Codigo,
            Monto_Total,
            Estado_Pago,
            Metodo_Pago
        FROM Ventas
        WHERE ID_Venta = @ID_Venta;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;


/**Procedimiento para Registrar Usuarios**/
CREATE OR ALTER PROCEDURE sp_RegistrarUsuario
    @Nombre VARCHAR(50),
    @Apellido VARCHAR(50),
    @Fecha_nacimiento DATE,
    @Telefono VARCHAR(12),
    @Email VARCHAR(100),
    @Password VARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM Usuarios
        WHERE Email = @Email
    )
    BEGIN
        THROW 50001, 'El correo electronico ya existe.', 1;
    END;

    INSERT INTO Usuarios(
        Nombre,
        Apellido,
        Fecha_nacimiento,
        Telefono,
        Email,
        Password,
        Rol
    )
    VALUES(
        @Nombre,
        @Apellido,
        @Fecha_nacimiento,
        @Telefono,
        @Email,
        @Password,
        'Comprador'
    );
    SELECT SCOPE_IDENTITY() AS ID_Usuario;
END;

/**Procedimiento para el Login de usuarios**/
CREATE OR ALTER PROCEDURE sp_LoginUsuario
 @Email VARCHAR(100),
 @Password VARCHAR(255)
 AS 
 BEGIN
    SET NOCOUNT ON;
    SELECT ID_Usuario, Nombre, Apellido, Email, Rol
 FROM Usuarios
 WHERE Email = @Email and Password = @Password;
 END;

 /**Procedimiento para listar usuarios**/
 CREATE OR ALTER PROCEDURE sp_ListarUsuarios
 AS
 BEGIN
    SET NOCOUNT ON;
    SELECT ID_Usuario, Nombre, Apellido, Email, Telefono, Rol FROM Usuarios
END;

/**Procedimiento para eliminar usuario**/
CREATE OR ALTER PROCEDURE sp_EliminarUsuario
    @ID_Usuario INT
AS 
BEGIN
    SET NOCOUNT ON;
    DELETE FROM Usuarios WHERE ID_Usuario = @ID_Usuario;
END;

/**Procedimiento para crear venta**/
CREATE OR ALTER PROCEDURE sp_CrearVenta
    @ID_Usuario INT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Factura_Codigo INT = FLOOR(RAND() * (999999 - 100000 + 1)) + 100000;
    
    INSERT INTO Ventas (Factura_Codigo, Fecha_Compra, ID_Usuario, Monto_Total, Metodo_Pago, Estado_Pago)
    VALUES (@Factura_Codigo, GETDATE(), @ID_Usuario, 0.00, 'Tarjeta', 'Pendiente');

    SELECT SCOPE_IDENTITY() AS ID_Venta, @Factura_Codigo AS Factura_Codigo;
END;

/**Procedimiento para agregar detalle de venta**/
CREATE OR ALTER PROCEDURE sp_AgregarDetalleVenta
    @ID_Venta INT,
    @ID_Producto INT,
    @Cantidad INT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Precio DECIMAL(8,2);
    SELECT @Precio = Precio FROM Productos WHERE ID_Producto = @ID_Producto;

    IF @Precio IS NULL
    BEGIN
        THROW 50009, 'El producto especificado no existe.', 1;
    END;

    INSERT INTO Detalle_Venta (ID_Venta, ID_Producto, Cantidad, Precio_Unitario, Subtotal)
    VALUES (@ID_Venta, @ID_Producto, @Cantidad, @Precio, (@Precio * @Cantidad));

    UPDATE Ventas
    SET Monto_Total = (SELECT SUM(Subtotal) FROM Detalle_Venta WHERE ID_Venta = @ID_Venta)
    WHERE ID_Venta = @ID_Venta;
END;

/**Verificando los Procedimientos**/
SELECT
    name AS Procedimiento,
    create_date AS Fecha_Creacion,
    modify_date AS Ultima_Modificacion
FROM sys.procedures
ORDER BY name;

/**Ejemplos de Ejecuciones**/|
EXEC sp_RegistrarProducto
    @Categoria = 'Sala',
    @Nombre = 'Sillon moderno',
    @Descripcion = 'Sillon de prueba',
    @Precio = 175.00,
    @Stock = 10;

EXEC sp_ListarProductos;

EXEC sp_ListarProductos 
	@Categoria = 'Sala';

EXEC sp_ActualizarStock
    @ID_Producto = 1,
    @NuevoStock = 20;

EXEC sp_ConsultarFactura
    @Factura_Codigo = 1;

EXEC sp_RegistrarUsuario
    @Nombre = 'Pedro',
    @Apellido = 'Lopez',
    @Fecha_nacimiento = '2000-05-15',
    @Telefono = '70000000',
    @Email = 'pedro@prueba.com',
    @Password = 'HASH_DE_PRUEBA';

EXEC sp_ConfirmarPago
    @ID_Venta = 1,
    @Metodo_Pago = 'Tarjeta';