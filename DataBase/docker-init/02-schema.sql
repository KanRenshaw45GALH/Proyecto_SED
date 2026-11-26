
-- ==========================================
-- 02. ESTRUCTURA DE LA BASE DE DATOS
-- MUELEXPRESS
-- ==========================================

USE MueblExpress;
GO

-- ==========================================
-- 1. TABLA USUARIOS
-- ==========================================

CREATE TABLE dbo.Usuarios (
    ID_Usuario INT PRIMARY KEY IDENTITY(1,1),
    Nombre VARCHAR(50) NOT NULL,
    Apellido VARCHAR(50) NOT NULL,
    Fecha_nacimiento DATE NOT NULL,
    Telefono VARCHAR(12),
    Email VARCHAR(100) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
    Rol VARCHAR(15) NOT NULL DEFAULT 'Comprador'
        CHECK(Rol IN ('Comprador', 'Vendedor', 'Administrador')),
    Estado BIT NOT NULL DEFAULT 1
);

-- ==========================================
-- 2. TABLA PRODUCTOS
-- ==========================================

CREATE TABLE dbo.Productos (
    ID_Producto INT PRIMARY KEY IDENTITY,
    Categoria VARCHAR(15) NOT NULL
        CHECK(Categoria IN ('Comedor', 'Sala', 'Dormitorio', 'Patio')),
    Nombre VARCHAR(70) NOT NULL,
    Descripcion VARCHAR(200),
    Imagen VARCHAR(255) NULL,
    Precio DECIMAL(8,2) NOT NULL CHECK(Precio >= 0),
    Stock INT NOT NULL DEFAULT 0 CHECK(Stock >= 0),
    Estado BIT NOT NULL DEFAULT 1
);

-- ==========================================
-- 3. SECUENCIA DE FACTURACIÓN
-- ==========================================

CREATE SEQUENCE dbo.S_Factura
    AS INT
    START WITH 1
    INCREMENT BY 1
    NO CYCLE
    CACHE 50;

-- ==========================================
-- 4. TABLA VENTAS
-- ==========================================

CREATE TABLE dbo.Ventas (
    Id_Venta INT PRIMARY KEY IDENTITY,
    Factura_codigo INT NOT NULL
        DEFAULT (NEXT VALUE FOR dbo.S_Factura) UNIQUE,
    Id_Usuario INT NOT NULL
        REFERENCES dbo.Usuarios(Id_Usuario),
    Fecha_Compra DATETIME NOT NULL DEFAULT GETDATE(),
    Monto_Total DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK(Monto_Total >= 0),
    Estado_Pago VARCHAR(15) NOT NULL DEFAULT 'Pendiente'
        CHECK(Estado_Pago IN ('Pendiente', 'Confirmado', 'Cancelado')),
    Metodo_pago VARCHAR(20)
        CHECK(Metodo_pago IN ('Tarjeta', 'Bitcoin'))
);

-- ==========================================
-- 5. TABLA DETALLE_VENTA
-- ==========================================

CREATE TABLE dbo.Detalle_Venta (
    Id_Detalle INT PRIMARY KEY IDENTITY,
    Id_Venta INT NOT NULL
        FOREIGN KEY REFERENCES dbo.Ventas(Id_Venta),
    Id_Producto INT NOT NULL
        REFERENCES dbo.Productos(Id_Producto),
    Cantidad INT NOT NULL CHECK(Cantidad > 0),
    Precio_Unitario DECIMAL(8,2) NOT NULL
        CHECK(Precio_Unitario >= 0),
    Subtotal AS (Cantidad * Precio_Unitario) PERSISTED
);

PRINT 'Estructura de MueblExpress creada correctamente.';
GO
