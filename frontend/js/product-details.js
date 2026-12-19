document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('product-details-root');
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  if (!productId) {
    root.innerHTML = `<div class="alert alert-error">No product ID specified.</div>`;
    return;
  }

  try {
    const data = await API.get(`/products/${encodeURIComponent(productId)}`);
    const product = data.product;
    document.title = `${product.name} — NovaMart`;

    const hasDiscount = product.originalPrice && product.originalPrice > product.price;
    const discountPct = hasDiscount
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

    let qty = 1;

    root.innerHTML = `
      <div class="details-grid">
        <div class="details-image-box">
          <img src="${UI.escapeHtml(product.image)}" alt="${UI.escapeHtml(product.name)}" onerror="this.src='/assets/products/placeholder.svg'" />
        </div>
        <div>
          <div class="product-category">${UI.escapeHtml(product.category)}</div>
          <h1 style="font-size: 1.8rem; font-weight: 800; line-height: 1.2; margin-bottom: 10px;">
            ${UI.escapeHtml(product.name)}
          </h1>

          <div class="product-rating" style="margin-bottom: 16px;">
            <span class="stars">${'★'.repeat(Math.round(product.rating || 4.5))}</span>
            <span>${(product.rating || 4.5).toFixed(1)} · ${product.numReviews || 0} reviews</span>
          </div>

          <div class="product-price-row" style="margin-bottom: 16px;">
            <span class="price-current" style="font-size: 2rem;">${UI.formatPrice(product.price)}</span>
            ${hasDiscount ? `<span class="price-original" style="font-size: 1.1rem;">${UI.formatPrice(product.originalPrice)}</span>` : ''}
            ${hasDiscount ? `<span class="status-badge status-Cancelled">Save ${discountPct}%</span>` : ''}
          </div>

          <div style="margin-bottom: 18px;">
            ${
              product.stock > 0
                ? `<span class="status-badge status-Delivered">In Stock (${product.stock} units available)</span>`
                : `<span class="status-badge status-Cancelled">Currently Out of Stock</span>`
            }
          </div>

          <p style="color: var(--text-muted); margin-bottom: 24px; line-height: 1.7;">
            ${UI.escapeHtml(product.description)}
          </p>

          <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 22px;">
            <span style="font-weight: 600; font-size: 0.92rem;">Quantity:</span>
            <div class="qty-control">
              <button type="button" id="qty-dec" ${product.stock <= 0 ? 'disabled' : ''}>−</button>
              <span id="qty-val">1</span>
              <button type="button" id="qty-inc" ${product.stock <= 0 ? 'disabled' : ''}>+</button>
            </div>
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 12px;">
            <button type="button" id="add-cart-btn" class="btn btn-primary btn-lg" ${product.stock <= 0 ? 'disabled' : ''}>
              🛒 Add to Cart
            </button>
            <button type="button" id="buy-now-btn" class="btn btn-dark btn-lg" ${product.stock <= 0 ? 'disabled' : ''}>
              ⚡ Buy Now
            </button>
          </div>

          <div style="margin-top: 24px; padding-top: 18px; border-top: 1px solid var(--border); font-size: 0.88rem; color: var(--text-muted); display: grid; gap: 6px;">
            <div>✓ Cash on Delivery available</div>
            <div>✓ Free standard shipping on orders over $50</div>
            <div>✓ 7-day hassle-free return policy</div>
          </div>
        </div>
      </div>
    `;

    const qtyVal = document.getElementById('qty-val');
    document.getElementById('qty-dec')?.addEventListener('click', () => {
      if (qty > 1) {
        qty--;
        qtyVal.textContent = qty;
      }
    });
    document.getElementById('qty-inc')?.addEventListener('click', () => {
      if (qty < product.stock) {
        qty++;
        qtyVal.textContent = qty;
      } else {
        UI.toast(`Maximum available stock is ${product.stock}.`, 'error');
      }
    });

    document.getElementById('add-cart-btn')?.addEventListener('click', () => {
      Cart.addItem(product, qty);
    });

    document.getElementById('buy-now-btn')?.addEventListener('click', () => {
      const added = Cart.addItem(product, qty);
      if (added) {
        window.location.href = '/checkout.html';
      }
    });
  } catch (err) {
    root.innerHTML = `<div class="alert alert-error">${UI.escapeHtml(err.message)}</div>`;
  }
});
