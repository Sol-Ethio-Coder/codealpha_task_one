/* Order history page: fetch and render past orders for logged-in user */

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

async function loadOrders() {
  const listEl = document.getElementById('ordersList');
  const emptyEl = document.getElementById('ordersEmpty');
  const loggedOutEl = document.getElementById('ordersLoggedOut');

  if (!isLoggedIn()) {
    loggedOutEl.style.display = 'block';
    return;
  }

  const placedId = getQueryParam('placed');
  if (placedId) {
    const banner = document.getElementById('successBanner');
    banner.textContent = `Order placed successfully! Confirmation: ${placedId}`;
    banner.style.display = 'block';
  }

  try {
    const orders = await apiRequest('/orders/my', { auth: true });
    if (!orders.length) {
      emptyEl.style.display = 'block';
      return;
    }

    listEl.innerHTML = orders
      .map(
        (order) => `
        <div class="order-card">
          <div class="order-card-head">
            <div>
              <div class="order-id">Order #${order._id.slice(-8).toUpperCase()}</div>
              <div style="font-size:13px; color:var(--ink-soft);">${formatDate(order.createdAt)}</div>
            </div>
            <span class="order-status">${escapeHtml(order.status)}</span>
          </div>
          ${order.items
            .map(
              (item) => `
              <div class="order-line">
                <span>${escapeHtml(item.name)} &times; ${item.quantity}</span>
                <span>${formatMoney(item.price * item.quantity)}</span>
              </div>
            `
            )
            .join('')}
          <div class="order-total">Total: ${formatMoney(order.totalAmount)}</div>
        </div>
      `
      )
      .join('');
  } catch (err) {
    listEl.innerHTML = `<div class="empty-state"><h2>Could not load orders</h2><p>${escapeHtml(err.message)}</p></div>`;
  }
}

function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

document.addEventListener('DOMContentLoaded', loadOrders);
