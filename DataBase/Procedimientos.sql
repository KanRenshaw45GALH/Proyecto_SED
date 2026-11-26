/**PROCEDIMIENTOS**/
USE MueblExpress;
GO

/**Procedimiento para Registrar Productos**/
CREATE OR ALTER PROCEDURE sp_RegistrarProducto
    @Categoria VARCHAR(15),
    @Nombre VARCHAR(70),
    @Descripcion VARCHAR(200),
    @Precio DECIMAL(8,2),
    @Stock INT,
    @Imagen VARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO Productos(
        Categoria,
        Nombre,
        Descripcion,
        Precio,
        Stock,
        Imagen
    )
    VALUES(
        @Categoria,
        @Nombre,
        @Descripcion,
        @Precio,
        @Stock,
        @Imagen
    );

    SELECT SCOPE_IDENTITY() AS ID_Producto;
END;
GO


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
GO


/**Procedimiento para Consultar Producto**/
CREATE OR ALTER PROCEDURE sp_ConsultarProducto
    @ID_Producto INT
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
        Estado,
        Imagen
    FROM Productos
    WHERE ID_Producto = @ID_Producto
      AND Estado = 1;
END;
GO


/**Procedimiento para Editar Producto**/
CREATE OR ALTER PROCEDURE sp_EditarProducto
    @ID_Producto INT,
    @Categoria VARCHAR(15),
    @Nombre VARCHAR(70),
    @Descripcion VARCHAR(200),
    @Precio DECIMAL(8,2),
    @Imagen VARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (
        SELECT 1
        FROM Productos
        WHERE ID_Producto = @ID_Producto
          AND Estado = 1
    )
    BEGIN
        THROW 50001, 'El producto no existe o está desactivado.', 1;
    END;

    UPDATE Productos
    SET
        Categoria = @Categoria,
        Nombre = @Nombre,
        Descripcion = @Descripcion,
        Precio = @Precio,
        Imagen = @Imagen
    WHERE ID_Producto = @ID_Producto
      AND Estado = 1;

    SELECT
        ID_Producto,
        Categoria,
        Nombre,
        Descripcion,
        Precio,
        Stock,
        Estado,
        Imagen
    FROM Productos
    WHERE ID_Producto = @ID_Producto;
END;
GO


/**Procedimiento para Desactivar Producto**/
CREATE OR ALTER PROCEDURE sp_DesactivarProducto
    @ID_Producto INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (
        SELECT 1
        FROM Productos
        WHERE ID_Producto = @ID_Producto
          AND Estado = 1
    )
    BEGIN
        THROW 50002, 'El producto no existe o ya está desactivado.', 1;
    END;

    UPDATE Productos
    SET Estado = 0
    WHERE ID_Producto = @ID_Producto;

    SELECT
        ID_Producto,
        Nombre,
        Estado
    FROM Productos
    WHERE ID_Producto = @ID_Producto;
END;
GO


/**Procedimiento para Consultar Facturas**/
ALTER PROCEDURE sp_ConsultarFactura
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
        U.Email AS Email,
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
GO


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
        Estado,
        Imagen
    FROM Productos
    WHERE Estado = 1
      AND (
          @Categoria IS NULL
          OR Categoria = @Categoria
      )
    ORDER BY Categoria, Nombre;
END;
GO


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
GO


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
GO


/**Procedimiento para el Login de usuarios**/
CREATE OR ALTER PROCEDURE sp_LoginUsuario
    @Email VARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        ID_Usuario,
        Nombre,
        Apellido,
        Email,
        Rol,
        Password AS PasswordHash
    FROM Usuarios
    WHERE Email = @Email
      AND Estado = 1;
END;
GO


 /**Procedimiento para listar usuarios**/
CREATE OR ALTER PROCEDURE sp_ListarUsuarios
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        ID_Usuario,
        Nombre,
        Apellido,
        Email,
        Telefono,
        Rol,
        Estado
    FROM Usuarios;
END;
GO


/**Procedimiento para Desactivar Usuario**/
CREATE OR ALTER PROCEDURE sp_EliminarUsuario
    @ID_Usuario INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS(
        SELECT 1
        FROM Usuarios
        WHERE ID_Usuario = @ID_Usuario
        AND Estado = 1
    )
    BEGIN
        THROW 50013, 'El usuario no existe o ya esta desactivado.', 1;
    END;

    UPDATE Usuarios
    SET Estado = 0
    WHERE ID_Usuario = @ID_Usuario;

    SELECT
        ID_Usuario,
        Nombre,
        Apellido,
        Estado
    FROM Usuarios
    WHERE ID_Usuario = @ID_Usuario;
END;
GO

/**Procedimiento para crear venta**/
CREATE OR ALTER PROCEDURE sp_CrearVenta
    @ID_Usuario INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS(
        SELECT 1
        FROM Usuarios
        WHERE ID_Usuario = @ID_Usuario
        AND Estado = 1
    )
    BEGIN
        THROW 50010, 'El usuario no existe o esta inactivo.', 1;
    END;
    
    INSERT INTO Ventas (ID_Usuario, Monto_Total, Estado_Pago, Metodo_Pago)
    VALUES (@ID_Usuario, 0, 'Pendiente', NULL);

    SELECT SCOPE_IDENTITY() AS Id_Venta, Factura_Codigo FROM Ventas WHERE Id_Venta = SCOPE_IDENTITY();
END;
GO


/**Procedimiento para agregar detalle de venta**/
CREATE OR ALTER PROCEDURE sp_AgregarDetalleVenta
    @ID_Venta INT,
    @ID_Producto INT,
    @Cantidad INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;
        DECLARE @Precio DECIMAL(8,2);

        -- Validar cantidad.
        IF @Cantidad IS NULL OR @Cantidad <= 0
        BEGIN
            THROW 50011, 'La cantidad debe ser mayor que cero.', 1;
        END;

        -- Verificar que la venta exista y esté pendiente.
        IF NOT EXISTS(
            SELECT 1
            FROM Ventas WITH (UPDLOCK, HOLDLOCK)
            WHERE ID_Venta = @ID_Venta
            AND Estado_Pago = 'Pendiente'
        )
        BEGIN
            THROW 50012, 'La venta no existe o ya fue procesada.', 1;
        END;

        -- Obtener el precio de un producto activo.
        SELECT @Precio = Precio
        FROM Productos WITH (UPDLOCK, HOLDLOCK)
        WHERE ID_Producto = @ID_Producto
        AND Estado = 1;

        IF @Precio IS NULL
        BEGIN
            THROW 50009, 'El producto no existe o esta inactivo.', 1;
        END;

        -- Registrar el detalle.
        INSERT INTO Detalle_Venta(
            ID_Venta,
            ID_Producto,
            Cantidad,
            Precio_Unitario
        )
        VALUES(
            @ID_Venta,
            @ID_Producto,
            @Cantidad,
            @Precio
        );

        -- Actualizar el monto de la venta.
        UPDATE Ventas
        SET Monto_Total = (
            SELECT SUM(Subtotal)
            FROM Detalle_Venta
            WHERE ID_Venta = @ID_Venta
        )
        WHERE ID_Venta = @ID_Venta;
        COMMIT TRANSACTION;

        SELECT
            ID_Venta,
            Monto_Total
        FROM Ventas
        WHERE ID_Venta = @ID_Venta;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH
END;
GO


/**Procedimiento para Listar Todas las Ventas**/
CREATE OR ALTER PROCEDURE sp_ListarVentas
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        V.ID_Venta,
        V.Factura_Codigo,
        V.ID_Usuario,
        U.Nombre AS Comprador_Nombre,
        U.Apellido AS Comprador_Apellido,
        U.Email AS Comprador_Email,
        V.Fecha_Compra,
        V.Monto_Total,
        V.Estado_Pago,
        V.Metodo_Pago
    FROM Ventas V
    INNER JOIN Usuarios U
        ON V.ID_Usuario = U.ID_Usuario
    ORDER BY V.Fecha_Compra DESC;
END;
GO

/**Procedimiento para Listar compras del Usuario**/
CREATE OR ALTER PROCEDURE sp_ListarComprasUsuario
    @ID_Usuario INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        V.ID_Venta,
        V.Factura_Codigo,
        V.Fecha_Compra,
        V.Monto_Total,
        V.Estado_Pago,
        V.Metodo_Pago
    FROM Ventas V
    WHERE V.ID_Usuario = @ID_Usuario
    ORDER BY V.Fecha_Compra DESC;
END;
GO


CREATE OR ALTER PROCEDURE sp_ConsultarFacturaUsuario
    @Factura_Codigo INT,
    @ID_Usuario INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        V.Factura_Codigo,
        V.Fecha_Compra,
        U.Nombre AS Comprador,
        U.Apellido,
        U.Email,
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
    WHERE V.Factura_Codigo = @Factura_Codigo
      AND V.ID_Usuario = @ID_Usuario;
END;
GO



/** Procedimiento para actualizar el rol de un usuario **/
CREATE OR ALTER PROCEDURE sp_ActualizarRolUsuario
    @ID_Usuario INT,
    @NuevoRol VARCHAR(15)
AS
BEGIN
    SET NOCOUNT ON;
    IF @NuevoRol NOT IN (
        'Comprador',
        'Vendedor',
        'Administrador'
    )
    BEGIN
        THROW 50014, 'El rol seleccionado no es válido.', 1;
    END;

    -- Verificar que el usuario exista y esté activo.
    IF NOT EXISTS (
        SELECT 1
        FROM Usuarios
        WHERE ID_Usuario = @ID_Usuario
          AND Estado = 1
    )
    BEGIN
        THROW 50015, 'El usuario no existe o está desactivado.', 1;
    END;

    -- Actualizar el rol.
    UPDATE Usuarios
    SET Rol = @NuevoRol
    WHERE ID_Usuario = @ID_Usuario
      AND Estado = 1;

    SELECT
        ID_Usuario,
        Nombre,
        Apellido,
        Email,
        Rol,
        Estado
    FROM Usuarios
    WHERE ID_Usuario = @ID_Usuario;
END;
GO



/**Verificando los Procedimientos**/
SELECT
    name AS Procedimiento,
    create_date AS Fecha_Creacion,
    modify_date AS Ultima_Modificacion
FROM sys.procedures
ORDER BY name;

