USE master;

CREATE LOGIN user_SED
WITH PASSWORD = 'userSED1*';

USE MueblExpress;

CREATE USER user_SED
FOR LOGIN user_SED;

GRANT SELECT ON dbo.Productos TO user_SED;
GRANT SELECT ON dbo.Usuarios TO user_SED;