document.addEventListener('DOMContentLoaded', async () => {
  const user = await Auth.fetchCurrentUser();
  if (!user) {
    window.location.href = '/login.html?redirect=/admin.html';
    return;
  }
  if (user.role !== 'admin') {
    document.querySelector('main .container').innerHTML = `
      <div class="empty-state">
        <h3>Access Denied</h3>
        <p>You need administrator privileges to view this dashboard.</p>
        <a href="/index.html" class="btn btn-dark">Return Home</a>
      </div>
    `;
    return;
  }

  // Tabs
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabProducts = document.getElementById('tab-products');
  const tabOrders = document.getElementById('tab-orders');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.tab;
      tabProducts.style.display = target === 'products' ? 'block' : 'none';
      tabOrders.style.display = target === 'orders' ? 'block' : 'none';
    });
  });

  // Modal controls
  const modal = document.getElementById('product-modal');
  const modalTitle = document.getElementById('product-modal-title');
  const modalAlert = document.getElementById('product-modal-alert');
  const form = document.getElementById('product-form');

  const openModal = (product = null) => {
    modalAlert.innerHTML = '';
    if (product) {
      modalTitle.textContent = 'Edit Product';
      document.getElementById('prod-id').value = product._id;
      document.getElementById('prod-name').value = product.name;
      document.getElementById('prod-desc').value = product.description;
      document.getElementById('prod-price').value = product.price;
      document.getElementById('prod-orig-price').value = product.originalPrice || '';
      document.getElementById('prod-category').value = product.category;
      document.getElementById('prod-stock').value = product.stock;
      document.getElementById('prod-image').value = product.image;
      document.getElementById('prod-featured').checked = Boolean(product.featured);
    } else {
      modalTitle.textContent = 'Add New Product';
      form.reset();
      document.getElementById('prod-id').value = '';
      document.getElementById('prod-image').value = '/assets/products/placeholder.svg';
    }
    modal.classList.add('open');
  };

  document.getElementById('open-add-product-btn').addEventListener('click', () => openModal());
  document.getElementById('close-product-modal').addEventListener('click', () => {
    modal.classList.remove('open');
  });

  let productsCache = [];
  let ordersCache = [];

  const refreshStats = () => {
    document.getElementById('stat-products').textContent = productsCache.length;
    document.getElementById('stat-low-stock').textContent = productsCache.filter((p) => p.stock <= 5).length;
    document.getElementById('stat-orders').textContent = ordersCache.length;
    const revenue = ordersCache
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    document.getElementById('stat-revenue').textContent = UI.formatPrice(revenue);
  };

  const loadProducts = async () => {
    const tbody = document.getElementById('admin-products-tbody');
    try {
      const data = await API.get('/products');
      productsCache = data.products || [];
      refreshStats();

      if (productsCache.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No products in catalog.</td></tr>';
        return;
      }

      tbody.innerHTML = productsCache
        .map(
          (p) => `
        <tr>
          <td>
            <div style="display: flex; align-items: center; gap: 10px;">
              <img src="${UI.escapeHtml(p.image)}" alt="" style="width: 40px; height: 40px; object-fit: contain; background: #f8fafc; border-radius: 6px;" onerror="this.src='/assets/products/placeholder.svg'" />
              <strong>${UI.escapeHtml(p.name)}</strong>
            </div>
          </td>
          <td>${UI.escapeHtml(p.category)}</td>
          <td>${UI.formatPrice(p.price)}</td>
          <td>
            <span class="status-badge ${p.stock <= 0 ? 'status-Cancelled' : p.stock <= 5 ? 'status-Pending' : 'status-Delivered'}">
              ${p.stock}
            </span>
          </td>
          <td>${p.featured ? 'Yes' : 'No'}</td>
          <td>
            <div style="display: flex; gap: 6px;">
              <button type="button" class="btn btn-outline btn-sm edit-prod-btn" data-id="${UI.escapeHtml(p._id)}">Edit</button>
              <button type="button" class="btn btn-danger btn-sm del-prod-btn" data-id="${UI.escapeHtml(p._id)}">Delete</button>
            </div>
          </td>
        </tr>
      `
        )
        .join('');

      tbody.querySelectorAll('.edit-prod-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const prod = productsCache.find((p) => p._id === btn.dataset.id);
          if (prod) openModal(prod);
        });
      });

      tbody.querySelectorAll('.del-prod-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Are you sure you want to delete this product?')) return;
          try {
            await API.delete(`/products/${encodeURIComponent(btn.dataset.id)}`);
            UI.toast('Product deleted.', 'success');
            loadProducts();
          } catch (err) {
            UI.toast(err.message, 'error');
          }
        });
      });
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="6" style="color: var(--danger);">${UI.escapeHtml(err.message)}</td></tr>`;
    }
  };

  const loadOrders = async () => {
    const tbody = document.getElementById('admin-orders-tbody');
    try {
      const data = await API.get('/orders');
      ordersCache = data.orders || [];
      refreshStats();

      if (ordersCache.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7">No customer orders yet.</td></tr>';
        return;
      }

      const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

      tbody.innerHTML = ordersCache
        .map(
          (o) => `
        <tr>
          <td><strong>${UI.escapeHtml(o.orderId)}</strong></td>
          <td>
            ${UI.escapeHtml(o.shippingAddress?.fullName || o.userId?.name || 'Customer')}<br />
            <span style="font-size: 0.78rem; color: var(--text-muted);">${UI.escapeHtml(o.userId?.email || '')}</span>
          </td>
          <td>${o.products.reduce((s, p) => s + p.quantity, 0)}</td>
          <td><strong>${UI.formatPrice(o.totalAmount)}</strong></td>
          <td>${new Date(o.createdAt).toLocaleDateString()}</td>
          <td><span class="status-badge status-${UI.escapeHtml(o.orderStatus)}">${UI.escapeHtml(o.orderStatus)}</span></td>
          <td>
            <select class="form-control order-status-select" data-id="${UI.escapeHtml(o._id)}" style="padding: 5px 8px; width: auto;">
              ${statuses
                .map(
                  (st) =>
                    `<option value="${st}" ${o.orderStatus === st ? 'selected' : ''}>${st}</option>`
                )
                .join('')}
            </select>
          </td>
        </tr>
      `
        )
        .join('');

      tbody.querySelectorAll('.order-status-select').forEach((sel) => {
        sel.addEventListener('change', async () => {
          try {
            await API.put(`/orders/${encodeURIComponent(sel.dataset.id)}/status`, {
              orderStatus: sel.value,
            });
            UI.toast(`Order status updated to ${sel.value}.`, 'success');
            loadOrders();
            loadProducts(); // in case Cancelled restored stock
          } catch (err) {
            UI.toast(err.message, 'error');
            loadOrders();
          }
        });
      });
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="7" style="color: var(--danger);">${UI.escapeHtml(err.message)}</td></tr>`;
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    modalAlert.innerHTML = '';

    const id = document.getElementById('prod-id').value;
    const origVal = document.getElementById('prod-orig-price').value;

    const payload = {
      name: document.getElementById('prod-name').value.trim(),
      description: document.getElementById('prod-desc').value.trim(),
      price: Number(document.getElementById('prod-price').value),
      originalPrice: origVal ? Number(origVal) : null,
      category: document.getElementById('prod-category').value,
      stock: parseInt(document.getElementById('prod-stock').value, 10),
      image: document.getElementById('prod-image').value.trim(),
      featured: document.getElementById('prod-featured').checked,
    };

    try {
      if (id) {
        await API.put(`/products/${encodeURIComponent(id)}`, payload);
        UI.toast('Product updated!', 'success');
      } else {
        await API.post('/products', payload);
        UI.toast('Product created!', 'success');
      }
      modal.classList.remove('open');
      loadProducts();
    } catch (err) {
      modalAlert.innerHTML = `<div class="alert alert-error">${UI.escapeHtml(err.message)}</div>`;
    }
  });

  await Promise.all([loadProducts(), loadOrders()]);
});
