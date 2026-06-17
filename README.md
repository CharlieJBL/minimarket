Sistema Web Transaccional para la Gestión de Ventas — Minimarket "Santa María"

Este proyecto consiste en un sistema web moderno y desacoplado diseñado bajo el paradigma Serverless para la administración en tiempo real del inventario y ventas del Minimarket "Santa María". La arquitectura está compuesta por un Frontend desarrollado con JavaScript modular nativo, alojado y distribuido globalmente a través de Vercel, y un Backend-as-a-Service (BaaS) provisto por Supabase (PostgreSQL) para la persistencia segura de datos.

 ARQUITECTURA DEL SISTEMA

El flujo de despliegue y sincronización continua del sistema funciona bajo el siguiente circuito:

[Desarrollo Local] 
       │
       ▼ (Subida Directa)
  [GitHub Web] ───────► (Lectura en Caliente) ───────► [Vercel Hosting (HTTPS)]
       │                                                      │
       │                                                      ▼ (Peticiones Seguras)
       └──────────────────────────────────────────────► [Supabase DB (PostgreSQL)]


GitHub: Resguarda el código fuente y sirve de disparador automatizado de lanzamientos.

Vercel: Despliega de manera inmediata la interfaz pública de cara al usuario en servidores de borde óptimos.

Supabase: Procesa las mutaciones de datos de forma segura e íntegra bajo transacciones ACID.

ESTRUCTURA DEL PROYECTO

├── index.html          # Interfaz pública del catálogo y carrito del cliente
├── admin.html          # Panel administrativo de gestión de inventario (CRUD)
├── estilos.css         # Hoja de estilos globales del sistema
├── config.js           # Variables de conexión con Supabase Cloud
├── cliente.js          # Lógica para la renderización dinámica de productos
└── admin.js            # Controlador de autenticación y operaciones del almacén


GUIA DE DESPLIEGUE

Siga atentamente estas instrucciones para desplegar su propia instancia de producción en la nube de manera gratuita.

Paso 1: Configuración de la Base de Datos (Supabase)

Regístrese o inicie sesión en supabase.com.

Cree un nuevo proyecto titulado Minimarket Santa Maria. Guarde la contraseña de su base de datos.

En la barra lateral izquierda, diríjase al Table Editor y haga clic en Create a new table:

Name: productos (estrictamente en minúsculas).

Enable Row Level Security (RLS): Asegúrese de marcar esta opción.

Defina exactamente las siguientes columnas en su tabla:

Nombre de Columna

Tipo de Datos

Descripción / Notas

id

int8 (Generado por defecto)

Llave Primaria (Primary Key)

creado_en

timestamptz

Sincronización cronológica automática

codigo_barras

text

Código identificador físico de los abarrotes

nombre

text

Nombre comercial del producto

precio

numeric

Admite precios decimales en Bolivianos

stock

int4

Cantidad física en enteros de inventario

imagen_url

text (Permite valores nulos)

Enlace de imagen para el catálogo visual

Haga clic en Save.

Paso 2: Configuración de la Seguridad (RLS Policies)

Vaya a la pestaña Authentication -> Policies y configure dos reglas para regular el acceso a la tabla productos:

Regla de Selección Pública (Clientes):

Name: Permitir lectura pública

Allowed Operations: Seleccione únicamente SELECT.

Target Roles: anon.

Using Expression: true.

Regla de Control Total (Administrador):

Name: Control total para administradores

Allowed Operations: Seleccione ALL (SELECT, INSERT, UPDATE, DELETE).

Target Roles: authenticated.

Using Expression: true o auth.role() = 'authenticated'.

Paso 3: Registro del Administrador

Dentro de Authentication, vaya a la sección Users y presione Add User -> Create User.

Registre el correo electrónico autorizado (por ejemplo: admin2@tienda.com) junto a una contraseña segura.

Paso 4: Configuración del Enlace Local (config.js y admin.js)

En Supabase, diríjase a Project Settings -> API y copie los valores de Project URL y API anon key.

Abra su archivo local config.js y reemplace sus credenciales:

export const SUPABASE_URL = "SU_URL_DE_SUPABASE";
export const SUPABASE_KEY = "SU_CLAVE_ANON_KEY";


Abra admin.js y asegúrese de que la variable de sesión apunte al mismo correo que registró en el paso anterior:

const CORREO_ADMIN_AUTORIZADO = "admin2@tienda.com";


Paso 5: Almacenamiento del Código en GitHub (Vía Web)

Entre a github.com y cree un repositorio Público llamado minimarket-santa-maria.

Deje vacías las opciones de inicializar con README, .gitignore o licencias.

Una vez creado, presione el enlace "uploading an existing file".

Seleccione y arrastre todos los archivos locales del proyecto dentro de la interfaz web de GitHub.

Inserte un título descriptivo al commit en la parte inferior (Ej. Despliegue inicial de sistema) y presione Commit changes.

Paso 6: Lanzamiento de la Web en Vercel

Inicie sesión en vercel.com utilizando su cuenta de GitHub.

Presione Add New... -> Project.

Importe el repositorio minimarket-santa-maria.

Deje todos los campos de configuración por defecto (Framework Preset: Other) y haga clic en Deploy.

Tras unos 30 segundos, Vercel generará el enlace seguro público https://...vercel.app.

🛠️ Errores de Integración Comunes y Soluciones

Error 404 de Vercel: Asegúrese de que el punto de entrada de la aplicación se llame exactamente index.html (en minúsculas) y esté ubicado en la raíz del repositorio, no dentro de subcarpetas.

Problemas de Desfase de Columnas: Si los datos en el inventario de administración aparecen desplazados hacia un lado, verifique que la fila de cabecera <thead> en admin.html cuente con las 6 columnas completas para dar espacio a la miniatura de la imagen:

<thead>
    <tr>
        <th style="width: 60px;">Imagen</th>
        <th>Código</th>
        <th>Producto</th>
        <th>Precio</th>
        <th>Stock</th>
        <th>Acciones</th>
    </tr>
</thead>


Imágenes Rotas en el Almacén: Al registrar un producto, asegúrese de hacer clic derecho sobre la imagen deseada en Google y presionar "Copiar dirección de imagen" para obtener una dirección directa, en lugar de copiar la URL de la barra de búsqueda de Google.
