/* =========================================================
   Shared helpers: API calls, auth state, cart (localStorage)
   ========================================================= */

// When the frontend and backend are on the SAME domain (e.g. running
// locally with `npm start`, or both deployed together), '/api' just works.
//
// When the frontend is deployed separately (e.g. on Netlify) and the
// backend lives elsewhere (e.g. on Render), set that backend's URL here.
// Example: 'https://your-app-name.onrender.com/api'
const REMOTE_API_URL = 'https://ecommerce-app-api-cvob.onrender.com/api';

const API_BASE = REMOTE_API_URL || '/api';

// ---- Auth token helpers ----
function getToken() {
  return localStorage.getItem('token');
}
function getCurrentUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}
function setSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}
function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}
function isLoggedIn() {
  return Boolean(getToken());
}

// ---- Generic API request wrapper ----
async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const message = (data && data.message) || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

// ---- Cart stored client-side in localStorage ----
// Shape: [{ productId, name, price, image, quantity }]
function getCart() {
  const raw = localStorage.getItem('cart');
  return raw ? JSON.parse(raw) : [];
}
function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCountBadge();
}
function addToCart(product, quantity = 1) {
  const cart = getCart();
  const existing = cart.find((i) => i.productId === product._id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity,
    });
  }
  saveCart(cart);
}
function updateCartItemQuantity(productId, quantity) {
  let cart = getCart();
  if (quantity <= 0) {
    cart = cart.filter((i) => i.productId !== productId);
  } else {
    const item = cart.find((i) => i.productId === productId);
    if (item) item.quantity = quantity;
  }
  saveCart(cart);
}
function removeFromCart(productId) {
  const cart = getCart().filter((i) => i.productId !== productId);
  saveCart(cart);
}
function clearCart() {
  localStorage.removeItem('cart');
  updateCartCountBadge();
}
function cartTotal() {
  return getCart().reduce((sum, i) => sum + i.price * i.quantity, 0);
}
function cartCount() {
  return getCart().reduce((sum, i) => sum + i.quantity, 0);
}
function updateCartCountBadge() {
  const el = document.getElementById('cartCount');
  if (el) el.textContent = cartCount();
}
function formatMoney(n) {
  return `$${Number(n).toFixed(2)}`;
}

// ---- Shared header rendering (login state) ----
function renderHeaderAuthState() {
  const slot = document.getElementById('navUserSlot');
  if (!slot) return;
  const user = getCurrentUser();
  if (user) {
    slot.innerHTML = `
      <span class="nav-user">${escapeHtml(user.name)}</span>
      <a href="/orders.html">Orders</a>
      <a href="#" id="logoutLink">Log out</a>
    `;
    document.getElementById('logoutLink').addEventListener('click', (e) => {
      e.preventDefault();
      clearSession();
      window.location.href = '/index.html';
    });
  } else {
    slot.innerHTML = `<a href="/login.html">Log in</a><a href="/register.html">Register</a>`;
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartCountBadge();
  renderHeaderAuthState();
});