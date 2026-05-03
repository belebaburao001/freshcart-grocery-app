/* ============================================
   Cart Module — Drawer & Cart Logic
   ============================================ */

async function openCart() {
  const overlay = document.getElementById('cart-overlay');
  const drawer = document.getElementById('cart-drawer');
  overlay.classList.remove('hidden');
  requestAnimationFrame(() => {
    overlay.classList.add('show');
    drawer.classList.add('open');
  });
  await renderCart();
}

function closeCart() {
  const overlay = document.getElementById('cart-overlay');
  const drawer = document.getElementById('cart-drawer');
  overlay.classList.remove('show');
  drawer.classList.remove('open');
  setTimeout(() => overlay.classList.add('hidden'), 350);
}

async function renderCart() {
  const itemsContainer = document.getElementById('cart-items');
  const emptyEl = document.getElementById('cart-empty');
  const footerEl = document.getElementById('cart-footer');

  try {
    const cart = await API.getCart();

    if (cart.items.length === 0) {
      itemsContainer.classList.add('hidden');
      footerEl.classList.add('hidden');
      emptyEl.classList.remove('hidden');
    } else {
      emptyEl.classList.add('hidden');
      itemsContainer.classList.remove('hidden');
      footerEl.classList.remove('hidden');

      itemsContainer.innerHTML = cart.items.map(item => {
        const emoji = getEmoji(item.product.image);
        return `
          <div class="cart-item" data-product-id="${item.productId}">
            <span class="cart-item-emoji">${emoji}</span>
            <div class="cart-item-info">
              <div class="cart-item-name">${item.product.name}</div>
              <div class="cart-item-price">$${item.subtotal.toFixed(2)}</div>
            </div>
            <div class="cart-item-controls">
              <button class="qty-btn" data-action="decrease" data-product-id="${item.productId}">−</button>
              <span class="cart-item-qty">${item.quantity}</span>
              <button class="qty-btn" data-action="increase" data-product-id="${item.productId}">+</button>
            </div>
            <button class="cart-item-remove" data-action="remove" data-product-id="${item.productId}" aria-label="Remove item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        `;
      }).join('');

      document.getElementById('cart-subtotal').textContent = `$${cart.subtotal.toFixed(2)}`;
      document.getElementById('cart-tax').textContent = `$${cart.tax.toFixed(2)}`;
      document.getElementById('cart-total').textContent = `$${cart.total.toFixed(2)}`;
    }

    updateCartBadge(cart.itemCount);
  } catch (err) {
    console.error('Failed to render cart:', err);
  }
}

function updateCartBadge(count) {
  const badge = document.getElementById('cart-badge');
  badge.textContent = count;
  if (count > 0) {
    badge.classList.add('show');
  } else {
    badge.classList.remove('show');
  }
}

async function addToCart(productId) {
  try {
    await API.addToCart(productId);
    const cart = await API.getCart();
    updateCartBadge(cart.itemCount);
    showToast('Item added to cart!', 'success');

    // Brief button animation
    const btn = document.querySelector(`[data-product-id="${productId}"].add-to-cart-btn`);
    if (btn) {
      btn.classList.add('added');
      btn.textContent = '✓ Added';
      setTimeout(() => {
        btn.classList.remove('added');
        btn.textContent = 'Add';
      }, 1200);
    }
  } catch (err) {
    showToast(err.message || 'Failed to add item', 'error');
  }
}

async function handleCartAction(action, productId) {
  try {
    if (action === 'increase') {
      const cart = await API.getCart();
      const item = cart.items.find(i => i.productId === productId);
      if (item) await API.updateCartItem(productId, item.quantity + 1);
    } else if (action === 'decrease') {
      const cart = await API.getCart();
      const item = cart.items.find(i => i.productId === productId);
      if (item) {
        if (item.quantity <= 1) await API.removeFromCart(productId);
        else await API.updateCartItem(productId, item.quantity - 1);
      }
    } else if (action === 'remove') {
      await API.removeFromCart(productId);
    }
    await renderCart();
  } catch (err) {
    showToast(err.message || 'Cart update failed', 'error');
  }
}

async function clearEntireCart() {
  try {
    await API.clearCart();
    await renderCart();
    showToast('Cart cleared', 'success');
  } catch (err) {
    showToast('Failed to clear cart', 'error');
  }
}
