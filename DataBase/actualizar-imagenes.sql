
USE MueblExpress;
GO

SET XACT_ABORT ON;
GO

BEGIN TRANSACTION;

UPDATE dbo.Productos
SET Imagen = CASE ID_Producto

    WHEN 2 THEN '/Imagenes/Productos/mesa_comedor%20(9).jpeg'
    WHEN 3 THEN '/Imagenes/Productos/mesa_comedor%20(8).jpeg'
    WHEN 4 THEN '/Imagenes/Productos/mesa_comedor%20(7).jpeg'
    WHEN 5 THEN '/Imagenes/Productos/mesa_comedor%20(6).jpeg'
    WHEN 6 THEN '/Imagenes/Productos/mesa_comedor%20(5).jpeg'
    WHEN 7 THEN '/Imagenes/Productos/mesa_comedor%20(4).jpeg'
    WHEN 8 THEN '/Imagenes/Productos/mesa_comedor%20(1).jpg'
    WHEN 9 THEN '/Imagenes/Productos/mesa_comedor%20(3).jpeg'
    WHEN 10 THEN '/Imagenes/Productos/mesa_comedor%20(2).jpeg'
    WHEN 11 THEN '/Imagenes/Productos/mesa_comedor%20(1).jpeg'
    WHEN 12 THEN '/Imagenes/Productos/piscina_patio.jpg'
    WHEN 17 THEN '/Imagenes/Productos/piscinaverde_patio.jpg'

END
WHERE ID_Producto IN (2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 17);

-- Verificar los registros actualizados.
SELECT
    ID_Producto,
    Nombre,
    Imagen
FROM dbo.Productos
WHERE ID_Producto IN (2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 17)
ORDER BY ID_Producto;

COMMIT TRANSACTION;
GO
