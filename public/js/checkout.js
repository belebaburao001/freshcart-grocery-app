/* ============================================
   Checkout Module — Form & Order Placement
   ============================================ */

async function showCheckout() {
  closeCart();
  const productsView = document.getElementById('products-view');
  const checkoutView = document.getElementById('checkout-view');
  const heroSection = document.getElementById('hero-section');
  const categoryBar = document.getElementById('category-bar');

  productsView.classList.add('hidden');
  heroSection.classList.add('hidden');
  categoryBar.classList.add('hidden');
  checkoutView.classList.remove('hidden');

  try {
    const cart = await API.getCart();
    if (cart.items.length === 0) {
      showToast('Your cart is empty!', 'error');
      navigateHome();
      return;
    }

    checkoutView.innerHTML = `
      <button class="back-btn" id="back-to-shop">← Back to shopping</button>
      <div class="checkout-header">
        <h2>Checkout</h2>
        <p>Review your order and complete the purchase.</p>
      </div>
      <div class="checkout-summary">
        <h3>Order Summary</h3>
        ${cart.items.map(item => `
          <div class="checkout-item">
            <span>${getEmoji(item.product.image)} ${item.product.name} × ${item.quantity}</span>
            <span>$${item.subtotal.toFixed(2)}</span>
          </div>
        `).join('')}
        <hr style="border:none;border-top:1px solid var(--border);margin:12px 0;">
        <div class="checkout-item"><span>Subtotal</span><span>$${cart.subtotal.toFixed(2)}</span></div>
        <div class="checkout-item"><span>Tax (8%)</span><span>$${cart.tax.toFixed(2)}</span></div>
        <div class="checkout-item" style="font-weight:700;font-size:16px;color:var(--text-primary)">
          <span>Total</span><span>$${cart.total.toFixed(2)}</span>
        </div>
      </div>
      <form class="checkout-form" id="checkout-form">
        <h3>Delivery Details</h3>
        <div class="form-group" id="fg-name">
          <label for="customer-name">Full Name</label>
          <input type="text" id="customer-name" placeholder="John Doe" required>
          <span class="error-msg">Please enter your name</span>
        </div>
        <div class="form-group" id="fg-email">
          <label for="customer-email">Email Address</label>
          <input type="email" id="customer-email" placeholder="john@example.com" required>
          <span class="error-msg">Please enter a valid email</span>
        </div>
        <div class="form-group" id="fg-address">
          <label for="customer-address">Delivery Address</label>
          <textarea id="customer-address" placeholder="123 Main St, City, State 12345" required></textarea>
          <span class="error-msg">Please enter your delivery address</span>
        </div>
        <button type="submit" class="place-order-btn" id="place-order-btn">
          Place Order — $${cart.total.toFixed(2)}
        </button>
      </form>
    `;

    // Event listeners
    document.getElementById('back-to-shop').addEventListener('click', navigateHome);
    document.getElementById('checkout-form').addEventListener('submit', handlePlaceOrder);
  } catch (err) {
    checkoutView.innerHTML = '<p style="color:var(--danger)">Failed to load checkout.</p>';
  }
}

async function handlePlaceOrder(e) {
  e.preventDefault();
  const name = document.getElementById('customer-name').value.trim();
  const email = document.getElementById('customer-email').value.trim();
  const address = document.getElementById('customer-address').value.trim();

  // Validation
  let valid = true;
  if (!name) { document.getElementById('fg-name').classList.add('has-error'); valid = false; }
  else { document.getElementById('fg-name').classList.remove('has-error'); }

  if (!email || !email.includes('@')) { document.getElementById('fg-email').classList.add('has-error'); valid = false; }
  else { document.getElementById('fg-email').classList.remove('has-error'); }

  if (!address) { document.getElementById('fg-address').classList.add('has-error'); valid = false; }
  else { document.getElementById('fg-address').classList.remove('has-error'); }

  if (!valid) return;

  const btn = document.getElementById('place-order-btn');
  btn.disabled = true;
  btn.textContent = 'Placing Order...';

  try {
    const order = await API.placeOrder({ name, email, address });
    showOrderConfirmation(order);
    updateCartBadge(0);
  } catch (err) {
    showToast(err.message || 'Failed to place order', 'error');
    btn.disabled = false;
    btn.textContent = 'Place Order';
  }
}

function showOrderConfirmation(order) {
  const checkoutView = document.getElementById('checkout-view');
  const confirmView = document.getElementById('confirmation-view');

  checkoutView.classList.add('hidden');
  confirmView.classList.remove('hidden');

  confirmView.innerHTML = `
    <div class="confirmation-icon">🎉</div>
    <h2>Order Confirmed!</h2>
    <p class="order-id">Order #${order.id}</p>
    <div class="order-details-card">
      <h3>Items Ordered</h3>
      ${order.items.map(item => `
        <div class="checkout-item">
          <span>${item.name} × ${item.quantity}</span>
          <span>$${item.subtotal.toFixed(2)}</span>
        </div>
      `).join('')}
      <hr style="border:none;border-top:1px solid var(--border);margin:12px 0;">
      <div class="checkout-item" style="font-weight:700;font-size:16px;color:var(--text-primary)">
        <span>Total Paid</span><span>$${order.total.toFixed(2)}</span>
      </div>
    </div>
    <div class="order-details-card">
      <h3>Delivery To</h3>
      <p style="color:var(--text-secondary);font-size:14px;">
        ${order.customer.name}<br>
        ${order.customer.email}<br>
        ${order.customer.address}
      </p>
    </div>
    <button class="continue-shopping-btn" id="continue-shopping">Continue Shopping</button>
  `;

  document.getElementById('continue-shopping').addEventListener('click', navigateHome);
}
