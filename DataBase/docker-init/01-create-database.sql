-- ==========================================
-- 01. CREAR BASE DE DATOS MUELEXPRESS
-- ==========================================

USE master;
GO

-- Comprobar si la base de datos ya existe
IF DB_ID('MueblExpress') IS NULL
BEGIN
    CREATE DATABASE MueblExpress;
    PRINT 'Base de datos MueblExpress creada correctamente.';
END
ELSE
BEGIN
    PRINT 'La base de datos MueblExpress ya existe.';
END;
GO
