const UI = (() => {
  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const formatPrice = (val) => `$${Number(val || 0).toFixed(2)}`;

  const toast = (message, type = 'info') => {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  };

  const updateCartBadge = () => {
    const badge = document.getElementById('nav-cart-badge');
    if (badge) badge.textContent = Cart.getCount();
  };

  const renderHeader = async () => {
    const headerHost = document.getElementById('app-header');
    if (!headerHost) return;

    const user = await Auth.fetchCurrentUser();
    const currentPath = window.location.pathname;
    const params = new URLSearchParams(window.location.search);
    const activeCat = params.get('category') || '';
    const activeSearch = params.get('search') || '';

    const categories = [
      'Electronics',
      'Audio',
      'Wearables',
      'Fashion',
      'Home & Living',
      'Accessories',
    ];

    headerHost.innerHTML = `
      <header class="site-header">
        <div class="container navbar">
          <a href="/index.html" class="brand">
            <span class="brand-mark">N</span>
            <span>NovaMart</span>
          </a>

          <form class="nav-search" id="global-search-form">
            <input
              type="text"
              id="global-search-input"
              placeholder="Search headphones, watches, keyboards..."
              value="${escapeHtml(activeSearch)}"
            />
            <button type="submit">Search</button>
          </form>

          <button class="mobile-toggle" id="mobile-menu-btn" aria-label="Toggle Menu">☰</button>

          <nav class="nav-actions" id="nav-actions">
            <a href="/products.html" class="nav-link ${currentPath.includes('products.html') ? 'active' : ''}">Catalog</a>
            ${
              user
                ? `
                  <div class="nav-user-menu">
                    <button type="button" class="nav-user-trigger" id="user-menu-btn">
                      👤 ${escapeHtml(user.name.split(' ')[0])} ▾
                    </button>
                    <div class="nav-user-dropdown" id="user-dropdown">
                      <a href="/orders.html" class="dropdown-item">📦 My Orders &amp; Profile</a>
                      ${
                        user.role === 'admin'
                          ? `<a href="/admin.html" class="dropdown-item">🛡️ Admin Dashboard</a>`
                          : ''
                      }
                      <button type="button" class="dropdown-item danger" id="logout-btn">🚪 Sign Out</button>
                    </div>
                  </div>
                `
                : `
                  <a href="/login.html" class="nav-link ${currentPath.includes('login.html') ? 'active' : ''}">Sign In</a>
                  <a href="/register.html" class="btn btn-primary btn-sm">Register</a>
                `
            }
            <a href="/cart.html" class="cart-btn">
              🛒 Cart <span class="cart-badge" id="nav-cart-badge">${Cart.getCount()}</span>
            </a>
          </nav>
        </div>

        <div class="subnav">
          <div class="container subnav-inner">
            <a href="/products.html" class="subnav-link ${currentPath.includes('products.html') && !activeCat ? 'active' : ''}">All Products</a>
            ${categories
              .map(
                (cat) => `
                <a href="/products.html?category=${encodeURIComponent(cat)}" class="subnav-link ${activeCat === cat ? 'active' : ''}">
                  ${escapeHtml(cat)}
                </a>
              `
              )
              .join('')}
          </div>
        </div>
      </header>
    `;

    // Wire search
    const searchForm = document.getElementById('global-search-form');
    searchForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('global-search-input').value.trim();
      const target = q
        ? `/products.html?search=${encodeURIComponent(q)}`
        : '/products.html';
      window.location.href = target;
    });

    // Wire mobile toggle
    document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
      document.getElementById('nav-actions')?.classList.toggle('open');
    });

    // Wire user dropdown
    const userBtn = document.getElementById('user-menu-btn');
    const dropdown = document.getElementById('user-dropdown');
    userBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown?.classList.toggle('open');
    });
    document.addEventListener('click', () => dropdown?.classList.remove('open'));

    document.getElementById('logout-btn')?.addEventListener('click', () => {
      Auth.logout();
    });
  };

  const renderFooter = () => {
    const footerHost = document.getElementById('app-footer');
    if (!footerHost) return;
    footerHost.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div class="brand" style="margin-bottom: 10px;">
                <span class="brand-mark">N</span>
                <span>NovaMart</span>
              </div>
              <p style="font-size: 0.88rem; max-width: 280px;">
                Modern full-stack e-commerce store offering curated tech, audio, wearables, and lifestyle essentials with Cash on Delivery.
              </p>
            </div>
            <div>
              <h4>Shop</h4>
              <ul>
                <li><a href="/products.html">All Products</a></li>
                <li><a href="/products.html?category=Electronics">Electronics</a></li>
                <li><a href="/products.html?category=Audio">Audio</a></li>
                <li><a href="/products.html?category=Wearables">Wearables</a></li>
              </ul>
            </div>
            <div>
              <h4>Account</h4>
              <ul>
                <li><a href="/orders.html">My Orders</a></li>
                <li><a href="/cart.html">Shopping Cart</a></li>
                <li><a href="/login.html">Sign In</a></li>
                <li><a href="/register.html">Register</a></li>
              </ul>
            </div>
            <div>
              <h4>Support</h4>
              <ul>
                <li>Cash on Delivery Available</li>
                <li>Free Shipping Over $50</li>
                <li>support@novamart.com</li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>&copy; ${new Date().getFullYear()} NovaMart Store. All rights reserved.</span>
            <span>Built with Node.js, Express, MongoDB &amp; Vanilla JS</span>
          </div>
        </div>
      </footer>
    `;
  };

  const renderProductCard = (product) => {
    const hasDiscount = product.originalPrice && product.originalPrice > product.price;
    const discountPct = hasDiscount
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

    let stockLabel = 'In Stock';
    let stockClass = '';
    if (product.stock <= 0) {
      stockLabel = 'Out of Stock';
      stockClass = 'out';
    } else if (product.stock <= 5) {
      stockLabel = `Only ${product.stock} left`;
      stockClass = 'low';
    }

    const stars = '★'.repeat(Math.round(product.rating || 4.5)) + '☆'.repeat(5 - Math.round(product.rating || 4.5));

    return `
      <article class="product-card">
        <a href="/product-details.html?id=${encodeURIComponent(product._id)}" class="product-media">
          ${hasDiscount ? `<span class="discount-badge">-${discountPct}%</span>` : ''}
          <span class="stock-pill ${stockClass}">${stockLabel}</span>
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" onerror="this.src='/assets/products/placeholder.svg'" />
        </a>
        <div class="product-body">
          <div class="product-category">${escapeHtml(product.category)}</div>
          <a href="/product-details.html?id=${encodeURIComponent(product._id)}" class="product-title">${escapeHtml(product.name)}</a>
          <div class="product-rating">
            <span class="stars">${stars}</span>
            <span>(${product.numReviews || 0})</span>
          </div>
          <div class="product-price-row">
            <span class="price-current">${formatPrice(product.price)}</span>
            ${hasDiscount ? `<span class="price-original">${formatPrice(product.originalPrice)}</span>` : ''}
          </div>
          <div class="product-actions">
            <button
              type="button"
              class="btn btn-primary btn-sm add-to-cart-btn"
              data-product-id="${escapeHtml(product._id)}"
              ${product.stock <= 0 ? 'disabled' : ''}
            >
              ${product.stock <= 0 ? 'Sold Out' : 'Add to Cart'}
            </button>
            <a href="/product-details.html?id=${encodeURIComponent(product._id)}" class="btn btn-outline btn-sm">View</a>
          </div>
        </div>
      </article>
    `;
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    renderFooter();
  });

  window.addEventListener('cart:updated', updateCartBadge);

  return {
    escapeHtml,
    formatPrice,
    toast,
    renderProductCard,
    updateCartBadge,
  };
})();
