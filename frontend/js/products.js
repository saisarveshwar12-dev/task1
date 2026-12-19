document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('products-container');
  const heading = document.getElementById('catalog-heading');
  const countEl = document.getElementById('catalog-count');
  const summaryEl = document.getElementById('results-summary');

  const searchInput = document.getElementById('filter-search');
  const categorySelect = document.getElementById('filter-category');
  const minPriceInput = document.getElementById('filter-min-price');
  const maxPriceInput = document.getElementById('filter-max-price');
  const inStockCheck = document.getElementById('filter-instock');
  const sortSelect = document.getElementById('sort-select');

  const params = new URLSearchParams(window.location.search);
  if (params.get('search')) searchInput.value = params.get('search');
  if (params.get('category')) categorySelect.value = params.get('category');

  const loadProducts = async () => {
    container.innerHTML = '<div class="card" style="grid-column: 1 / -1;">Loading products...</div>';

    const query = new URLSearchParams();
    if (searchInput.value.trim()) query.set('search', searchInput.value.trim());
    if (categorySelect.value && categorySelect.value !== 'All') {
      query.set('category', categorySelect.value);
    }
    if (minPriceInput.value) query.set('minPrice', minPriceInput.value);
    if (maxPriceInput.value) query.set('maxPrice', maxPriceInput.value);
    if (inStockCheck.checked) query.set('inStock', 'true');
    if (sortSelect.value) query.set('sort', sortSelect.value);

    heading.textContent =
      categorySelect.value && categorySelect.value !== 'All'
        ? categorySelect.value
        : searchInput.value.trim()
        ? `Search: "${searchInput.value.trim()}"`
        : 'All Products';

    try {
      const data = await API.get(`/products?${query.toString()}`);
      const products = data.products || [];
      countEl.textContent = `${products.length} product${products.length === 1 ? '' : 's'} available`;
      summaryEl.textContent = `Showing ${products.length} result${products.length === 1 ? '' : 's'}`;

      if (products.length === 0) {
        container.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <h3>No matching products found</h3>
            <p>Try adjusting your search query or clearing some filters.</p>
            <button type="button" class="btn btn-outline" id="clear-empty-btn">Reset Filters</button>
          </div>
        `;
        document.getElementById('clear-empty-btn')?.addEventListener('click', resetFilters);
        return;
      }

      container.innerHTML = products.map(UI.renderProductCard).join('');
      container.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const product = products.find((p) => p._id === btn.dataset.productId);
          if (product) Cart.addItem(product, 1);
        });
      });
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error" style="grid-column: 1 / -1;">${UI.escapeHtml(err.message)}</div>`;
    }
  };

  const resetFilters = () => {
    searchInput.value = '';
    categorySelect.value = 'All';
    minPriceInput.value = '';
    maxPriceInput.value = '';
    inStockCheck.checked = false;
    sortSelect.value = 'newest';
    window.history.replaceState({}, '', '/products.html');
    loadProducts();
  };

  document.getElementById('apply-filters-btn').addEventListener('click', loadProducts);
  document.getElementById('reset-filters-btn').addEventListener('click', resetFilters);
  sortSelect.addEventListener('change', loadProducts);
  categorySelect.addEventListener('change', loadProducts);
  inStockCheck.addEventListener('change', loadProducts);
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loadProducts();
  });

  loadProducts();
});
