
USE MueblExpress;
GO

/** Insercion de Usuarios de Prueba **/

INSERT INTO dbo.Usuarios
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
    '$2b$10$TvZHtW2P9cDr1s/vzlTxT.HEQlOx93.YPs/IAEFakSdjUDRMpzxS2',
    'Comprador'
    --CompradorMuebl2026*
),
(
    'Maria',
    'Garcia',
    '1998-08-20',
    '76543211',
    'maria@gmail.com',
    '$2b$10$ZRt8MJn4VSwLTtT2XCpYmOpGB/Ej/kGVzg/soH9XPW046r4xKHM.W',
    'Vendedor'
    --VendedorMuebl2026*
),
(
    'Roberto',
    'Martinez',
    '1985-03-10',
    '76543212',
    'roberto@gmail.com',
    '$2b$10$hDYfRhttoOpys64hnRLGr./lv9qA5hmjSTdgbDXzPv5AE36fNFQRy',
    'Administrador'
    --AdminMueblExpress2026*
),
(
    'Pedro',
    'Lopez',
    '2000-05-15',
    '70000000',
    'pedro@prueba.com',
    '$2b$10$4kESsRJXw1Qb9kXXCnp/AemWHhlePpIiYssC70dyTbT3WQ9FtSD4C',
    'Comprador'
    --CompradorPrueba2026*
);
GO
