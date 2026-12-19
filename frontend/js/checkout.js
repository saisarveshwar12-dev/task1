document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('checkout-root');

  const user = await Auth.fetchCurrentUser();
  if (!user) {
    window.location.href = '/login.html?redirect=/checkout.html';
    return;
  }

  const items = Cart.getItems();
  if (items.length === 0) {
    root.innerHTML = `
      <div class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Add items to your cart before checking out.</p>
        <a href="/products.html" class="btn btn-primary">Shop Now</a>
      </div>
    `;
    return;
  }

  const subtotal = Cart.getSubtotal();

  root.innerHTML = `
    <div class="two-col-layout">
      <div class="card">
        <h2 style="font-size: 1.2rem; margin-bottom: 16px;">Delivery Information</h2>
        <div id="checkout-alert"></div>
        <form id="checkout-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ship-name">Full Name</label>
              <input type="text" id="ship-name" class="form-control" value="${UI.escapeHtml(user.name)}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="ship-phone">Phone Number</label>
              <input type="tel" id="ship-phone" class="form-control" value="${UI.escapeHtml(user.phone || '')}" placeholder="+1 555-0199" required />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="ship-address">Street Address</label>
            <textarea id="ship-address" class="form-control" rows="2" placeholder="Apartment, street, building..." required>${UI.escapeHtml(user.address || '')}</textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ship-city">City</label>
              <input type="text" id="ship-city" class="form-control" placeholder="Austin" />
            </div>
            <div class="form-group">
              <label class="form-label" for="ship-zip">Postal Code</label>
              <input type="text" id="ship-zip" class="form-control" placeholder="78701" />
            </div>
          </div>

          <div class="alert alert-info" style="margin-top: 8px;">
            <strong>Payment Method:</strong> Cash on Delivery (Pay in cash or UPI upon delivery).
          </div>

          <button type="submit" id="place-order-btn" class="btn btn-primary btn-lg btn-block">
            Place Order (${UI.formatPrice(subtotal)})
          </button>
        </form>
      </div>

      <aside class="card">
        <h3 style="font-size: 1.15rem; margin-bottom: 14px;">Order Summary</h3>
        <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px;">
          ${items
            .map(
              (item) => `
            <div style="display: flex; justify-content: space-between; gap: 10px; font-size: 0.9rem;">
              <span>${UI.escapeHtml(item.name)} × <strong>${item.quantity}</strong></span>
              <span style="font-weight: 600;">${UI.formatPrice(item.price * item.quantity)}</span>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="summary-row">
          <span>Shipping</span>
          <span style="color: var(--success); font-weight: 600;">FREE</span>
        </div>
        <div class="summary-total">
          <span>Total Amount</span>
          <span>${UI.formatPrice(subtotal)}</span>
        </div>
      </aside>
    </div>
  `;

  const form = document.getElementById('checkout-form');
  const alertBox = document.getElementById('checkout-alert');
  const placeBtn = document.getElementById('place-order-btn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertBox.innerHTML = '';
    placeBtn.disabled = true;
    placeBtn.textContent = 'Placing order...';

    try {
      const payload = {
        products: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shippingAddress: {
          fullName: document.getElementById('ship-name').value.trim(),
          phone: document.getElementById('ship-phone').value.trim(),
          address: document.getElementById('ship-address').value.trim(),
          city: document.getElementById('ship-city').value.trim(),
          postalCode: document.getElementById('ship-zip').value.trim(),
        },
      };

      const data = await API.post('/orders', payload);
      const order = data.order;
      Cart.clear();

      root.innerHTML = `
        <div class="card" style="max-width: 640px; margin: 0 auto; text-align: center; padding: 36px;">
          <div style="font-size: 3rem; margin-bottom: 10px;">✅</div>
          <h2 style="font-size: 1.65rem; font-weight: 800; margin-bottom: 8px;">Order Confirmed!</h2>
          <p style="color: var(--text-muted); margin-bottom: 20px;">
            Thank you for shopping with NovaMart. Your Cash on Delivery order has been placed.
          </p>
          <div style="background: var(--surface-muted); border-radius: 10px; padding: 16px; margin-bottom: 22px; text-align: left;">
            <div class="summary-row"><span>Order ID</span><strong>${UI.escapeHtml(order.orderId)}</strong></div>
            <div class="summary-row"><span>Payment Method</span><strong>${UI.escapeHtml(order.paymentMethod)}</strong></div>
            <div class="summary-row"><span>Status</span><span class="status-badge status-${UI.escapeHtml(order.orderStatus)}">${UI.escapeHtml(order.orderStatus)}</span></div>
            <div class="summary-total"><span>Total Payable</span><span>${UI.formatPrice(order.totalAmount)}</span></div>
          </div>
          <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
            <a href="/orders.html" class="btn btn-dark">View My Orders</a>
            <a href="/products.html" class="btn btn-outline">Continue Shopping</a>
          </div>
        </div>
      `;
    } catch (err) {
      alertBox.innerHTML = `<div class="alert alert-error">${UI.escapeHtml(err.message)}</div>`;
      placeBtn.disabled = false;
      placeBtn.textContent = `Place Order (${UI.formatPrice(subtotal)})`;
    }
  });
});
