document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('cart-root');

  const renderCart = () => {
    const items = Cart.getItems();

    if (items.length === 0) {
      root.innerHTML = `
        <div class="empty-state">
          <h3>Your shopping cart is empty</h3>
          <p>Explore our catalog to add electronics, audio gear, and lifestyle essentials.</p>
          <a href="/products.html" class="btn btn-primary">Browse Products</a>
        </div>
      `;
      return;
    }

    const subtotal = Cart.getSubtotal();
    const shipping = subtotal >= 50 ? 0 : 0; // Free shipping / COD
    const total = Number((subtotal + shipping).toFixed(2));

    root.innerHTML = `
      <div class="two-col-layout">
        <div class="card">
          ${items
            .map(
              (item) => `
            <div class="cart-item">
              <img src="${UI.escapeHtml(item.image)}" alt="${UI.escapeHtml(item.name)}" onerror="this.src='/assets/products/placeholder.svg'" />
              <div>
                <a href="/product-details.html?id=${encodeURIComponent(item.productId)}" style="font-weight: 700; display: block; margin-bottom: 4px;">
                  ${UI.escapeHtml(item.name)}
                </a>
                <div style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 8px;">
                  ${UI.formatPrice(item.price)} each · ${item.stock} in stock
                </div>
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div class="qty-control">
                    <button type="button" class="cart-dec" data-id="${UI.escapeHtml(item.productId)}">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" class="cart-inc" data-id="${UI.escapeHtml(item.productId)}">+</button>
                  </div>
                  <button type="button" class="btn btn-outline btn-sm cart-remove" data-id="${UI.escapeHtml(item.productId)}" style="color: var(--danger);">
                    Remove
                  </button>
                </div>
              </div>
              <div style="font-weight: 800; font-size: 1.05rem;">
                ${UI.formatPrice(item.price * item.quantity)}
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        <aside class="card">
          <h3 style="font-size: 1.15rem; margin-bottom: 16px;">Order Summary</h3>
          <div class="summary-row">
            <span>Subtotal (${Cart.getCount()} items)</span>
            <span>${UI.formatPrice(subtotal)}</span>
          </div>
          <div class="summary-row">
            <span>Delivery (Cash on Delivery)</span>
            <span style="color: var(--success); font-weight: 600;">FREE</span>
          </div>
          <div class="summary-total">
            <span>Total</span>
            <span>${UI.formatPrice(total)}</span>
          </div>
          <button type="button" id="proceed-checkout-btn" class="btn btn-primary btn-lg btn-block" style="margin-top: 18px;">
            Proceed to Checkout →
          </button>
          <a href="/products.html" class="btn btn-outline btn-block" style="margin-top: 10px;">
            Continue Shopping
          </a>
        </aside>
      </div>
    `;

    root.querySelectorAll('.cart-dec').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = Cart.getItems().find((i) => i.productId === btn.dataset.id);
        if (item) Cart.updateQuantity(item.productId, item.quantity - 1);
      });
    });

    root.querySelectorAll('.cart-inc').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = Cart.getItems().find((i) => i.productId === btn.dataset.id);
        if (item) Cart.updateQuantity(item.productId, item.quantity + 1);
      });
    });

    root.querySelectorAll('.cart-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        Cart.removeItem(btn.dataset.id);
        UI.toast('Item removed from cart.');
      });
    });

    document.getElementById('proceed-checkout-btn')?.addEventListener('click', () => {
      if (!Auth.isLoggedIn()) {
        window.location.href = '/login.html?redirect=/checkout.html';
      } else {
        window.location.href = '/checkout.html';
      }
    });
  };

  window.addEventListener('cart:updated', renderCart);
  renderCart();
});
