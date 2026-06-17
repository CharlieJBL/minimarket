# 🛒 SISTEMA WEB MINIMARKET

Este proyecto es un sistema web transaccional y automatizado para la gestión de inventario y ventas de abarrotes, estructurado de forma desacoplada mediante un stack **Serverless** moderno, rápido y sin costos de servidor.

---

##  Stack Tecnológico
*   **Frontend:** JavaScript Nativo (Modular), HTML5 y CSS3.
*   **Alojamiento y Producción:** [Vercel](https://vercel.com) (Red global de distribución con actualización automática CI/CD).
*   **Base de Datos Cloud:** [Supabase](https://supabase.com) (Motor relacional PostgreSQL con seguridad integrada).
*   **Control de Versiones:** [GitHub](https://github.com) (Repositorio centralizado de código).

---

## Estructura de Archivos
El proyecto se compone exclusivamente de archivos nativos en la raíz:
*   `index.html` / `cliente.js` -> Interfaz pública y catálogo dinámico para el comprador.
*   `admin.html` / `admin.js` -> Consola privada y control de inventario (CRUD) para el encargado.
*   `config.js` -> Archivo de configuración de variables de conexión cloud.
*   `estilos.css` -> Diseño visual, rejillas y estilos del sistema unificados.

---

## Instrucciones de Despliegue Paso a Paso

### 1. Configuración de la Base de Datos (Supabase)
1. Cree un proyecto gratuito en Supabase con el nombre `Minimarket Santa Maria`.
2. En la sección **Table Editor**, cree una tabla llamada `productos` (active la casilla de **Row Level Security - RLS**) con las siguientes columnas:
   * `id`: Llave primaria.
   * `codigo_barras`: `text`
   * `nombre`: `text`
   * `precio`: `numeric`
   * `stock`: `int4`
   * `imagen_url`: `text`
3. En la sección **Authentication -> Policies**, agregue dos reglas de seguridad (RLS):
   * **Lectura Pública:** Operación `SELECT` permitida para roles públicos (`anon`).
   * **Control Administrativo:** Operación `ALL` permitida solo para usuarios logueados (`authenticated`).
4. Cree un usuario administrador en **Authentication -> Users**.
5. Vaya a **Project Settings -> API** y copie la *Project URL* y la *anon public key*.

### 2. Enlace de Credenciales Locales
Abra el archivo `config.js` en su computadora y reemplace las comillas con los datos de su proyecto de Supabase:
```javascript
export const SUPABASE_URL = "SU_URL_DE_SUPABASE_AQUI";
export const SUPABASE_KEY = "SU_LLAVE_ANON_AQUI";
