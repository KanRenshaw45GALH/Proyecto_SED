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

INSERT INTO dbo.Usuario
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


USE MueblExpress;
GO

INSERT INTO dbo.Usuario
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
-- 1. Comprador: Carlos
(
    'Carlos',
    'Lopez',
    '2007-05-15',
    '76543210',
    'carlos@gmail.com',
    'HASH_DE_PRUEBA_001',
    'Comprador'
),

-- 2. Vendedor: Maria
(
    'Maria',
    'Garcia',
    '1998-08-20',
    '76543211',
    'maria@gmail.com',
    'PEGAR_HASH_BCRYPT_DE_MARIA',
    'Vendedor'
),

-- 3. Administrador: Roberto
(
    'Roberto',
    'Martinez',
    '1985-03-10',
    '76543212',
    'roberto@gmail.com',
    'PEGAR_HASH_BCRYPT_DE_ROBERTO',
    'Administrador'
),

-- 4. Comprador: Pedro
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

SELECT
    Nombre,
    Apellido,
    Fecha_nacimiento,
    Telefono,
    Email,
    Password,
    Rol
FROM dbo.Usuario
ORDER BY ID_Usuario;