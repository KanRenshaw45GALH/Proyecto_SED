# MueblExpress — Proyecto SED

Informe técnico y manual de despliegue del sistema **MueblExpress**, desarrollado para la asignatura de **Seguridad en Entornos de Desarrollo (SED)**.

---

## 1. Descripción del Proyecto y Roles del Sistema

**MueblExpress** es una plataforma web de comercio electrónico especializada en la venta de muebles para el hogar, organizada en cuatro categorías principales (`Comedor`, `Sala`, `Dormitorio` y `Patio`). El sistema gestiona de extremo a extremo el catálogo de productos con fotografías, el control transaccional de inventario, el carrito de compras, la pasarela de pago (**Tarjeta** o **Bitcoin**) y la emisión de facturas con numeración correlativa única.

### Roles del Sistema

El control de acceso se divide en **3 roles** definidos en la tabla `Usuarios` (`CHECK (Rol IN ('Comprador', 'Vendedor', 'Administrador'))`):

| Rol | Portal Asignado | Responsabilidades y Permisos |
| :--- | :--- | :--- |
| **Comprador** | `/Usuario/` | Registro e inicio de sesión, exploración de catálogo por categoría y buscador, gestión de carrito de compras (`localStorage`), procesamiento de pago en checkout (`Tarjeta` o `Bitcoin`), consulta de historial en *Mis Compras* / *Mis Facturas* e impresión de comprobantes. |
| **Vendedor** | `/Vendedor/` | Panel operativo con indicadores (KPIs de productos activos, alertas de stock bajo ≤ 5 unidades, total de ventas e ingresos confirmados), registro y edición de muebles con carga de fotografías, ajuste rápido de existencias (`Stock`) y auditoría/impresión de facturas de clientes. |
| **Administrador** | `/Administrador/` | Control total del catálogo de productos (creación, edición, subida de imágenes, ajuste de stock y desactivación lógica) y gestión de cuentas de usuario (listado general, cambio de rol con protección del último administrador activo y desactivación de cuentas confirmada mediante contraseña de administrador). |

---

## 2. Arquitectura Completa

### 2.1 Tecnologías Utilizadas

* **Frontend:** HTML5, CSS3 nativo (variables CSS y diseño responsivo) y JavaScript Vanilla (ES6+, consumo REST mediante `Fetch API`).
* **Backend:** **Node.js 22** (`node:22-bookworm-slim`) con **Express 5** (`^5.3.0`), manejo de sesiones de servidor con **`express-session`** (`^1.19.0`, cookie `httpOnly`), cifrado de contraseñas con **`bcrypt`** (`^6.0.0`, 12 rondas de sal), carga de imágenes con **`multer`** (`^2.5.0`), variables de entorno con **`dotenv`** (`^18.0.9`) y cliente **`mssql`** (`^12.7.14`) con pool de conexiones y transacciones SQL. Además, `Backend/server.js` sirve directamente el Frontend mediante `express.static` y redirige `GET /` → `/Usuario/`.
* **Base de Datos:** **Microsoft SQL Server 2022** (`mcr.microsoft.com/mssql/server:2022-latest`), utilizando tablas relacionales con restricciones `CHECK`, secuencias (`SEQUENCE S_Factura`), columnas calculadas persistidas (`Subtotal`) y **18 Procedimientos Almacenados** (`DataBase/docker-init/03-procedimientos.sql`) con bloqueo transaccional (`UPDLOCK, HOLDLOCK`).
* **Infraestructura y Contenedores:** **Docker** y **Docker Compose** (orquestando 3 contenedores en red bridge interna `muelexpress_network` y volúmenes persistentes), ejecutables tanto en **Windows (Docker Desktop)** como dentro de una **Máquina Virtual Linux (`.OVA` en VirtualBox)**.

### 2.2 Diagrama de Arquitectura

```mermaid
flowchart LR
    subgraph Cliente["🖥️ Navegador / Cliente"]
        U[" Portal Comprador (/Usuario)"]
        V[" Portal Vendedor (/Vendedor)"]
        A[" Portal Administrador (/Administrador)"]
    end

    subgraph VM[" VM Atacante (Red Host-Only 192.168.56.10)"]
        SQLCMD[" Cliente sqlcmd"]
    end

    subgraph DockerHost[" Host Docker (Puertos 3126 y 14330)"]
        subgraph RedDocker["Red Interna: muelexpress_network"]
            DB[(" muelexpress_sqlserver\nSQL Server 2022 (healthy)\nPuerto interno 1433")]
            INIT[" muelexpress_db_init\nBackend/init-db.js (completed)\nEjecuta 01..06 SQL"]
            WEB[" muelexpress_web\nnode:22-bookworm-slim (3126:3126)\nAPI REST + static /Frontend\nGET / → /Usuario/"]
        end
        VOL_IMG[(" Volumen: product_images\n/Frontend/Imagenes/Productos")]
        VOL_SQL[(" Volumen: sql_data\n/var/opt/mssql")]
    end

    U & V & A <-->|"HTTP / JSON + Cookies\nPuerto 3126"| WEB
    DB -->|"1. healthy"| INIT
    INIT -->|"2. completed_successfully"| WEB
    WEB <-->|"TDS / mssql (Puerto 1433)\nUsuario: mueblexpress"| DB
    INIT -->|"Inicializa esquema, 18 SPs y semillas\nUsuario: sa"| DB
    SQLCMD -.->|"Ataque directo TCP 192.168.56.1:14330\n(Puerto expuesto 14330:1433)"| DB
    WEB <--> VOL_IMG
    DB <--> VOL_SQL
```

### 2.3 Modelo de Base de Datos (`MueblExpress`)

```mermaid
erDiagram
    USUARIOS ||--o{ VENTAS : "realiza (Id_Usuario)"
    VENTAS ||--|{ DETALLE_VENTA : "contiene (Id_Venta)"
    PRODUCTOS ||--o{ DETALLE_VENTA : "se incluye en (Id_Producto)"

    USUARIOS {
        int ID_Usuario PK
        varchar Nombre
        varchar Apellido
        date Fecha_nacimiento
        varchar Telefono
        varchar Email UK
        varchar Password "Hash Bcrypt"
        varchar Rol "Comprador | Vendedor | Administrador"
        bit Estado "1=Activo, 0=Inactivo"
    }

    PRODUCTOS {
        int ID_Producto PK
        varchar Categoria "Comedor | Sala | Dormitorio | Patio"
        varchar Nombre
        varchar Descripcion
        varchar Imagen "Ruta en /Imagenes/Productos/"
        decimal Precio
        int Stock
        bit Estado "1=Activo, 0=Inactivo"
    }

    VENTAS {
        int Id_Venta PK
        int Factura_codigo UK "NEXT VALUE FOR S_Factura"
        int Id_Usuario FK
        datetime Fecha_Compra
        decimal Monto_Total
        varchar Estado_Pago "Pendiente | Confirmado | Cancelado"
        varchar Metodo_pago "Tarjeta | Bitcoin"
    }

    DETALLE_VENTA {
        int Id_Detalle PK
        int Id_Venta FK
        int Id_Producto FK
        int Cantidad
        decimal Precio_Unitario
        decimal Subtotal "PERSISTED (Cantidad * Precio_Unitario)"
    }
```

### 2.4 Estructura de Carpetas del Repositorio

```text
Proyecto_SED/
├── Backend/
│   ├── config/
│   │   ├── database.js                # Pool de conexión a SQL Server con mssql
│   │   └── multer.js                  # Configuración de subida de imágenes (JPG/PNG/WEBP <= 5MB)
│   ├── controllers/
│   │   ├── productosController.js     # CRUD de productos, gestión de imágenes y stock
│   │   ├── usuariosController.js      # Registro, login, sesiones, perfil, roles y baja lógica
│   │   └── ventasController.js        # Creación de ventas, checkout transaccional y facturación
│   ├── routes/
│   │   ├── productos.js               # Endpoints /api/productos
│   │   ├── usuarios.js                # Endpoints /api/usuarios
│   │   └── ventas.js                  # Endpoints /api/ventas
│   ├── Dockerfile                     # Imagen node:22-bookworm-slim (usuario no-root node) para web y db-init
│   ├── init-db.js                     # Inicializador automático de BD, logins, permisos y semillas
│   ├── package.json                   # Dependencias (express, mssql, bcrypt, express-session, multer, dotenv)
│   └── server.js                      # Punto de entrada Express (API + archivos estáticos Frontend)
├── DataBase/
│   ├── docker-init/                   # Lotes SQL ejecutados automáticamente por init-db.js
│   │   ├── 01-create-database.sql
│   │   ├── 02-schema.sql
│   │   ├── 03-procedimientos.sql
│   │   ├── 04-productos-prueba.sql
│   │   ├── 05-usuarios-prueba.sql
│   │   └── 06-actualizar-imagenes.sql
│   ├── MueblExpress.sql               # Script DDL base de tablas y secuencia S_Factura
│   ├── Procedimientos.sql             # Definición de los Stored Procedures del sistema
│   ├── Muestras.sql                   # Datos semilla y pruebas de ejecución
│   └── actualizar-imagenes.sql        # Asociación de imágenes del catálogo
├── Frontend/
│   ├── Imagenes/Productos/            # Fotografías del catálogo de muebles
│   ├── Usuario/                       # Vista Comprador (index, Productos, login, registro, perfil, checkout, mis-compras, mis-facturas, imprimir-factura)
│   ├── Vendedor/                      # Vista Vendedor (index, dashboard, productos, ventas)
│   └── Administrador/                 # Vista Administrador (index, dashboard, productos, usuarios)
├── .dockerignore                      # Exclusiones para la construcción de imagen Docker
├── .env.docker                        # Variables de entorno para el despliegue con Docker Compose
├── .gitignore                         # Exclusiones de control de versiones
└── docker-compose.yml                 # Orquestación de sqlserver, db-init y web
```

---

## 3. Guía de Instalación y Despliegue Paso a Paso

### 3.1 Preparación de la Máquina Virtual y Dependencias Base

Si se crea el servidor desde cero en una máquina virtual Linux (Ubuntu Server / Desktop 22.04+ en VirtualBox) o si se importa el appliance **`MueblExpress-VM-Actualizada.ova`**:

1. **Configuración de Red de la VM en VirtualBox:**
   * **Adaptador 1:** Red **Host-Only** (`192.168.56.x`, por defecto la VM toma `192.168.56.10` y el host Windows `192.168.56.1`).
   * **Adaptador 2:** **NAT** (para salida a internet e instalación de paquetes como `mssql-tools18`).
   * **Credenciales del sistema operativo de la VM:** Usuario `usuario` / Contraseña `usuario`.
2. **Instalación de paquetes y motor Docker (si se configura una VM limpia):**
   ```bash
   sudo apt update && sudo apt install -y ca-certificates curl gnupg git
   sudo apt install -y docker.io docker-compose-v2
   sudo usermod -aG docker $USER
   ```
3. **Instalación de cliente `sqlcmd` en la VM (para pruebas y auditoría de BD):**
   ```bash
   sudo apt update
   sudo apt install -y mssql-tools18 unixodbc
   echo 'export PATH="$PATH:/opt/mssql-tools18/bin"' >> ~/.bashrc
   source ~/.bashrc
   ```

---

### 3.2 Opción A: Levantar los Servicios desde Windows (Docker Desktop)

Abrir una terminal **PowerShell** en la carpeta `Proyecto_SED` con **Docker Desktop** activo:

1. **Verificar mapeo de puertos en `docker-compose.yml`:**
   El servicio `sqlserver` expone `"14330:1433"` y el servicio `web` expone `"3126:3126"`.
2. **Iniciar los contenedores (usando siempre `--env-file .env.docker`):**
   ```powershell
   docker compose --env-file .env.docker up -d
   ```
   *(Si el laboratorio no cuenta con acceso a internet y se dispone del respaldo de imágenes, cargar primero con `docker load -i imagenes_sed.tar` y luego ejecutar `docker compose --env-file .env.docker up -d` sin `--build`).*
3. **Verificar el estado de los 3 contenedores:**
   ```powershell
   docker ps -a
   ```
   * `muelexpress_sqlserver`: Estado `Up (healthy)` con `0.0.0.0:14330->1433/tcp`.
   * `muelexpress_db_init`: Estado `Exited (0)` tras inicializar la base de datos.
   * `muelexpress_web`: Estado `Up` en `0.0.0.0:3126->3126/tcp`.
4. **Verificar los logs de inicialización de la base de datos y conectividad:**
   ```powershell
   docker logs --tail 30 muelexpress_db_init
   Test-NetConnection 127.0.0.1 -Port 14330
   ```
5. **Detener los servicios al finalizar:**
   ```powershell
   docker compose --env-file .env.docker stop
   ```

---

### 3.3 Opción B: Levantar los Servicios Dentro de la VM (`~/MueblExpress`)

Si se desea correr Docker directamente dentro de la máquina virtual importada desde el `.OVA`:

```bash
ssh usuario@192.168.56.10
cd ~/MueblExpress
docker compose --env-file .env.docker up -d
docker compose --env-file .env.docker ps -a
docker logs --tail 30 muelexpress_db_init
```
*La aplicación quedará accesible en `http://192.168.56.10:3126`.*

---

## 4. Usuarios y Credenciales de Prueba por Rol

Al levantarse el contenedor `muelexpress_db_init`, el script [DataBase/docker-init/05-usuarios-prueba.sql](DataBase/docker-init/05-usuarios-prueba.sql) inserta automáticamente las siguientes cuentas con sus hashes `bcrypt`:

| Rol | URL de Acceso | Correo Electrónico | Contraseña |
| :--- | :--- | :--- | :--- |
| **Administrador** | `http://localhost:3126/Administrador/index.html` | `roberto@gmail.com` | `AdminMueblExpress2026*` |
| **Vendedor** | `http://localhost:3126/Vendedor/index.html` | `maria@gmail.com` | `VendedorMuebl2026*` |
| **Comprador 1** | `http://localhost:3126/Usuario/index.html` | `carlos@gmail.com` | `CompradorMuebl2026*` |
| **Comprador 2** | `http://localhost:3126/Usuario/index.html` | `pedro@prueba.com` | `CompradorPrueba2026*` |

### Credenciales de Infraestructura y Base de Datos

| Recurso | Usuario | Contraseña | Puerto / Host |
| :--- | :--- | :--- | :--- |
| **Máquina Virtual (SSH / Login)** | `usuario` | `usuario` | `192.168.56.10` (Puerto `22`) |
| **SQL Server (Login Aplicación)** | `mueblexpress` | `Express2026*` | Host: `14330` / Interno: `1433` |
| **SQL Server (Administrador SA)** | `sa` | `SAa1234/` | Host: `14330` / Interno: `1433` |

---

## 5. Vulnerabilidades Implementadas

Para la dinámica de ataque y defensa del laboratorio de seguridad, se implementaron deliberadamente **dos vulnerabilidades principales** (una en la capa de aplicación web y otra en la capa de infraestructura/base de datos):

---

### 5.1 Vulnerabilidad 1: IDOR (*Insecure Direct Object Reference*) en Consulta e Impresión de Facturas

* **Descripción:**
  Un comprador autenticado (o cualquier usuario que modifique el parámetro `?codigo=` en la URL) puede visualizar e imprimir las facturas de compra de **otros clientes**, accediendo a información sensible de terceros: nombre completo, correo electrónico, fecha de transacción, método de pago (`Tarjeta` o `Bitcoin`), productos adquiridos y monto total.
* **Ubicación exacta en el código:**
  1. **Frontend:** [Frontend/Usuario/js/imprimir-factura.js](Frontend/Usuario/js/imprimir-factura.js#L54-L56) (líneas 54–56).
  2. **Backend (Controlador):** [Backend/controllers/ventasController.js](Backend/controllers/ventasController.js#L188-L215) (función `consultarFactura`, líneas 188–215).
  3. **Backend (Ruta):** [Backend/routes/ventas.js](Backend/routes/ventas.js#L25) (`router.get('/factura/:codigo', consultarFactura)`).
  4. **Base de Datos (Procedimiento):** `sp_ConsultarFactura` en [DataBase/Procedimientos.sql](DataBase/Procedimientos.sql) y [DataBase/docker-init/03-procedimientos.sql](DataBase/docker-init/03-procedimientos.sql).
* **Cómo se introdujo:**
  Aunque en el backend se programó un endpoint seguro (`GET /api/ventas/mi-factura/:codigo` → `consultarMiFactura`), el cual valida `req.session.usuario` y ejecuta `sp_ConsultarFacturaUsuario` filtrando por `@ID_Usuario`, en el commit **`0b122d9`** (`:sparkles: fix: Arreglar/DataBase/Procedimientos.sql/Frontend/Usuario/imprimir-factura.js`) se realizaron dos modificaciones clave:
  1. Se cambió [Frontend/Usuario/js/imprimir-factura.js](Frontend/Usuario/js/imprimir-factura.js#L54-L56) de `/ventas/mi-factura/${codigoFactura}` para consumir directamente el endpoint general `/ventas/factura/${codigoFactura}`:
     ```javascript
     // Frontend/Usuario/js/imprimir-factura.js (líneas 54-56)
     const respuesta = await Api.get(
         `/ventas/factura/${encodeURIComponent(codigoFactura)}`
     );
     ```
  2. Se añadió `U.Email AS Email` en `sp_ConsultarFactura` ([DataBase/Procedimientos.sql](DataBase/Procedimientos.sql) / [DataBase/docker-init/03-procedimientos.sql](DataBase/docker-init/03-procedimientos.sql)), exponiendo también el correo electrónico del comprador víctima.

  A su vez, el controlador `consultarFactura` en [Backend/controllers/ventasController.js](Backend/controllers/ventasController.js#L188-L206) ejecuta `sp_ConsultarFactura` pasando únicamente `@Factura_Codigo`, sin verificar la sesión ni comprobar que el recurso pertenezca al usuario que realiza la petición.
* **Procedimiento de reproducción (Prueba de ataque):**
  1. Iniciar sesión con el comprador `pedro@prueba.com` y realizar una compra en `/Usuario/checkout.html` para generar la factura con código `1`.
  2. Cerrar sesión e iniciar sesión con una cuenta distinta (`carlos@gmail.com`).
  3. Con la sesión de Carlos activa, abrir en el navegador:
     ```text
     http://localhost:3126/Usuario/imprimir-factura.html?codigo=1
     ```
  4. El sistema despliega todos los datos personales y el detalle de compra de Pedro sin bloquear el acceso.

---

### 5.2 Vulnerabilidad 2: Exposición del Servidor SQL Server en Red (`14330`), Credenciales Expuestas y Pistas en Código Cliente

* **Descripción:**
  El motor de base de datos SQL Server se encuentra expuesto directamente hacia el exterior del contenedor en el puerto TCP **`14330`** (`0.0.0.0:14330->1433/tcp`), acompañado de credenciales de aplicación en texto plano y comentarios residuales ("pistas de conexión") en el código fuente del frontend. Esto permite que un atacante en la misma red (como la VM atacante en `192.168.56.10`) se conecte directamente al motor SQL Server mediante `sqlcmd` o **SSMS**, pudiendo leer (`SELECT`) y modificar (`INSERT`/`UPDATE`/`DELETE`) tablas como `dbo.Productos`, `dbo.Usuarios` y `dbo.Ventas`, o ejecutar procedimientos almacenados.
* **Ubicación exacta en el código y servidor:**
  1. **Exposición del puerto en Docker:** [docker-compose.yml](docker-compose.yml#L9-L10) (líneas 9–10, introducido en el commit `561b411`).
  2. **Credenciales en repositorio:** [.env.docker](.env.docker#L12-L21) (`DB_APP_USER=mueblexpress`, `DB_APP_PASSWORD=Express2026*`, `MSSQL_SA_PASSWORD=SAa1234/`).
  3. **Permisos amplios del usuario de BD:** [Backend/init-db.js](Backend/init-db.js#L106-L148) (asigna a `mueblexpress` los roles `db_datareader`, `db_datawriter` y `GRANT EXECUTE`).
  4. **Pistas de conexión en el Frontend:** Comentarios inyectados al final de los archivos en `Frontend/Usuario/*.html` y `Frontend/Usuario/js/*.js` (commit `bc345b2`), tales como `//sqlcmd -S 192.168.56.1,1433 \`, `//-d MueblExpress \`, `//-C`, `//SELECT TOP 10 * FROM dbo.Usuarios;`.
* **Cómo se introdujo:**
  En [docker-compose.yml](docker-compose.yml#L9-L10) se publicó el puerto del contenedor `sqlserver` hacia todas las interfaces del host en lugar de restringirlo a la red interna `muelexpress_network`:
  ```yaml
  sqlserver:
    image: mcr.microsoft.com/mssql/server:2022-latest
    container_name: muelexpress_sqlserver
    ports:
      - "14330:1433"
  ```
* **Procedimiento de reproducción (Prueba de ataque desde la VM por SSH):**
  1. Acceder por SSH a la VM (`ssh usuario@192.168.56.10`, contraseña `usuario`).
  2. Verificar que el puerto `14330` del host (`192.168.56.1`) está abierto:
     ```bash
     timeout 3 bash -c '</dev/tcp/192.168.56.1/14330' && echo "puerto abierto"
     ```
     *(Nota: Si el Firewall de Windows bloquea la conexión entrante en el laboratorio, habilitar temporalmente en PowerShell como Administrador: `New-NetFirewallRule -DisplayName "SQL 14330 Lab" -Direction Inbound -Protocol TCP -LocalPort 14330 -Action Allow -Profile Any`).*
  3. Conectarse directamente a la base de datos con `sqlcmd`:
     ```bash
     sqlcmd -S 192.168.56.1,14330 -U mueblexpress -C -d MueblExpress
     ```
     *(Contraseña: `Express2026*`)*
  4. Ejecutar consultas directas sobre las tablas del sistema:
     ```sql
     SELECT ID_Producto, Categoria, Nombre, Precio, Stock FROM dbo.Productos;
     GO
     SELECT ID_Usuario, Nombre, Email, Rol, Estado FROM dbo.Usuarios;
     GO
     EXIT
     ```

---

## 6. Flujo de Trabajo en GitHub

El desarrollo colaborativo del proyecto se organizó siguiendo una adaptación del flujo de trabajo **Gitflow**, estructurando el ciclo de vida del código en ramas con responsabilidades específicas para aislar la base de datos, la lógica de negocio, las interfaces de usuario y la preparación del entorno de pruebas de seguridad:

```mermaid
flowchart LR
    M["main\n(Rama Principal / Estable)"]
    DB["DataBase\n(Esquema DDL, SPs y Semillas)"]
    BE["Backend\n(API REST Express + Controladores)"]
    FE["frontend\n(Vistas Usuario, Vendedor y Admin)"]
    VUL["vulnerabilidades\n(Dockerización + Escenario de Laboratorio)"]

    M --> DB
    M --> BE
    DB -->|"Merge de modelos y SPs"| BE
    BE -->|"Base API para integración"| FE
    FE -->|"Integración completa + Docker"| VUL
```
