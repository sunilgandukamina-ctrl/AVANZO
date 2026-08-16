// =========================================================================
// AVANZO STREETWEAR — ADMIN CONTROL CENTER ENGINE
// =========================================================================

(function () {
  'use strict';

  const state = {
    token: sessionStorage.getItem('avanzo_admin_token') || null,
    activeTab: 'overview',
    stats: null,
    products: [],
    orders: [],
    coupons: [],
    subscribers: [],
    settings: {},
    editingProductId: null
  };

  const API_BASE = '/api/admin';

  // Custom fetch helper with admin authentication header
  async function adminFetch(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      'x-admin-token': state.token || 'avanzo_authenticated_session',
      ...(options.headers || {})
    };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
      });
      return await res.json();
    } catch (err) {
      console.error(`Admin API Error [${endpoint}]:`, err);
      showAdminToast('Error connecting to Admin Drop API', 'error');
      return { success: false, error: err.message };
    }
  }

  // Toast System
  function showAdminToast(message, type = 'info') {
    const existing = document.getElementById('admin-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'admin-toast';
    const bgClass = type === 'error' ? 'bg-primary' : (type === 'success' ? 'bg-accent-green text-black' : 'bg-neutral-800 text-white');
    toast.className = `fixed bottom-6 right-6 z-[9999] ${bgClass} px-5 py-3 font-mono font-black text-xs uppercase tracking-wider border-2 border-black brutalist-shadow-yellow transition-all duration-300 transform translate-y-0 flex items-center gap-3`;
    toast.innerHTML = `
      <span class="material-symbols-outlined text-lg">${type === 'error' ? 'warning' : 'verified'}</span>
      <span>${message}</span>
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-3');
      setTimeout(() => toast.remove(), 350);
    }, 3500);
  }

  // -------------------------------------------------------------------------
  // 1. Authentication
  // -------------------------------------------------------------------------
  function checkAuth() {
    const gate = document.getElementById('auth-gate-modal');
    if (!state.token) {
      gate?.classList.remove('hidden');
    } else {
      gate?.classList.add('hidden');
      loadAllAdminData();
    }
  }

  async function handleLogin(pin) {
    const errorMsg = document.getElementById('auth-error-msg');
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin })
    });

    const data = await res.json();
    if (data.success && data.token) {
      state.token = data.token;
      sessionStorage.setItem('avanzo_admin_token', data.token);
      document.getElementById('auth-gate-modal')?.classList.add('hidden');
      showAdminToast('Vault Command Access Granted ⚡', 'success');
      loadAllAdminData();
    } else {
      if (errorMsg) {
        errorMsg.innerText = data.error || 'Invalid Security Key';
        errorMsg.classList.remove('hidden');
      }
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('avanzo_admin_token');
    state.token = null;
    document.getElementById('auth-gate-modal')?.classList.remove('hidden');
  }

  // -------------------------------------------------------------------------
  // 2. Tab Navigation
  // -------------------------------------------------------------------------
  window.switchAdminTab = function (tabName) {
    state.activeTab = tabName;
    
    // Switch Panels
    document.querySelectorAll('.admin-panel').forEach(p => p.classList.add('hidden'));
    document.getElementById(`panel-${tabName}`)?.classList.remove('hidden');

    // Update Nav Buttons
    document.querySelectorAll('.admin-nav-tab').forEach(tab => {
      if (tab.dataset.tab === tabName) {
        tab.className = 'admin-nav-tab w-full flex items-center gap-3 px-4 py-3 text-left transition-colors bg-primary text-white border-l-4 border-accent-yellow';
      } else {
        tab.className = 'admin-nav-tab w-full flex items-center gap-3 px-4 py-3 text-left transition-colors text-neutral-400 hover:text-white hover:bg-neutral-900';
      }
    });

    // Update Title
    const titles = {
      overview: 'EXECUTIVE DASHBOARD // OVERVIEW',
      products: 'PRODUCT CATALOG & VAULT INVENTORY',
      orders: 'ORDERS DISPATCH & FULFILLMENT QUEUE',
      coupons: 'PROMOTIONS & DISCOUNT CODES',
      subscribers: 'VIP SYNDICATE MEMBER DATABASE',
      settings: 'LIVE STOREFRONT PARAMETERS & ANNOUNCEMENTS'
    };
    const titleEl = document.getElementById('admin-active-title');
    if (titleEl) titleEl.innerText = titles[tabName] || 'ADMIN COMMAND';

    // Refresh Tab Data
    if (tabName === 'overview') loadOverviewStats();
    if (tabName === 'products') loadProductsTable();
    if (tabName === 'orders') loadOrdersTable();
    if (tabName === 'coupons') loadCouponsTable();
    if (tabName === 'subscribers') loadSubscribersTable();
    if (tabName === 'settings') loadSettingsForm();
  };

  // -------------------------------------------------------------------------
  // 3. Tab 1: Overview & Stats
  // -------------------------------------------------------------------------
  async function loadOverviewStats() {
    const res = await adminFetch('/stats');
    if (res.success && res.data) {
      state.stats = res.data;
      
      document.getElementById('stat-revenue').innerText = `₹${res.data.totalRevenue.toLocaleString('en-IN')}`;
      document.getElementById('stat-orders').innerText = res.data.totalOrders;
      document.getElementById('stat-products').innerText = res.data.totalProducts;
      document.getElementById('stat-aov').innerText = `₹${res.data.averageOrderValue.toLocaleString('en-IN')}`;
      document.getElementById('stat-subscribers').innerText = res.data.totalSubscribers;

      // Low Stock Alert
      const lowStockMsg = document.getElementById('low-stock-msg');
      if (lowStockMsg) {
        lowStockMsg.innerText = res.data.lowStockCount > 0 
          ? `⚠️ ${res.data.lowStockCount} items currently running low on stock!` 
          : 'All vault drops well stocked.';
      }

      // Recent Orders Stream
      const container = document.getElementById('overview-recent-orders-container');
      if (container) {
        if (!res.data.recentOrders || res.data.recentOrders.length === 0) {
          container.innerHTML = `<p class="font-mono text-xs text-neutral-500 py-4">No recent orders in this drop.</p>`;
          return;
        }

        container.innerHTML = res.data.recentOrders.map(order => `
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 bg-surface-input border border-neutral-800 font-mono text-xs gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-primary font-black">${order.id}</span>
                <span class="bg-neutral-800 text-neutral-300 px-2 py-0.5 text-[10px] font-bold uppercase">${order.status}</span>
              </div>
              <p class="text-neutral-400 text-[11px] mt-0.5">${order.customer_name} • ${order.customer_email}</p>
            </div>

            <div class="flex items-center gap-4">
              <span class="font-black text-sm text-white">₹${order.total_amount.toLocaleString('en-IN')}</span>
              <button onclick="openInvoiceModal('${order.id}');" class="bg-neutral-800 hover:bg-white hover:text-black text-neutral-300 px-3 py-1.5 text-[10px] font-bold uppercase border border-neutral-700 transition-colors">
                PACKING SLIP
              </button>
            </div>
          </div>
        `).join('');
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. Tab 2: Products CRUD
  // -------------------------------------------------------------------------
  async function loadProductsTable() {
    const res = await adminFetch('/products');
    if (res.success && res.data) {
      state.products = res.data;
      renderProductsTable();
    }
  }

  function renderProductsTable() {
    const tbody = document.getElementById('admin-products-table-body');
    const searchVal = document.getElementById('product-search-input')?.value.trim().toLowerCase() || '';
    const catVal = document.getElementById('product-category-filter')?.value || 'ALL';

    if (!tbody) return;

    const filtered = state.products.filter(p => {
      if (catVal !== 'ALL' && p.category !== catVal) return false;
      if (searchVal && !p.name.toLowerCase().includes(searchVal) && !(p.wash && p.wash.toLowerCase().includes(searchVal))) return false;
      return true;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="p-8 text-center text-neutral-500 font-mono">No products match applied filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(p => `
      <tr class="hover:bg-neutral-900/60 transition-colors">
        <td class="p-3.5 flex items-center gap-3">
          <img src="${p.image_url}" alt="${p.name}" class="w-10 h-12 object-cover border border-neutral-700 flex-shrink-0"/>
          <div>
            <strong class="text-white block font-display text-xs uppercase">${p.name}</strong>
            <span class="text-[10px] text-neutral-500">${p.wash || ''} // ${p.fit || ''}</span>
          </div>
        </td>
        <td class="p-3.5 font-bold uppercase text-neutral-400">${p.category}</td>
        <td class="p-3.5 font-black text-white">₹${p.price.toLocaleString('en-IN')}</td>
        <td class="p-3.5 text-neutral-500">${p.original_price ? '₹' + p.original_price.toLocaleString('en-IN') : '-'}</td>
        <td class="p-3.5">
          <span class="px-2 py-0.5 font-bold text-[10px] ${p.stock_quantity < 25 ? 'bg-red-950 text-primary border border-primary' : 'bg-neutral-800 text-neutral-300'}">
            ${p.stock_quantity} IN STOCK
          </span>
        </td>
        <td class="p-3.5">
          <span class="bg-neutral-900 text-accent-yellow px-2 py-0.5 text-[10px] font-bold uppercase border border-neutral-700">
            ${p.tag || 'DROP'}
          </span>
        </td>
        <td class="p-3.5 text-right space-x-2">
          <button onclick="openEditProductModal(${p.id});" class="bg-neutral-800 hover:bg-white hover:text-black text-white px-2.5 py-1 text-[10px] font-black uppercase border border-neutral-700 transition-colors">
            EDIT
          </button>
          <button onclick="deleteProductPrompt(${p.id});" class="bg-red-950/60 hover:bg-primary text-primary hover:text-white px-2.5 py-1 text-[10px] font-black uppercase border border-primary transition-colors">
            DELETE
          </button>
        </td>
      </tr>
    `).join('');
  }

  window.openCreateProductModal = function () {
    state.editingProductId = null;
    document.getElementById('product-crud-modal-title').innerText = 'ADD NEW PRODUCT SPECIMEN';
    document.getElementById('crud-product-id').value = '';
    document.getElementById('crud-name').value = '';
    document.getElementById('crud-category').value = 'JEANS';
    document.getElementById('crud-price').value = '';
    document.getElementById('crud-original-price').value = '';
    document.getElementById('crud-stock').value = '50';
    document.getElementById('crud-wash').value = '';
    document.getElementById('crud-fit').value = '';
    document.getElementById('crud-image-url').value = '/assets/images/jeans-vintage-indigo.jpg';
    document.getElementById('crud-sizes').value = '28, 30, 32, 34, 36';
    document.getElementById('crud-tag').value = 'LIMITED DROP';
    document.getElementById('crud-description').value = '';

    const backdrop = document.getElementById('product-crud-modal-backdrop');
    const dialog = document.getElementById('product-crud-modal-dialog');
    backdrop?.classList.remove('opacity-0', 'pointer-events-none');
    dialog?.classList.remove('scale-95');
  };

  window.openEditProductModal = function (id) {
    const p = state.products.find(item => item.id === Number(id));
    if (!p) return;

    state.editingProductId = p.id;
    document.getElementById('product-crud-modal-title').innerText = `EDIT SPECIMEN #${p.id} // ${p.name}`;
    document.getElementById('crud-product-id').value = p.id;
    document.getElementById('crud-name').value = p.name || '';
    document.getElementById('crud-category').value = p.category || 'JEANS';
    document.getElementById('crud-price').value = p.price || '';
    document.getElementById('crud-original-price').value = p.original_price || '';
    document.getElementById('crud-stock').value = p.stock_quantity || 50;
    document.getElementById('crud-wash').value = p.wash || '';
    document.getElementById('crud-fit').value = p.fit || '';
    document.getElementById('crud-image-url').value = p.image_url || '';
    document.getElementById('crud-sizes').value = Array.isArray(p.available_sizes) ? p.available_sizes.join(', ') : (p.available_sizes || '');
    document.getElementById('crud-tag').value = p.tag || '';
    document.getElementById('crud-description').value = p.description || '';

    const backdrop = document.getElementById('product-crud-modal-backdrop');
    const dialog = document.getElementById('product-crud-modal-dialog');
    backdrop?.classList.remove('opacity-0', 'pointer-events-none');
    dialog?.classList.remove('scale-95');
  };

  window.closeProductCrudModal = function () {
    const backdrop = document.getElementById('product-crud-modal-backdrop');
    const dialog = document.getElementById('product-crud-modal-dialog');
    backdrop?.classList.add('opacity-0', 'pointer-events-none');
    dialog?.classList.add('scale-95');
  };

  window.deleteProductPrompt = async function (id) {
    if (!confirm(`Are you sure you want to purge product #${id} from the vault?`)) return;
    const res = await adminFetch(`/products/${id}`, { method: 'DELETE' });
    if (res.success) {
      showAdminToast('Product purged from Vault', 'info');
      await loadProductsTable();
      loadOverviewStats();
    }
  };

  // -------------------------------------------------------------------------
  // 5. Tab 3: Orders Management & Status Transitions
  // -------------------------------------------------------------------------
  async function loadOrdersTable() {
    const res = await adminFetch('/orders');
    if (res.success && res.data) {
      state.orders = res.data;
      renderOrdersTable();
    }
  }

  function renderOrdersTable() {
    const tbody = document.getElementById('admin-orders-table-body');
    const searchVal = document.getElementById('order-search-input')?.value.trim().toLowerCase() || '';
    const statusVal = document.getElementById('order-status-filter')?.value || 'ALL';

    if (!tbody) return;

    const filtered = state.orders.filter(o => {
      if (statusVal !== 'ALL' && o.status !== statusVal) return false;
      if (searchVal) {
        const matches = (o.id && o.id.toLowerCase().includes(searchVal)) ||
                        (o.customer_name && o.customer_name.toLowerCase().includes(searchVal)) ||
                        (o.shipping_address && o.shipping_address.toLowerCase().includes(searchVal));
        if (!matches) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="p-8 text-center text-neutral-500 font-mono">No orders match criteria.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(o => {
      const items = Array.isArray(o.items) ? o.items : [];
      const itemsList = items.map(i => `${i.quantity}x ${i.name} (${i.size})`).join(', ') || 'Drop items';

      return `
        <tr class="hover:bg-neutral-900/60 transition-colors">
          <td class="p-3.5">
            <strong class="text-primary font-black block">${o.id}</strong>
            <span class="text-[10px] text-neutral-500">${new Date(o.created_at || Date.now()).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
          </td>
          <td class="p-3.5">
            <strong class="text-white block">${o.customer_name}</strong>
            <span class="text-[10px] text-neutral-400 block">${o.customer_email}</span>
            <span class="text-[10px] text-neutral-500 block line-clamp-1 max-w-xs">${o.shipping_address}</span>
          </td>
          <td class="p-3.5 text-neutral-300 text-[11px] max-w-xs">
            <span class="line-clamp-2">${itemsList}</span>
          </td>
          <td class="p-3.5 font-black text-white">₹${Number(o.total_amount).toLocaleString('en-IN')}</td>
          <td class="p-3.5 font-bold uppercase text-accent-yellow text-[11px]">${o.payment_method || 'UPI'}</td>
          <td class="p-3.5">
            <select 
              onchange="updateOrderStatusLive('${o.id}', this.value);" 
              class="bg-surface-input border border-neutral-700 text-white font-mono text-[10px] font-black uppercase px-2 py-1 focus:border-primary"
            >
              <option value="confirmed" ${o.status === 'confirmed' ? 'selected' : ''}>CONFIRMED</option>
              <option value="packed" ${o.status === 'packed' ? 'selected' : ''}>PACKED</option>
              <option value="shipped" ${o.status === 'shipped' ? 'selected' : ''}>SHIPPED</option>
              <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''}>DELIVERED</option>
              <option value="cancelled" ${o.status === 'cancelled' ? 'selected' : ''}>CANCELLED</option>
            </select>
          </td>
          <td class="p-3.5 text-right space-x-2">
            <button onclick="openInvoiceModal('${o.id}');" class="bg-neutral-800 hover:bg-white hover:text-black text-neutral-300 px-2.5 py-1 text-[10px] font-black uppercase border border-neutral-700 transition-colors" title="Print Packing Slip">
              SLIP 🖨️
            </button>
            <button onclick="deleteOrderPrompt('${o.id}');" class="text-neutral-500 hover:text-primary transition-colors p-1" title="Delete Order">
              <span class="material-symbols-outlined text-sm">delete</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  window.updateOrderStatusLive = async function (orderId, newStatus) {
    const res = await adminFetch(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status: newStatus })
    });
    if (res.success) {
      showAdminToast(`Order #${orderId} set to '${newStatus.toUpperCase()}'! 📦`, 'success');
      await loadOrdersTable();
      loadOverviewStats();
    }
  };

  window.deleteOrderPrompt = async function (orderId) {
    if (!confirm(`Delete order #${orderId}?`)) return;
    const res = await adminFetch(`/orders/${orderId}`, { method: 'DELETE' });
    if (res.success) {
      showAdminToast('Order deleted', 'info');
      await loadOrdersTable();
      loadOverviewStats();
    }
  };

  // -------------------------------------------------------------------------
  // 6. Packing Slip / Invoice Modal
  // -------------------------------------------------------------------------
  window.openInvoiceModal = function (orderId) {
    const order = state.orders.find(o => o.id === orderId) || (state.stats?.recentOrders?.find(o => o.id === orderId));
    if (!order) {
      showAdminToast('Order details not found', 'error');
      return;
    }

    document.getElementById('inv-order-id').innerText = order.id;
    document.getElementById('inv-date').innerText = new Date(order.created_at || Date.now()).toLocaleDateString('en-IN', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    document.getElementById('inv-cust-name').innerText = order.customer_name;
    document.getElementById('inv-cust-address').innerText = order.shipping_address;
    document.getElementById('inv-cust-email').innerText = `Email: ${order.customer_email}`;
    document.getElementById('inv-total-amount').innerText = `₹${Number(order.total_amount).toLocaleString('en-IN')}`;

    const items = Array.isArray(order.items) ? order.items : [];
    const itemsTbody = document.getElementById('inv-items-body');
    if (itemsTbody) {
      itemsTbody.innerHTML = items.map(item => `
        <tr>
          <td class="p-2.5 font-bold">${item.name}</td>
          <td class="p-2.5">${item.size || 'STD'}</td>
          <td class="p-2.5 font-bold">${item.quantity}</td>
          <td class="p-2.5 text-right font-black">₹${(item.total || item.price * item.quantity).toLocaleString('en-IN')}</td>
        </tr>
      `).join('');
    }

    const backdrop = document.getElementById('invoice-modal-backdrop');
    backdrop?.classList.remove('opacity-0', 'pointer-events-none');
  };

  window.closeInvoiceModal = function () {
    const backdrop = document.getElementById('invoice-modal-backdrop');
    backdrop?.classList.add('opacity-0', 'pointer-events-none');
  };

  // -------------------------------------------------------------------------
  // 7. Tab 4: Coupons
  // -------------------------------------------------------------------------
  async function loadCouponsTable() {
    const res = await adminFetch('/coupons');
    if (res.success && res.data) {
      state.coupons = res.data;
      renderCouponsTable();
    }
  }

  function renderCouponsTable() {
    const tbody = document.getElementById('admin-coupons-table-body');
    if (!tbody) return;

    if (state.coupons.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-neutral-500 font-mono">No active promo codes.</td></tr>`;
      return;
    }

    tbody.innerHTML = state.coupons.map(c => `
      <tr class="hover:bg-neutral-900/60 transition-colors">
        <td class="p-3 font-black text-accent-yellow">${c.code}</td>
        <td class="p-3 font-bold text-white">${c.discount_type === 'percent' ? c.discount_value + '% OFF' : (c.discount_type === 'shipping' ? 'FREE SHIPPING' : '₹' + c.discount_value + ' FLAT')}</td>
        <td class="p-3 text-neutral-400">${c.min_order > 0 ? '₹' + c.min_order : 'NO MIN'}</td>
        <td class="p-3"><span class="bg-green-950 text-accent-green px-2 py-0.5 text-[10px] font-bold border border-green-800">ACTIVE</span></td>
        <td class="p-3 text-right">
          <button onclick="deleteCouponPrompt('${c.code}');" class="text-primary hover:text-white text-[11px] font-bold uppercase underline">
            DEACTIVATE
          </button>
        </td>
      </tr>
    `).join('');
  }

  window.deleteCouponPrompt = async function (code) {
    if (!confirm(`Deactivate coupon code '${code}'?`)) return;
    const res = await adminFetch(`/coupons/${code}`, { method: 'DELETE' });
    if (res.success) {
      showAdminToast(`Coupon '${code}' deactivated`, 'info');
      loadCouponsTable();
    }
  };

  // -------------------------------------------------------------------------
  // 8. Tab 5: Subscribers & CSV Export
  // -------------------------------------------------------------------------
  async function loadSubscribersTable() {
    const res = await adminFetch('/subscribers');
    if (res.success && res.data) {
      state.subscribers = res.data;
      renderSubscribersTable();
    }
  }

  function renderSubscribersTable() {
    const tbody = document.getElementById('admin-subscribers-table-body');
    if (!tbody) return;

    if (state.subscribers.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="p-8 text-center text-neutral-500 font-mono">No subscribers in database.</td></tr>`;
      return;
    }

    tbody.innerHTML = state.subscribers.map((s, idx) => `
      <tr class="hover:bg-neutral-900/60 transition-colors">
        <td class="p-3.5 text-neutral-500">${idx + 1}</td>
        <td class="p-3.5 font-bold text-white">${s.email}</td>
        <td class="p-3.5 text-neutral-400">${new Date(s.subscribed_at || Date.now()).toLocaleDateString('en-IN')}</td>
        <td class="p-3.5"><span class="bg-neutral-800 text-accent-green px-2 py-0.5 text-[10px] font-bold">SUBSCRIBED</span></td>
      </tr>
    `).join('');
  }

  function exportSubscribersCSV() {
    if (state.subscribers.length === 0) {
      showAdminToast('No subscribers to export', 'error');
      return;
    }

    let csvContent = 'data:text/csv;charset=utf-8,ID,Email,Date Subscribed\n';
    state.subscribers.forEach((s, idx) => {
      csvContent += `${idx + 1},${s.email},${s.subscribed_at}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `avanzo_vip_subscribers_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    showAdminToast('Subscribers CSV exported successfully!', 'success');
  }

  // -------------------------------------------------------------------------
  // 9. Tab 6: Storefront Settings
  // -------------------------------------------------------------------------
  async function loadSettingsForm() {
    const res = await adminFetch('/settings');
    if (res.success && res.data) {
      state.settings = res.data;
      const marquee = document.getElementById('setting-marquee-text');
      const thresh = document.getElementById('setting-shipping-threshold');
      const vault = document.getElementById('setting-vault-status');

      if (marquee) marquee.value = res.data.marquee_text || '';
      if (thresh) thresh.value = res.data.free_shipping_threshold || '1999';
      if (vault) vault.value = res.data.vault_status || 'OPEN';
    }
  }

  // -------------------------------------------------------------------------
  // 10. Load All Data
  // -------------------------------------------------------------------------
  function loadAllAdminData() {
    loadOverviewStats();
    loadProductsTable();
    loadOrdersTable();
    loadCouponsTable();
    loadSubscribersTable();
    loadSettingsForm();
  }

  // -------------------------------------------------------------------------
  // 11. Event Listeners Initializer
  // -------------------------------------------------------------------------
  function initializeAdminEvents() {
    // Login form
    document.getElementById('admin-login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const pin = document.getElementById('admin-pin-input')?.value.trim();
      if (pin) handleLogin(pin);
    });

    // Quick fill
    document.getElementById('quick-fill-pin-btn')?.addEventListener('click', () => {
      const input = document.getElementById('admin-pin-input');
      if (input) input.value = 'avanzo2026';
      handleLogin('avanzo2026');
    });

    // Logout
    document.getElementById('admin-logout-btn')?.addEventListener('click', handleLogout);

    // Nav tabs
    document.querySelectorAll('.admin-nav-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const t = tab.dataset.tab;
        if (t) switchAdminTab(t);
      });
    });

    // Mobile sidebar toggle
    document.getElementById('mobile-sidebar-toggle')?.addEventListener('click', () => {
      const sidebar = document.querySelector('aside');
      sidebar?.classList.toggle('hidden');
    });

    // Product Search & Filter
    document.getElementById('product-search-input')?.addEventListener('input', renderProductsTable);
    document.getElementById('product-category-filter')?.addEventListener('change', renderProductsTable);

    // Order Search & Filter
    document.getElementById('order-search-input')?.addEventListener('input', renderOrdersTable);
    document.getElementById('order-status-filter')?.addEventListener('change', renderOrdersTable);

    // Open Add Product Button in Header
    document.getElementById('open-add-product-modal-btn')?.addEventListener('click', () => {
      openCreateProductModal();
    });

    document.getElementById('close-product-crud-modal-btn')?.addEventListener('click', closeProductCrudModal);

    // Product CRUD Form Submit (Save / Edit)
    document.getElementById('product-crud-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const saveBtn = document.getElementById('save-product-btn');
      saveBtn.innerHTML = `<span class="inline-block animate-spin">⚙</span> SAVING...`;
      saveBtn.disabled = true;

      const id = document.getElementById('crud-product-id')?.value;
      const rawSizes = document.getElementById('crud-sizes')?.value || '';
      const sizesArray = rawSizes.split(',').map(s => s.trim()).filter(Boolean);

      const payload = {
        name: document.getElementById('crud-name')?.value.trim(),
        category: document.getElementById('crud-category')?.value,
        price: Number(document.getElementById('crud-price')?.value),
        original_price: document.getElementById('crud-original-price')?.value ? Number(document.getElementById('crud-original-price')?.value) : null,
        stock_quantity: Number(document.getElementById('crud-stock')?.value),
        wash: document.getElementById('crud-wash')?.value.trim(),
        fit: document.getElementById('crud-fit')?.value.trim(),
        image_url: document.getElementById('crud-image-url')?.value.trim(),
        available_sizes: sizesArray,
        tag: document.getElementById('crud-tag')?.value.trim(),
        description: document.getElementById('crud-description')?.value.trim()
      };

      let res;
      if (id) {
        res = await adminFetch(`/products/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        res = await adminFetch('/products', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }

      saveBtn.innerText = 'SAVE PRODUCT DROP';
      saveBtn.disabled = false;

      if (res.success) {
        showAdminToast(id ? 'Product drop updated! ⚡' : 'New product drop created! 🔥', 'success');
        closeProductCrudModal();
        await loadProductsTable();
        loadOverviewStats();
      } else {
        showAdminToast(res.error || 'Failed to save product', 'error');
      }
    });

    // Create Coupon Form
    document.getElementById('create-coupon-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = document.getElementById('coupon-code-input')?.value.trim();
      const discount_type = document.getElementById('coupon-type-input')?.value;
      const discount_value = Number(document.getElementById('coupon-val-input')?.value);
      const min_order = Number(document.getElementById('coupon-min-order-input')?.value) || 0;

      const res = await adminFetch('/coupons', {
        method: 'POST',
        body: JSON.stringify({ code, discount_type, discount_value, min_order })
      });

      if (res.success) {
        showAdminToast(`Promo code '${code.toUpperCase()}' active! 🎟️`, 'success');
        document.getElementById('create-coupon-form').reset();
        loadCouponsTable();
      }
    });

    // Export Subscribers CSV
    document.getElementById('export-subscribers-csv-btn')?.addEventListener('click', exportSubscribersCSV);

    // Save Store Settings Form
    document.getElementById('store-settings-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const marquee_text = document.getElementById('setting-marquee-text')?.value.trim();
      const free_shipping_threshold = document.getElementById('setting-shipping-threshold')?.value.trim();
      const vault_status = document.getElementById('setting-vault-status')?.value;

      const res = await adminFetch('/settings', {
        method: 'PUT',
        body: JSON.stringify({ marquee_text, free_shipping_threshold, vault_status })
      });

      if (res.success) {
        showAdminToast('Storefront parameters synchronized! ⚡', 'success');
      }
    });

    // Escape Key Handler for Modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeProductCrudModal();
        closeInvoiceModal();
      }
    });
  }

  // -------------------------------------------------------------------------
  // Init
  // -------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    initializeAdminEvents();
    checkAuth();
  });

})();
