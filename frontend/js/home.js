document.addEventListener('DOMContentLoaded', async () => {
  const featuredContainer = document.getElementById('featured-products');
  const heroShowcase = document.getElementById('hero-showcase');

  try {
    const data = await API.get('/products?featured=true');
    const products = data.products || [];

    if (heroShowcase) {
      const top4 = products.slice(0, 4);
      heroShowcase.innerHTML = top4
        .map(
          (p) => `
          <a href="/product-details.html?id=${encodeURIComponent(p._id)}" class="hero-mini-card">
            <img src="${UI.escapeHtml(p.image)}" alt="${UI.escapeHtml(p.name)}" onerror="this.src='/assets/products/placeholder.svg'" />
            <h4>${UI.escapeHtml(p.name)}</h4>
            <span>${UI.formatPrice(p.price)}</span>
          </a>
        `
        )
        .join('');
    }

    if (featuredContainer) {
      if (products.length === 0) {
        featuredContainer.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><h3>No featured products yet</h3><p>Check back soon or explore the full catalog.</p></div>`;
      } else {
        featuredContainer.innerHTML = products.map(UI.renderProductCard).join('');
        featuredContainer.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const product = products.find((p) => p._id === btn.dataset.productId);
            if (product) Cart.addItem(product, 1);
          });
        });
      }
    }
  } catch (err) {
    if (featuredContainer) {
      featuredContainer.innerHTML = `<div class="alert alert-error" style="grid-column: 1 / -1;">Unable to load products: ${UI.escapeHtml(err.message)}</div>`;
    }
  }
});
