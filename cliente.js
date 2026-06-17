// ==========================================================================
// 1. IMPORTACIONES E INICIALIZACIÓN
// ==========================================================================
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Variables de estado de la aplicación
let listaProductos = [];
let carrito = [];
let usuarioActual = null;

// ELEMENTOS DEL DOM
const contenedorProductos = document.getElementById('products-container');
const inputBuscador = document.getElementById('search-input');

// Elementos UI - Autenticación
const authModal = document.getElementById('auth-modal');
const btnOpenAuth = document.getElementById('btn-open-auth');
const btnCloseAuth = document.getElementById('btn-close-auth');
const tabLoginBtn = document.getElementById('tab-login-btn');
const tabRegisterBtn = document.getElementById('tab-register-btn');
const clientLoginForm = document.getElementById('client-login-form');
const clientRegisterForm = document.getElementById('client-register-form');
const clientAuthStatus = document.getElementById('client-auth-status');

// Elementos UI - Carrito
const cartDrawer = document.getElementById('cart-drawer');
const btnOpenCart = document.getElementById('btn-open-cart');
const btnCloseCart = document.getElementById('btn-close-cart');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartCount = document.getElementById('cart-count');
const cartTotalDisplay = document.getElementById('cart-total-display');
const btnCheckout = document.getElementById('btn-checkout');
const checkoutWarnMessage = document.getElementById('checkout-warn-message');


// ==========================================================================
// 2. CONTROL DE SESIÓN Y AUTENTICACIÓN DEL CLIENTE
// ==========================================================================

async function verificarSesionCliente() {
    const { data: { session } } = await _supabase.auth.getSession();
    
    if (session) {
        usuarioActual = session.user;
        // Cambiamos el botón de "Iniciar Sesión" por el correo y botón de salir
        clientAuthStatus.innerHTML = `
            <div class="user-logged-info">
                <span class="user-email-nav"><i class="fa-solid fa-user-check text-orange"></i> ${usuarioActual.email}</span>
                <button id="btn-client-logout" class="btn-nav-action" style="padding: 0.3rem 0.6rem; font-size:0.8rem;">Salir</button>
            </div>
        `;
        // Asignar evento al botón de cerrar sesión recién creado
        document.getElementById('btn-client-logout').addEventListener('click', cerrarSesionCliente);
    } else {
        usuarioActual = null;
        clientAuthStatus.innerHTML = `
            <button id="btn-open-auth" class="btn-nav-action"><i class="fa-solid fa-user"></i> Iniciar Sesión</button>
        `;
        // Re-vincular el evento de apertura del modal
        document.getElementById('btn-open-auth').addEventListener('click', () => authModal.style.display = 'flex');
    }
    // Actualizamos el carrito para validar si habilitamos el botón de compra
    renderizarCarrito();
}

// Procesar Inicio de Sesión
clientLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('client-email').value;
    const password = document.getElementById('client-password').value;

    try {
        const { error } = await _supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        authModal.style.display = 'none';
        clientLoginForm.reset();
        verificarSesionCliente();
    } catch (error) {
        alert('Error: Credenciales inválidas o usuario no registrado.');
    }
});

// Procesar Registro de Cuenta Nueva
clientRegisterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
        const { error } = await _supabase.auth.signUp({
            email,
            password,
            options: { data: { fullname: name } } // Guardamos el nombre en los metadatos
        });
        if (error) throw error;
        alert('¡Cuenta creada con éxito! Ya puedes iniciar sesión.');
        // Cambiar automáticamente a la pestaña de login
        tabLoginBtn.click();
        clientRegisterForm.reset();
    } catch (error) {
        alert('Error al registrar la cuenta: ' + error.message);
    }
});

async function cerrarSesionCliente() {
    await _supabase.auth.signOut();
    usuarioActual = null;
    window.location.reload();
}


// ==========================================================================
// 3. CAPA DE DATOS: LEER PRODUCTOS (CATÁLOGO)
// ==========================================================================

async function cargarProductos() {
    try {
        const { data, error } = await _supabase
            .from('productos')
            .select('*')
            .order('nombre', { ascending: true });

        if (error) throw error;
        listaProductos = data;
        renderizarProductos(listaProductos);
    } catch (error) {
        console.error('Error Supabase:', error.message);
        contenedorProductos.innerHTML = `<div class="loading-status" style="color:var(--danger-red);">Error al conectar con el catálogo.</div>`;
    }
}

function renderizarProductos(productosAMostrar) {
    contenedorProductos.innerHTML = '';

    if (productosAMostrar.length === 0) {
        contenedorProductos.innerHTML = `<div class="loading-status"><i class="fa-solid fa-box-open"></i> No hay coincidencias.</div>`;
        return;
    }

    productosAMostrar.forEach(producto => {
        const tieneStock = producto.stock > 0;
        const badgeClass = tieneStock ? 'badge-available' : 'badge-out';
        const badgeText = tieneStock ? `Disponibles: ${producto.stock} u.` : 'Agotado';
        
        // AJUSTE VISUAL: Si el admin no añade foto, carga una por defecto para que no se desarme el diseño
        const urlFoto = producto.imagen_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=300&auto=format&fit=crop';

        // El botón de compra nace deshabilitado si no hay existencias
        const btnHTML = tieneStock 
            ? `<button class="btn-add-to-cart" data-id="${producto.id}"><i class="fa-solid fa-cart-plus"></i> Añadir al Carrito</button>`
            : `<button class="btn-add-to-cart" style="background:#ccc; cursor:not-allowed;" disabled>Sin Stock</button>`;

        // Aquí inyectamos la estructura con la imagen real
        const tarjetaHTML = `
            <div class="product-card">
                <div class="product-image-container">
                    <img src="${urlFoto}" alt="${producto.nombre}" class="product-image">
                </div>
                <div class="product-info-content">
                    <h3>${producto.nombre}</h3>
                    <p class="product-price">Bs. ${Number(producto.precio).toFixed(2)}</p>
                    <span class="badge ${badgeClass}">${badgeText}</span>
                    ${btnHTML}
                </div>
            </div>
        `;
        contenedorProductos.innerHTML += tarjetaHTML;
    });

    // Añadir eventos a los botones de compra recién inyectados
    configurarBotonesCompra();
}


// ==========================================================================
// 4. LÓGICA INTEGRADA DEL CARRITO DE COMPRAS
// ==========================================================================

function configurarBotonesCompra() {
    document.querySelectorAll('.btn-add-to-cart').forEach(btn => {
        btn.addEventListener('click', () => {
            const idProducto = btn.getAttribute('data-id');
            const productoOriginal = listaProductos.find(p => p.id == idProducto);
            
            if (!productoOriginal) return;

            // Verificar si el producto ya está en el carrito
            const itemEnCarrito = carrito.find(item => item.id === idProducto);

            if (itemEnCarrito) {
                // Si la cantidad elegida supera el stock real de la DB, bloqueamos
                if (itemEnCarrito.cantidad >= productoOriginal.stock) {
                    alert(`Lo sentimos, no hay más unidades disponibles de: ${productoOriginal.nombre}`);
                    return;
                }
                itemEnCarrito.cantidad++;
            } else {
                // Lo agregamos por primera vez al carrito con cantidad 1
                carrito.push({
                    id: productoOriginal.id,
                    nombre: productoOriginal.nombre,
                    precio: productoOriginal.precio,
                    cantidad: 1
                });
            }

            renderizarCarrito();
            // Efecto visual: Abre el carrito automáticamente al añadir algo
            cartDrawer.classList.add('open');
        });
    });
}

function renderizarCarrito() {
    cartItemsContainer.innerHTML = '';
    let totalPrecio = 0;
    let totalUnidades = 0;

    if (carrito.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart-message">
                <i class="fa-solid fa-basket-shopping"></i>
                <p>El carrito está vacío.</p>
            </div>`;
        cartCount.textContent = '0';
        cartTotalDisplay.textContent = 'Bs. 0.00';
        btnCheckout.disabled = true;
        btnCheckout.className = 'btn-checkout-disabled';
        return;
    }

    // Dibujar cada elemento que esté en el arreglo carrito
    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        totalPrecio += subtotal;
        totalUnidades += item.cantidad;

        const itemHTML = `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.nombre}</h4>
                    <p>${item.cantidad} x Bs. ${Number(item.precio).toFixed(2)}</p>
                </div>
                <div style="display:flex; align-items:center; gap:0.5rem;">
                    <strong>Bs. ${subtotal.toFixed(2)}</strong>
                    <button class="btn-remove-item" data-id="${item.id}">&times;</button>
                </div>
            </div>
        `;
        cartItemsContainer.innerHTML += itemHTML;
    });

    // Actualizar indicadores numéricos en la interfaz
    cartCount.textContent = totalUnidades;
    cartTotalDisplay.textContent = `Bs. ${totalPrecio.toFixed(2)}`;

    // CONTROL DE SEGURIDAD PARA EL CHECKOUT (Cerrar la compra)
    if (!usuarioActual) {
        // No está logueado
        btnCheckout.disabled = true;
        btnCheckout.className = 'btn-checkout-disabled';
        checkoutWarnMessage.style.display = 'block';
        checkoutWarnMessage.textContent = 'Debes iniciar sesión para comprar.';
    } else {
        // Sí está logueado y hay artículos
        btnCheckout.disabled = false;
        btnCheckout.className = 'btn-checkout-enabled';
        checkoutWarnMessage.style.display = 'none';
    }

    // Eventos para eliminar artículos individuales
    document.querySelectorAll('.btn-remove-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const idAEliminar = btn.getAttribute('data-id');
            carrito = carrito.filter(item => item.id !== idAEliminar);
            renderizarCarrito();
        });
    });
}


// ==========================================================================
// 5. PROCESO TRANSACCIONAL: FINALIZAR COMPRA (CHECKOUT)
// ==========================================================================

btnCheckout.addEventListener('click', async () => {
    if (!usuarioActual || carrito.length === 0) return;

    btnCheckout.disabled = true;
    btnCheckout.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Procesando Pago...`;

    try {
        // Estructuramos las filas que mandaremos en masa a la tabla 'ventas' de Supabase
        const filasVenta = carrito.map(item => ({
            id_usuario: usuarioActual.id,
            id_producto: item.id,
            cantidad: item.cantidad,
            precio_unitario: item.precio
        }));

        // Inserción masiva en Supabase
        const { error } = await _supabase
            .from('ventas')
            .insert(filasVenta);

        if (error) throw error;

        // Éxito absoluto
        alert('¡Compra realizada con éxito! Tu orden ha sido procesada y el stock se ha actualizado.');
        
        // Vaciamos el carrito local
        carrito = [];
        renderizarCarrito();
        cartDrawer.classList.remove('open');
        
        // Recargamos el catálogo público para ver los nuevos stocks disminuidos inmediatamente
        cargarProductos();

    } catch (error) {
        alert('Hubo un problema al procesar la venta. Inténtalo de nuevo.');
        console.error('Error transaccional:', error.message);
    } finally {
        btnCheckout.innerHTML = `<i class="fa-solid fa-bag-shopping"></i> Finalizar Compra`;
    }
});


// ==========================================================================
// 6. CONTROLADORES DE INTERFAZ (EVENTOS GENERALES)
// ==========================================================================

// Buscador en tiempo real
inputBuscador.addEventListener('input', (e) => {
    const busqueda = e.target.value.toLowerCase();
    const filtrados = listaProductos.filter(p => p.nombre.toLowerCase().includes(busqueda));
    renderizarProductos(filtrados);
});

// Abrir y Cerrar Carrito Desplegable
btnOpenCart.addEventListener('click', () => cartDrawer.classList.add('open'));
btnCloseCart.addEventListener('click', () => cartDrawer.classList.remove('open'));

// Controladores del Modal de Login/Registro (Intercambio de Pestañas)
btnCloseAuth.addEventListener('click', () => authModal.style.display = 'none');

tabLoginBtn.addEventListener('click', () => {
    tabLoginBtn.classList.add('active');
    tabRegisterBtn.classList.remove('active');
    clientLoginForm.style.display = 'block';
    clientRegisterForm.style.display = 'none';
});

tabRegisterBtn.addEventListener('click', () => {
    tabRegisterBtn.classList.add('active');
    tabLoginBtn.classList.remove('active');
    clientRegisterForm.style.display = 'block';
    clientLoginForm.style.display = 'none';
});

// ARRANQUE AUTOMÁTICO
document.addEventListener('DOMContentLoaded', () => {
    verificarSesionCliente();
    cargarProductos();
});