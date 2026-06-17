// 1. Importamos las credenciales seguras
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

// 2. Inicializamos Supabase
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Variables globales para el control del estado
let listaProductosAdmin = [];

// Elementos del HTML - Autenticación
const loginContainer = document.getElementById('login-container');
const adminDashboard = document.getElementById('admin-dashboard');
const loginForm = document.getElementById('login-form');
const btnLogout = document.getElementById('btn-logout');
const userDisplayEmail = document.getElementById('user-display-email');

// Elementos del HTML - Formulario CRUD
const productForm = document.getElementById('product-form');
const formTitle = document.getElementById('form-title');
const inputId = document.getElementById('product-id');
const inputCode = document.getElementById('prod-code');
const inputName = document.getElementById('prod-name');
const inputPrice = document.getElementById('prod-price');
const inputStock = document.getElementById('prod-stock');
// CAMBIO 1: Captura del nuevo input de la imagen de admin.html
const inputImage = document.getElementById('prod-image'); 
const btnSubmitForm = document.getElementById('btn-submit-form');
const btnCancelEdit = document.getElementById('btn-cancel-edit');

// Elementos del HTML - Tabla
const tablaBody = document.getElementById('table-body-products');

/* ==========================================================================
   3. CONTROL DE SESIÓN (SEGURIDAD)
   ========================================================================== */

// Reemplaza esta función en tu admin.js
async function verificarSesion() {
    const { data: { session } } = await _supabase.auth.getSession();
    
    // DEFINA AQUÍ EL CORREO AUTORIZADO COMO ADMINISTRADOR
    const CORREO_ADMIN_AUTORIZADO = "admin2@tienda.com"; // O el correo admin definitivo

    if (session) {
        // CONTROL DE AUTORIZACIÓN: Si el correo no coincide, lo expulsamos
        if (session.user.email !== CORREO_ADMIN_AUTORIZADO) {
            alert("Acceso denegado: No tienes permisos de administrador.");
            await _supabase.auth.signOut(); // Cerramos su sesión
            window.location.href = "index.html"; // Lo mandamos a la tienda
            return;
        }

        // SÍ es el admin: Mostramos Dashboard
        loginContainer.style.display = 'none';
        adminDashboard.style.display = 'flex';
        userDisplayEmail.textContent = session.user.email;
        cargarProductosAdmin();
    } else {
        // NO hay sesión: Mostramos Login
        loginContainer.style.display = 'flex';
        adminDashboard.style.display = 'none';
    }
}

// Evento para Iniciar Sesión (Login)
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const { data, error } = await _supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        
        // Si todo sale bien, recargamos para activar la verificación
        window.location.reload();
    } catch (error) {
        alert('Error de acceso: Credenciales incorrectas.');
        console.error(error.message);
    }
});

// Evento para Cerrar Sesión (Logout)
btnLogout.addEventListener('click', async (e) => {
    e.preventDefault();
    await _supabase.auth.signOut();
    window.location.reload();
});


/* ==========================================================================
   4. CONTROL DE DATOS (CRUD)
   ========================================================================== */

// --- READ: Traer productos y llenar la tabla ---
async function cargarProductosAdmin() {
    try {
        const { data, error } = await _supabase
            .from('productos')
            .select('*')
            .order('creado_en', { ascending: false }); // Los más nuevos arriba

        if (error) throw error;
        listaProductosAdmin = data;
        renderizarTabla(listaProductosAdmin);
    } catch (error) {
        console.error('Error al cargar tabla:', error.message);
    }
}

function renderizarTabla(productos) {
    tablaBody.innerHTML = '';
    
    if (productos.length === 0) {
        tablaBody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No hay productos registrados.</td></tr>`;
        return;
    }

    productos.forEach(prod => {
        // CAMBIO 2: Definición de la foto en la tabla (usa placeholder si es null)
        const urlFoto = prod.imagen_url || 'https://via.placeholder.com/50?text=Sin+Foto';

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>
                <img src="${urlFoto}" alt="Preview" style="width: 45px; height: 45px; object-fit: cover; border-radius: 4px; border: 1px solid #ddd;">
            </td>
            <td><strong>${prod.codigo_barras}</strong></td>
            <td>${prod.nombre}</td>
            <td>Bs. ${Number(prod.precio).toFixed(2)}</td>
            <td>${prod.stock} u.</td>
            <td>
                <button class="btn-action btn-edit" data-id="${prod.id}"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="btn-action btn-delete" data-id="${prod.id}"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tablaBody.appendChild(fila);
    });

    // Asignar eventos a los botones dinámicos de Editar y Eliminar
    configurarBotonesAccion();
}


// --- CREATE & UPDATE: Guardar o Modificar ---
productForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = inputId.value;
    const productoData = {
        codigo_barras: inputCode.value,
        nombre: inputName.value,
        precio: parseFloat(inputPrice.value),
        stock: parseInt(inputStock.value),
        // CAMBIO 3: Enviamos la URL mapeada a la columna de Supabase
        imagen_url: inputImage.value.trim() || null 
    };

    try {
        if (id) {
            // Si el ID tiene valor, estamos haciendo un UPDATE
            const { error } = await _supabase
                .from('productos')
                .update(productoData)
                .eq('id', id);
            if (error) throw error;
            alert('Producto actualizado con éxito');
        } else {
            // Si el ID está vacío, estamos haciendo un CREATE (Insert)
            const { error } = await _supabase
                .from('productos')
                .insert([productoData]);
            if (error) throw error;
            alert('Producto registrado con éxito');
        }

        // Limpiamos todo y refrescamos la tabla
        restablecerFormulario();
        cargarProductosAdmin();

    } catch (error) {
        alert('Error al guardar datos.');
        console.error(error.message);
    }
});


// --- Configuración para preparar la edición (Cargar datos al formulario) ---
function configurarBotonesAccion() {
    // Asignar clicks para Editar
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', () => {
            const idParaEditar = btn.getAttribute('data-id');
            const prod = listaProductosAdmin.find(p => p.id == idParaEditar);
            
            if (prod) {
                // Llenamos el formulario con los datos existentes
                formTitle.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Editar Producto`;
                inputId.value = prod.id;
                inputCode.value = prod.codigo_barras;
                inputName.value = prod.nombre;
                inputPrice.value = prod.precio;
                inputStock.value = prod.stock;
                // CAMBIO 4: Cargamos la URL de la imagen en el input al editar
                inputImage.value = prod.imagen_url || ''; 
                
                btnSubmitForm.textContent = "Actualizar Cambios";
                btnSubmitForm.style.backgroundColor = "var(--admin-blue)";
                btnCancelEdit.style.display = "block"; // Mostramos botón cancelar
            }
        });
    });

    // --- DELETE: Eliminar un producto ---
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', async () => {
            const idParaEliminar = btn.getAttribute('data-id');
            const confirmar = confirm('¿Estás seguro de que deseas eliminar este producto del inventario?');
            
            if (confirmar) {
                try {
                    const { error } = await _supabase
                        .from('productos')
                        .delete()
                        .eq('id', idParaEliminar);
                    
                    if (error) throw error;
                    
                    alert('Producto eliminado');
                    cargarProductosAdmin();
                } catch (error) {
                    console.error('Error al eliminar:', error.message);
                }
            }
        });
    });
}

// Cancelar edición y limpiar formulario
btnCancelEdit.addEventListener('click', restablecerFormulario);

function restablecerFormulario() {
    formTitle.innerHTML = `<i class="fa-solid fa-plus"></i> Registrar Producto`;
    productForm.reset();
    inputId.value = ''; // Vaciamos el ID oculto
    btnSubmitForm.textContent = "Guardar Producto";
    btnSubmitForm.style.backgroundColor = "var(--success-green)";
    btnCancelEdit.style.display = "none";
}

// 5. Arrancar el sistema verificando si hay usuario
document.addEventListener('DOMContentLoaded', verificarSesion);