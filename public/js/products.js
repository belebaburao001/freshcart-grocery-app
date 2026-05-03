/* ============================================
   Products Module — Rendering & Filtering
   ============================================ */

const PRODUCT_EMOJIS = {
  'bananas': '🍌', 'apples': '🍎', 'strawberries': '🍓', 'avocados': '🥑',
  'blueberries': '🫐', 'spinach': '🥬', 'carrots': '🥕', 'tomatoes': '🍅',
  'peppers': '🫑', 'broccoli': '🥦', 'sweet-potatoes': '🍠', 'milk': '🥛',
  'yogurt': '🫙', 'cheese': '🧀', 'eggs': '🥚', 'butter': '🧈',
  'bread': '🍞', 'croissants': '🥐', 'bagels': '🥯', 'muffins': '🧁',
  'tortillas': '🫓', 'orange-juice': '🍊', 'green-tea': '🍵',
  'sparkling-water': '💧', 'cold-brew': '☕', 'almond-milk': '🥜',
  'mixed-nuts': '🥜', 'chocolate': '🍫', 'granola-bars': '🥣',
  'chips': '🥔', 'hummus': '🫘', 'trail-mix': '🥭',
};

function getEmoji(imagePath) {
  const name = imagePath.replace('/images/', '').replace('.svg', '');
  return PRODUCT_EMOJIS[name] || '🛒';
}

function createProductCard(product, index) {
  const emoji = getEmoji(product.image);
  const card = document.createElement('div');
  card.className = 'product-card';
  card.style.animationDelay = `${index * 0.05}s`;
  card.innerHTML = `
    <div class="product-image-wrap">
      <span class="product-emoji">${emoji}</span>
      ${!product.inStock ? '<span class="out-of-stock-badge">Out of Stock</span>' : ''}
    </div>
    <div class="product-info">
      <div class="product-category">${product.category}</div>
      <h3 class="product-name">${product.name}</h3>
      <p class="product-desc">${product.description}</p>
      <div class="product-footer">
        <span class="product-price">$${product.price.toFixed(2)} <span class="unit">/ ${product.unit}</span></span>
        <button class="add-to-cart-btn" data-product-id="${product.id}" 
          ${!product.inStock ? 'disabled' : ''}>
          ${!product.inStock ? 'Sold Out' : 'Add'}
        </button>
      </div>
    </div>
  `;
  return card;
}

async function renderProducts(filters = {}) {
  const grid = document.getElementById('product-grid');
  const emptyState = document.getElementById('empty-products');
  const countEl = document.getElementById('product-count');
  const titleEl = document.getElementById('section-title');

  grid.innerHTML = '';

  try {
    const products = await API.getProducts(filters);

    if (products.length === 0) {
      grid.classList.add('hidden');
      emptyState.classList.remove('hidden');
      countEl.textContent = '';
      return;
    }

    grid.classList.remove('hidden');
    emptyState.classList.add('hidden');
    countEl.textContent = `${products.length} items`;
    titleEl.textContent = filters.category && filters.category !== 'All'
      ? filters.category
      : filters.search
        ? `Results for "${filters.search}"`
        : 'All Products';

    products.forEach((product, i) => {
      grid.appendChild(createProductCard(product, i));
    });
  } catch (err) {
    grid.innerHTML = '<p style="color:var(--danger)">Failed to load products.</p>';
  }
}

async function loadCategories() {
  try {
    const categories = await API.getCategories();
    const bar = document.querySelector('.category-bar-inner');
    categories.forEach(cat => {
      const chip = document.createElement('button');
      chip.className = 'category-chip';
      chip.dataset.category = cat;
      chip.textContent = cat;
      bar.appendChild(chip);
    });
  } catch (err) {
    console.error('Failed to load categories:', err);
  }
}
