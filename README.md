# Sistema Web para la Gestión de Ventas e Inventario

Este es un sistema web transaccional desarrollado bajo una arquitectura desacoplada (Serverless) que permite la gestión de inventario en tiempo real para el Administrador y la compra de productos con actualización de stock para el Cliente.

## 🛠️ Stack Tecnológico
- **Frontend:** HTML5, CSS3, JavaScript (ES6+ Modular)
- **Backend-as-a-Service (BaaS):** Supabase (PostgreSQL, Autenticación y RLS)
- **Despliegue / Hosting:** Vercel

## 🚀 Instrucciones de Despliegue en Vercel

Para replicar o desplegar este proyecto desde cero en Vercel, sigue estos pasos:

1. **Clonar el repositorio:**
   ```bash
   git clone [https://github.com/](https://github.com/)[TU_USUARIO_O_GRUPO]/[NOMBRE_REPOSITORIO].git




Configurar la Base de Datos (Supabase):

Crea un proyecto en Supabase.

Crea las tablas productos y ventas con sus respectivas columnas.

Configura las políticas de seguridad RLS (Row Level Security) para permitir operaciones de SELECT, INSERT y UPDATE a usuarios autenticados y anónimos según corresponda.

Vincula las credenciales (SUPABASE_URL y SUPABASE_ANON_KEY) en tu archivo de configuración local.

Desplegar en Vercel:

Inicia sesión en Vercel usando tu cuenta de GitHub.

Haz clic en "Add New" > "Project".

Importa este repositorio desde tu lista de GitHub.

Vercel detectará automáticamente que es un proyecto estático (HTML/JS puro). No requiere comandos de compilación (Build Commands).

Haz clic en "Deploy".

¡Listo! Vercel te proporcionará una URL pública y segura (https://...vercel.app).


---

## 🚀 FASE 2: Crear el Repositorio en GitHub (Público y con Buenos Commits)

Aquí cumpliremos el requisito de tener un **repositorio público del grupo** y **commits organizados**.

### Paso 2.1: Crear el repositorio en la web
1. Entra a [github.com](https://github.com/) con tu cuenta.
2. En la esquina superior derecha, haz clic en el botón **"+"** y selecciona **"New repository"**.
3. Configura lo siguiente:
   * **Repository name:** `minimarket-santa-maria` (o el nombre que prefieras).
   * **Public/Private:** Selecciona obligatoriamente **Public** (es requisito de tu tarea).
   * **IMPORTANTE:** No marques ninguna casilla de abajo (ni añadir README, ni .gitignore, ni licencia). Déjalo completamente vacío.
4. Haz clic en el botón verde **"Create repository"**.

### Paso 2.2: Subir tu código usando la terminal
Abre la terminal o línea de comandos de Git (Git Bash) **adentro de la carpeta de tu proyecto en tu computadora** y ejecuta estos comandos uno por uno. 

Aquí usaremos un mensaje de **commit descriptivo y profesional**, tal como te lo pide la rúbrica:

```bash
# 1. Inicializa Git en tu carpeta local
git init

# 2. Agrega todos tus archivos (incluyendo el nuevo README.md) al escenario
git add .

# 3. Crea tu primer commit descriptivo y organizado
git commit -m "Feat: estructura inicial, integración transaccional con Supabase y documentación de despliegue"

# 4. Cambia el nombre de tu rama principal a 'main'
git branch -M main

# 5. Vincula tu carpeta local con el repositorio de GitHub que acabas de crear
# (Copia la URL que te dio GitHub en su página y pégala aquí)
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git

# 6. Sube tus archivos a internet
git push -u origin main