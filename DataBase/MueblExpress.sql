/**CREANDO BASE DE DATOS PARA PROYECTO DE SED**/
CREATE DATABASE MueblExpress;
USE MueblExpress;

CREATE TABLE Usuarios(
    ID_Usuario INT PRIMARY KEY IDENTITY(1,1),
    Nombre VARCHAR(50) NOT NULL,
    Apellido VARCHAR(50) NOT NULL,
    Fecha_nacimiento DATE NOT NULL,
    Telefono VARCHAR(12),
    Email VARCHAR(100) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
    Rol VARCHAR(15) NOT NULL DEFAULT 'Comprador' CHECK(Rol IN ('Comprador', 'Vendedor', 'Administrador')),
	Estado BIT NOT NULL DEFAULT 1
);

CREATE TABLE Productos(
	ID_Producto INT PRIMARY KEY IDENTITY,
	Categoria VARCHAR(15) NOT NULL CHECK(Categoria IN ('Comedor', 'Sala', 'Dormitorio', 'Patio')),
	Nombre VARCHAR(70) NOT NULL,
	Descripcion VARCHAR(200),
	Imagen VARCHAR(255) NULL,
	Precio DECIMAL(8,2) NOT NULL CHECK(Precio >= 0),
	Stock INT NOT NULL DEFAULT 0 CHECK(Stock >= 0),
	Estado BIT NOT NULL DEFAULT 1
);

CREATE SEQUENCE S_Factura AS INT START WITH 1 INCREMENT BY 1 NO CYCLE CACHE 50;
CREATE TABLE Ventas(
	Id_Venta INT PRIMARY KEY IDENTITY,
	Factura_codigo INT NOT NULL DEFAULT (NEXT VALUE FOR S_Factura) UNIQUE,
	Id_Usuario INT NOT NULL REFERENCES Usuarios(Id_Usuario),
	Fecha_Compra DATETIME NOT NULL DEFAULT GETDATE(),
	Monto_Total DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK(Monto_Total >= 0),
	Estado_Pago VARCHAR(15) NOT NULL DEFAULT 'Pendiente' CHECK(Estado_Pago IN ('Pendiente', 'Confirmado', 'Cancelado')),
	Metodo_pago VARCHAR(20) CHECK(Metodo_pago IN('Tarjeta', 'Bitcoin'))
);

CREATE TABLE Detalle_Venta(
	Id_Detalle INT PRIMARY KEY IDENTITY,
	Id_Venta INT NOT NULL FOREIGN KEY (Id_Venta) REFERENCES Ventas(Id_Venta),
	Id_Producto INT NOT NULL REFERENCES Productos(Id_Producto),
	Cantidad INT NOT NULL CHECK(Cantidad > 0),
	Precio_Unitario DECIMAL(8,2) NOT NULL CHECK(Precio_Unitario >= 0),
    Subtotal AS (Cantidad * Precio_Unitario) PERSISTED
);


/**USUARIO DE DB
USE master;

CREATE LOGIN mueblexpress
WITH PASSWORD = 'mueblExpress2026*';

USE MueblExpress;
CREATE USER mueblexpress FOR LOGIN mueblexpress;

ALTER ROLE db_datareader ADD MEMBER mueblexpress;
ALTER ROLE db_datawriter ADD MEMBER mueblexpress;
GRANT EXECUTE TO mueblexpress;

*/