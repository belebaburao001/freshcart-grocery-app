/* ============================================
   App Module — Main Controller & Event Wiring
   ============================================ */

let currentCategory = 'All';
let searchTimeout = null;

// Toast notification
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> ${message}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// Navigation
function navigateHome() {
  document.getElementById('products-view').classList.remove('hidden');
  document.getElementById('hero-section').classList.remove('hidden');
  document.getElementById('category-bar').classList.remove('hidden');
  document.getElementById('checkout-view').classList.add('hidden');
  document.getElementById('confirmation-view').classList.add('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
  // Load categories and products
  await loadCategories();
  await renderProducts();

  // Refresh cart badge on load
  try {
    const cart = await API.getCart();
    updateCartBadge(cart.itemCount);
  } catch (e) {}

  // --- Event Listeners ---

  // Logo click -> home
  document.getElementById('logo').addEventListener('click', () => {
    currentCategory = 'All';
    document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
    document.querySelector('[data-category="All"]').classList.add('active');
    document.getElementById('search-input').value = '';
    navigateHome();
    renderProducts();
  });

  // Hero CTA
  document.getElementById('hero-cta').addEventListener('click', () => {
    document.getElementById('category-bar').scrollIntoView({ behavior: 'smooth' });
  });

  // Category filter
  document.getElementById('category-bar').addEventListener('click', (e) => {
    const chip = e.target.closest('.category-chip');
    if (!chip) return;

    currentCategory = chip.dataset.category;
    document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    document.getElementById('search-input').value = '';

    const filters = currentCategory !== 'All' ? { category: currentCategory } : {};
    renderProducts(filters);
  });

  // Search
  document.getElementById('search-input').addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      const query = e.target.value.trim();
      const filters = {};
      if (query) filters.search = query;
      if (currentCategory !== 'All') filters.category = currentCategory;
      renderProducts(filters);
    }, 300);
  });

  // Add to cart (event delegation on product grid)
  document.getElementById('product-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('.add-to-cart-btn');
    if (!btn || btn.disabled) return;
    addToCart(btn.dataset.productId);
  });

  // Cart toggle
  document.getElementById('cart-toggle').addEventListener('click', openCart);
  document.getElementById('cart-close').addEventListener('click', closeCart);
  document.getElementById('cart-overlay').addEventListener('click', closeCart);

  // Cart item actions (event delegation)
  document.getElementById('cart-items').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    handleCartAction(btn.dataset.action, btn.dataset.productId);
  });

  // Checkout button
  document.getElementById('checkout-btn').addEventListener('click', showCheckout);

  // Clear cart
  document.getElementById('clear-cart-btn').addEventListener('click', clearEntireCart);

  // Keyboard: Escape to close cart
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCart();
  });
});
