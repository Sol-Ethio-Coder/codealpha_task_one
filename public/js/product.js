/* Product detail page: fetch single product by id, allow qty select + add to cart */

function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

async function loadProduct() {
  const id = getQueryParam('id');
  const container = document.getElementById('productDetail');

  if (!id) {
    container.innerHTML = `<div class="empty-state"><h2>No product specified</h2><p><a href="/index.html">Back to shop</a></p></div>`;
    return;
  }

  try {
    const p = await apiRequest(`/products/${id}`);
    const outOfStock = p.stock <= 0;
    const lowStock = p.stock > 0 && p.stock <= 5;

    container.innerHTML = `
      <div class="detail-image"><img src="${p.image}" alt="${escapeHtml(p.name)}"></div>
      <div class="detail-info">
        <div class="product-category">${escapeHtml(p.category)}</div>
        <h1>${escapeHtml(p.name)}</h1>
        <div class="detail-price">${formatMoney(p.price)}</div>
        <div class="detail-stock ${lowStock ? 'low' : ''}">
          ${outOfStock ? 'Out of stock' : lowStock ? `Only ${p.stock} left` : `${p.stock} in stock`}
        </div>

        <div class="qty-row">
          <div class="qty-control">
            <button type="button" id="qtyMinus">&minus;</button>
            <input type="text" id="qtyInput" value="1" inputmode="numeric">
            <button type="button" id="qtyPlus">+</button>
          </div>
          <button class="btn btn-primary" id="addToCartBtn" ${outOfStock ? 'disabled' : ''}>
            ${outOfStock ? 'Unavailable' : 'Add to cart'}
          </button>
        </div>

        <p class="detail-desc">${escapeHtml(p.description)}</p>
      </div>
    `;

    const qtyInput = document.getElementById('qtyInput');
    document.getElementById('qtyMinus').addEventListener('click', () => {
      qtyInput.value = Math.max(1, parseInt(qtyInput.value || '1', 10) - 1);
    });
    document.getElementById('qtyPlus').addEventListener('click', () => {
      qtyInput.value = Math.min(p.stock, parseInt(qtyInput.value || '1', 10) + 1);
    });

    const addBtn = document.getElementById('addToCartBtn');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const qty = Math.max(1, Math.min(p.stock, parseInt(qtyInput.value || '1', 10)));
        addToCart(p, qty);
        addBtn.textContent = 'Added ✓';
        setTimeout(() => {
          addBtn.textContent = 'Add to cart';
        }, 900);
      });
    }
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h2>Product not found</h2><p>${escapeHtml(err.message)}</p></div>`;
  }
}

document.addEventListener('DOMContentLoaded', loadProduct);
