/* Homepage: fetch products, render grid, handle search + category filter */

let allProducts = [];

async function loadCategories() {
  try {
    const categories = await apiRequest('/products/categories');
    const select = document.getElementById('categorySelect');
    categories.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      select.appendChild(opt);
    });
  } catch (err) {
    console.error('Failed to load categories', err);
  }
}

function renderProducts(products) {
  const grid = document.getElementById('productGrid');
  const empty = document.getElementById('emptyState');

  if (!products.length) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  grid.innerHTML = products
    .map((p) => {
      const outOfStock = p.stock <= 0;
      return `
        <div class="product-card">
          <span class="stamp-tag ${outOfStock ? 'out' : ''}">${outOfStock ? 'SOLD OUT' : 'IN STOCK'}</span>
          <a href="/product.html?id=${p._id}" class="product-thumb">
            <img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy">
          </a>
          <div class="product-info">
            <div class="product-category">${escapeHtml(p.category)}</div>
            <a href="/product.html?id=${p._id}"><h3 class="product-name">${escapeHtml(p.name)}</h3></a>
            <div class="product-price">${formatMoney(p.price)}</div>
            <button class="btn btn-primary btn-block add-btn" data-id="${p._id}" ${outOfStock ? 'disabled' : ''}>
              ${outOfStock ? 'Unavailable' : 'Add to cart'}
            </button>
          </div>
        </div>
      `;
    })
    .join('');

  grid.querySelectorAll('.add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = allProducts.find((p) => p._id === btn.dataset.id);
      if (!product) return;
      addToCart(product, 1);
      btn.textContent = 'Added ✓';
      setTimeout(() => {
        btn.textContent = 'Add to cart';
      }, 900);
    });
  });
}

function applyFilters() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const category = document.getElementById('categorySelect').value;

  let filtered = allProducts;
  if (search) {
    filtered = filtered.filter((p) => p.name.toLowerCase().includes(search));
  }
  if (category !== 'all') {
    filtered = filtered.filter((p) => p.category === category);
  }
  renderProducts(filtered);
}

async function loadProducts() {
  try {
    allProducts = await apiRequest('/products');
    renderProducts(allProducts);
  } catch (err) {
    document.getElementById('productGrid').innerHTML = `
      <div class="empty-state"><h2>Could not load products</h2><p>${escapeHtml(err.message)}</p></div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadCategories();
  loadProducts();
  document.getElementById('searchInput').addEventListener('input', applyFilters);
  document.getElementById('categorySelect').addEventListener('change', applyFilters);
});
