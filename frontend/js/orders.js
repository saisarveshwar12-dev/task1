document.addEventListener('DOMContentLoaded', async () => {
  const user = await Auth.fetchCurrentUser();
  if (!user) {
    window.location.href = '/login.html?redirect=/orders.html';
    return;
  }

  // Populate profile
  document.getElementById('prof-name').value = user.name || '';
  document.getElementById('prof-email').value = user.email || '';
  document.getElementById('prof-phone').value = user.phone || '';
  document.getElementById('prof-address').value = user.address || '';

  const profileForm = document.getElementById('profile-form');
  const profileAlert = document.getElementById('profile-alert');

  profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    profileAlert.innerHTML = '';
    try {
      await API.put('/auth/profile', {
        name: document.getElementById('prof-name').value.trim(),
        phone: document.getElementById('prof-phone').value.trim(),
        address: document.getElementById('prof-address').value.trim(),
      });
      profileAlert.innerHTML = `<div class="alert alert-success">Profile updated!</div>`;
      UI.toast('Profile saved.', 'success');
    } catch (err) {
      profileAlert.innerHTML = `<div class="alert alert-error">${UI.escapeHtml(err.message)}</div>`;
    }
  });

  // Load orders
  const ordersList = document.getElementById('orders-list');
  const modal = document.getElementById('order-modal');
  const modalTitle = document.getElementById('modal-order-id');
  const modalBody = document.getElementById('modal-order-body');

  document.getElementById('close-order-modal').addEventListener('click', () => {
    modal.classList.remove('open');
  });

  const openOrderDetails = async (id) => {
    modalTitle.textContent = 'Loading order...';
    modalBody.innerHTML = '';
    modal.classList.add('open');
    try {
      const data = await API.get(`/orders/${encodeURIComponent(id)}`);
      const o = data.order;
      modalTitle.textContent = `Order ${o.orderId}`;
      modalBody.innerHTML = `
        <div style="margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center;">
          <span style="color: var(--text-muted); font-size: 0.88rem;">${new Date(o.createdAt).toLocaleString()}</span>
          <span class="status-badge status-${UI.escapeHtml(o.orderStatus)}">${UI.escapeHtml(o.orderStatus)}</span>
        </div>
        <div style="background: var(--surface-muted); padding: 12px; border-radius: 8px; margin-bottom: 16px; font-size: 0.9rem;">
          <strong>Deliver To:</strong><br />
          ${UI.escapeHtml(o.shippingAddress.fullName)} · ${UI.escapeHtml(o.shippingAddress.phone)}<br />
          ${UI.escapeHtml(o.shippingAddress.address)}
          ${o.shippingAddress.city ? `, ${UI.escapeHtml(o.shippingAddress.city)}` : ''}
          ${o.shippingAddress.postalCode ? ` ${UI.escapeHtml(o.shippingAddress.postalCode)}` : ''}
        </div>
        <div style="display: grid; gap: 10px; margin-bottom: 16px;">
          ${o.products
            .map(
              (item) => `
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; border-bottom: 1px solid var(--border); padding-bottom: 8px;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <img src="${UI.escapeHtml(item.image)}" alt="" style="width: 44px; height: 44px; object-fit: contain; background: #f8fafc; border-radius: 6px;" onerror="this.src='/assets/products/placeholder.svg'" />
                <div>
                  <div style="font-weight: 600; font-size: 0.9rem;">${UI.escapeHtml(item.name)}</div>
                  <div style="font-size: 0.82rem; color: var(--text-muted);">${UI.formatPrice(item.price)} × ${item.quantity}</div>
                </div>
              </div>
              <strong>${UI.formatPrice(item.price * item.quantity)}</strong>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="summary-total">
          <span>Total (${UI.escapeHtml(o.paymentMethod)})</span>
          <span>${UI.formatPrice(o.totalAmount)}</span>
        </div>
      `;
    } catch (err) {
      modalBody.innerHTML = `<div class="alert alert-error">${UI.escapeHtml(err.message)}</div>`;
    }
  };

  try {
    const data = await API.get('/orders/my-orders');
    const orders = data.orders || [];

    if (orders.length === 0) {
      ordersList.innerHTML = `
        <div class="empty-state">
          <h3>No orders yet</h3>
          <p>When you place an order, it will appear here with live status updates.</p>
          <a href="/products.html" class="btn btn-primary">Start Shopping</a>
        </div>
      `;
      return;
    }

    ordersList.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${orders
              .map(
                (o) => `
              <tr>
                <td><strong>${UI.escapeHtml(o.orderId)}</strong></td>
                <td>${new Date(o.createdAt).toLocaleDateString()}</td>
                <td>${o.products.reduce((s, p) => s + p.quantity, 0)} item(s)</td>
                <td><strong>${UI.formatPrice(o.totalAmount)}</strong></td>
                <td><span class="status-badge status-${UI.escapeHtml(o.orderStatus)}">${UI.escapeHtml(o.orderStatus)}</span></td>
                <td><button type="button" class="btn btn-outline btn-sm view-order-btn" data-id="${UI.escapeHtml(o._id)}">Details</button></td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    ordersList.querySelectorAll('.view-order-btn').forEach((btn) => {
      btn.addEventListener('click', () => openOrderDetails(btn.dataset.id));
    });
  } catch (err) {
    ordersList.innerHTML = `<div class="alert alert-error">${UI.escapeHtml(err.message)}</div>`;
  }
});
