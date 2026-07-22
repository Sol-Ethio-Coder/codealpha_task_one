/* Cart page: render items, update quantities, and place order via API */

function renderCart() {
  const cart = getCart();
  const itemsEl = document.getElementById('cartItems');
  const emptyEl = document.getElementById('cartEmpty');

  if (!cart.length) {
    itemsEl.innerHTML = '';
    emptyEl.style.display = 'block';
  } else {
    emptyEl.style.display = 'none';
    itemsEl.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item" data-id="${item.productId}">
          <img src="${item.image}" alt="${escapeHtml(item.name)}">
          <div>
            <div class="cart-item-name">${escapeHtml(item.name)}</div>
            <div class="cart-item-price">${formatMoney(item.price)} each</div>
          </div>
          <div class="cart-item-actions">
            <div class="qty-control">
              <button type="button" class="qty-dec">&minus;</button>
              <input type="text" class="qty-val" value="${item.quantity}" inputmode="numeric">
              <button type="button" class="qty-inc">+</button>
            </div>
            <button class="btn btn-danger remove-btn">Remove</button>
          </div>
        </div>
      `
      )
      .join('');

    itemsEl.querySelectorAll('.cart-item').forEach((row) => {
      const id = row.dataset.id;
      const input = row.querySelector('.qty-val');

      row.querySelector('.qty-dec').addEventListener('click', () => {
        const newQty = Math.max(0, parseInt(input.value || '1', 10) - 1);
        updateCartItemQuantity(id, newQty);
        renderCart();
      });
      row.querySelector('.qty-inc').addEventListener('click', () => {
        const newQty = parseInt(input.value || '1', 10) + 1;
        updateCartItemQuantity(id, newQty);
        renderCart();
      });
      input.addEventListener('change', () => {
        const newQty = Math.max(0, parseInt(input.value || '0', 10));
        updateCartItemQuantity(id, newQty);
        renderCart();
      });
      row.querySelector('.remove-btn').addEventListener('click', () => {
        removeFromCart(id);
        renderCart();
      });
    });
  }

  document.getElementById('summaryCount').textContent = cartCount();
  document.getElementById('summarySubtotal').textContent = formatMoney(cartTotal());
  document.getElementById('summaryTotal').textContent = formatMoney(cartTotal());

  const placeOrderBtn = document.getElementById('placeOrderBtn');
  if (placeOrderBtn) placeOrderBtn.disabled = cart.length === 0;
}

function renderCheckoutState() {
  document.getElementById('checkoutLoggedOut').style.display = isLoggedIn() ? 'none' : 'block';
  document.getElementById('checkoutLoggedIn').style.display = isLoggedIn() ? 'block' : 'none';
}

async function placeOrder() {
  const alertEl = document.getElementById('checkoutAlert');
  alertEl.classList.remove('show');

  const shippingAddress = document.getElementById('shippingAddress').value.trim();
  if (!shippingAddress) {
    alertEl.textContent = 'Please enter a shipping address.';
    alertEl.classList.add('show');
    return;
  }

  const cart = getCart();
  if (!cart.length) return;

  const items = cart.map((i) => ({ productId: i.productId, quantity: i.quantity }));
  const btn = document.getElementById('placeOrderBtn');
  btn.disabled = true;
  btn.textContent = 'Placing order…';

  try {
    const order = await apiRequest('/orders', {
      method: 'POST',
      auth: true,
      body: { items, shippingAddress },
    });
    clearCart();
    window.location.href = `/orders.html?placed=${order._id}`;
  } catch (err) {
    alertEl.textContent = err.message;
    alertEl.classList.add('show');
    btn.disabled = false;
    btn.textContent = 'Place order';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  renderCheckoutState();
  const placeOrderBtn = document.getElementById('placeOrderBtn');
  if (placeOrderBtn) placeOrderBtn.addEventListener('click', placeOrder);
});
