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
  // 9. Tab 6: No-Code Visual Customizer Studio
  // -------------------------------------------------------------------------
  async function loadSettingsForm() {
    const res = await adminFetch('/settings');
    if (res.success && res.data) {
      state.settings = res.data;
      const s = res.data;

      // 1. Branding & Typography
      setVal('setting-primary-color', s.primary_color || '#E11D2E');
      setVal('setting-primary-color-text', s.primary_color || '#E11D2E');
      setVal('setting-font-heading', s.font_heading || 'Anybody');
      setVal('setting-font-body', s.font_body || 'Hanken Grotesk');

      // 2. Hero & Banner
      setVal('setting-marquee-text', s.marquee_text || '');
      setVal('setting-hero-badge', s.hero_badge || 'DROP 01 ARCHIVES');
      setVal('setting-hero-vault-qty', s.hero_vault_qty || 'LIMITED VAULT QUANTITY');
      setVal('setting-hero-title-1', s.hero_title_1 || 'ENGINEERED');
      setVal('setting-hero-title-2', s.hero_title_2 || 'FOR THE');
      setVal('setting-hero-title-highlight', s.hero_title_highlight || 'UNCONVENTIONAL');
      setVal('setting-hero-desc', s.hero_desc || '');
      setVal('setting-hero-explore-btn', s.hero_explore_btn || 'EXPLORE THE DROP [ 9 PIECES ]');
      setVal('setting-hero-lookbook-btn', s.hero_lookbook_btn || 'VIEW LOOKBOOK 📸');
      setVal('setting-hero-stat1-num', s.hero_stat1_num || '14.5 OZ');
      setVal('setting-hero-stat1-label', s.hero_stat1_label || 'Raw Selvedge Denim');
      setVal('setting-hero-stat2-num', s.hero_stat2_num || '300+ GSM');
      setVal('setting-hero-stat2-label', s.hero_stat2_label || 'Combed Cotton Terry');
      setVal('setting-hero-stat3-num', s.hero_stat3_num || '48 HRS');
      setVal('setting-hero-stat3-label', s.hero_stat3_label || 'Fast Dispatch');
      setVal('setting-hero-image-url', s.hero_image_url || '/assets/images/shirt-front-model.jpg');
      setVal('setting-hero-featured-name', s.hero_featured_name || '"NEW YORK / PARIS" ZIP OVERSHIRT');

      // 3. Feature Toggles (Checkboxes)
      setCheck('setting-show-marquee', s.show_marquee !== 'false');
      setCheck('setting-show-hero', s.show_hero !== 'false');
      setCheck('setting-show-usps', s.show_usps !== 'false');
      setCheck('setting-show-filters', s.show_filters !== 'false');
      setCheck('setting-show-lookbook', s.show_lookbook !== 'false');
      setCheck('setting-show-reviews', s.show_reviews !== 'false');
      setCheck('setting-show-newsletter', s.show_newsletter !== 'false');
      setCheck('setting-show-tracking', s.show_tracking !== 'false');
      setCheck('setting-show-wishlist', s.show_wishlist !== 'false');

      // 4. Layout & Swipe
      setVal('setting-product-layout', s.product_layout || 'hybrid');
      setVal('setting-grid-columns-desktop', s.grid_columns_desktop || '3');
      setVal('setting-card-aspect-ratio', s.card_aspect_ratio || '4/5');
      setCheck('setting-enable-hover-swap', s.enable_hover_swap !== 'false');

      // 5. USPs
      for (let i = 1; i <= 4; i++) {
        setVal(`setting-usp${i}-icon`, s[`usp${i}_icon`] || '');
        setVal(`setting-usp${i}-title`, s[`usp${i}_title`] || '');
        setVal(`setting-usp${i}-sub`, s[`usp${i}_sub`] || '');
      }

      // 6. Lookbook
      setVal('setting-lookbook-badge', s.lookbook_badge || 'STREET EDITORIAL // TOKYO NIGHTS');
      setVal('setting-lookbook-title', s.lookbook_title || 'THE ARCHIVE LOOKBOOK');
      setVal('setting-lookbook-desc', s.lookbook_desc || '');
      for (let i = 1; i <= 4; i++) {
        setVal(`setting-lookbook${i}-img`, s[`lookbook${i}_img`] || '');
        setVal(`setting-lookbook${i}-title`, s[`lookbook${i}_title`] || '');
        setVal(`setting-lookbook${i}-id`, s[`lookbook${i}_id`] || '4');
      }

      // 7. Reviews
      setVal('setting-reviews-badge', s.reviews_badge || '4.9/5 RATED BY 480+ CUSTOMERS');
      setVal('setting-reviews-heading', s.reviews_heading || 'AUTHENTICATED STREET REPUTATION');
      for (let i = 1; i <= 3; i++) {
        setVal(`setting-review${i}-quote`, s[`review${i}_quote`] || '');
        setVal(`setting-review${i}-author`, s[`review${i}_author`] || '');
        setVal(`setting-review${i}-loc`, s[`review${i}_loc`] || '');
      }

      // 8. Footer & Rules
      setVal('setting-newsletter-heading', s.newsletter_heading || 'NEVER MISS A LIMITED DROP');
      setVal('setting-newsletter-code', s.newsletter_code || 'SYNDICATE200');
      setVal('setting-footer-manifesto', s.footer_manifesto || '');
      setVal('setting-shipping-threshold', s.free_shipping_threshold || '1999');
      setVal('setting-vault-status', s.vault_status || 'OPEN');
      setVal('setting-support-email', s.support_email || 'drop@avanzo.style');
    }
  }

  function setVal(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val;
  }

  function getVal(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function setCheck(id, bool) {
    const el = document.getElementById(id);
    if (el) el.checked = Boolean(bool);
  }

  function getCheck(id) {
    const el = document.getElementById(id);
    return el ? (el.checked ? 'true' : 'false') : 'true';
  }

  function switchCmsTab(tabName) {
    document.querySelectorAll('.cms-tab-btn').forEach(btn => {
      if (btn.dataset.cmsTab === tabName) {
        btn.className = 'cms-tab-btn px-4 py-2.5 bg-primary text-white border-2 border-primary transition-all flex items-center gap-1.5 flex-shrink-0';
      } else {
        btn.className = 'cms-tab-btn px-4 py-2.5 bg-neutral-900 text-neutral-400 hover:text-white border-2 border-neutral-800 transition-all flex items-center gap-1.5 flex-shrink-0';
      }
    });

    document.querySelectorAll('.cms-panel-content').forEach(p => p.classList.add('hidden'));
    const target = document.getElementById(`cms-panel-${tabName}`);
    if (target) target.classList.remove('hidden');
  }

  async function saveStoreSettings() {
    const payload = {
      // Branding & Fonts
      primary_color: getVal('setting-primary-color') || getVal('setting-primary-color-text') || '#E11D2E',
      font_heading: getVal('setting-font-heading') || 'Anybody',
      font_body: getVal('setting-font-body') || 'Hanken Grotesk',

      // Hero
      marquee_text: getVal('setting-marquee-text'),
      hero_badge: getVal('setting-hero-badge'),
      hero_vault_qty: getVal('setting-hero-vault-qty'),
      hero_title_1: getVal('setting-hero-title-1'),
      hero_title_2: getVal('setting-hero-title-2'),
      hero_title_highlight: getVal('setting-hero-title-highlight'),
      hero_desc: getVal('setting-hero-desc'),
      hero_explore_btn: getVal('setting-hero-explore-btn'),
      hero_lookbook_btn: getVal('setting-hero-lookbook-btn'),
      hero_stat1_num: getVal('setting-hero-stat1-num'),
      hero_stat1_label: getVal('setting-hero-stat1-label'),
      hero_stat2_num: getVal('setting-hero-stat2-num'),
      hero_stat2_label: getVal('setting-hero-stat2-label'),
      hero_stat3_num: getVal('setting-hero-stat3-num'),
      hero_stat3_label: getVal('setting-hero-stat3-label'),
      hero_image_url: getVal('setting-hero-image-url'),
      hero_featured_name: getVal('setting-hero-featured-name'),

      // Toggles
      show_marquee: getCheck('setting-show-marquee'),
      show_hero: getCheck('setting-show-hero'),
      show_usps: getCheck('setting-show-usps'),
      show_filters: getCheck('setting-show-filters'),
      show_lookbook: getCheck('setting-show-lookbook'),
      show_reviews: getCheck('setting-show-reviews'),
      show_newsletter: getCheck('setting-show-newsletter'),
      show_tracking: getCheck('setting-show-tracking'),
      show_wishlist: getCheck('setting-show-wishlist'),

      // Layout & Swipe
      product_layout: getVal('setting-product-layout'),
      grid_columns_desktop: getVal('setting-grid-columns-desktop'),
      card_aspect_ratio: getVal('setting-card-aspect-ratio'),
      enable_hover_swap: getCheck('setting-enable-hover-swap'),

      // USPs
      usp1_icon: getVal('setting-usp1-icon'),
      usp1_title: getVal('setting-usp1-title'),
      usp1_sub: getVal('setting-usp1-sub'),
      usp2_icon: getVal('setting-usp2-icon'),
      usp2_title: getVal('setting-usp2-title'),
      usp2_sub: getVal('setting-usp2-sub'),
      usp3_icon: getVal('setting-usp3-icon'),
      usp3_title: getVal('setting-usp3-title'),
      usp3_sub: getVal('setting-usp3-sub'),
      usp4_icon: getVal('setting-usp4-icon'),
      usp4_title: getVal('setting-usp4-title'),
      usp4_sub: getVal('setting-usp4-sub'),

      // Lookbook
      lookbook_badge: getVal('setting-lookbook-badge'),
      lookbook_title: getVal('setting-lookbook-title'),
      lookbook_desc: getVal('setting-lookbook-desc'),
      lookbook1_img: getVal('setting-lookbook1-img'),
      lookbook1_title: getVal('setting-lookbook1-title'),
      lookbook1_id: getVal('setting-lookbook1-id'),
      lookbook2_img: getVal('setting-lookbook2-img'),
      lookbook2_title: getVal('setting-lookbook2-title'),
      lookbook2_id: getVal('setting-lookbook2-id'),
      lookbook3_img: getVal('setting-lookbook3-img'),
      lookbook3_title: getVal('setting-lookbook3-title'),
      lookbook3_id: getVal('setting-lookbook3-id'),
      lookbook4_img: getVal('setting-lookbook4-img'),
      lookbook4_title: getVal('setting-lookbook4-title'),
      lookbook4_id: getVal('setting-lookbook4-id'),

      // Reviews
      reviews_badge: getVal('setting-reviews-badge'),
      reviews_heading: getVal('setting-reviews-heading'),
      review1_quote: getVal('setting-review1-quote'),
      review1_author: getVal('setting-review1-author'),
      review1_loc: getVal('setting-review1-loc'),
      review2_quote: getVal('setting-review2-quote'),
      review2_author: getVal('setting-review2-author'),
      review2_loc: getVal('setting-review2-loc'),
      review3_quote: getVal('setting-review3-quote'),
      review3_author: getVal('setting-review3-author'),
      review3_loc: getVal('setting-review3-loc'),

      // Footer & Business Rules
      newsletter_heading: getVal('setting-newsletter-heading'),
      newsletter_code: getVal('setting-newsletter-code'),
      footer_manifesto: getVal('setting-footer-manifesto'),
      free_shipping_threshold: getVal('setting-shipping-threshold') || '1999',
      vault_status: getVal('setting-vault-status') || 'OPEN',
      support_email: getVal('setting-support-email') || 'drop@avanzo.style'
    };

    const res = await adminFetch('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });

    if (res.success) {
      showAdminToast('All Storefront Parameters & Styles Synchronized! ⚡', 'success');
      state.settings = res.data;
    } else {
      showAdminToast(res.error || 'Failed to update settings', 'error');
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
      if (input) input.value = 'absalejelljaoge';
      handleLogin('absalejelljaoge');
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

    // CMS Sub-Tabs
    document.querySelectorAll('.cms-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.cmsTab;
        if (tab) switchCmsTab(tab);
      });
    });

    // Color picker & text input synchronization
    const colorPicker = document.getElementById('setting-primary-color');
    const colorText = document.getElementById('setting-primary-color-text');
    colorPicker?.addEventListener('input', (e) => {
      if (colorText) colorText.value = e.target.value.toUpperCase();
    });
    colorText?.addEventListener('input', (e) => {
      if (colorPicker && e.target.value.startsWith('#') && e.target.value.length === 7) {
        colorPicker.value = e.target.value;
      }
    });

    // Color preset buttons
    document.querySelectorAll('.color-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = btn.dataset.color;
        if (c) {
          if (colorPicker) colorPicker.value = c;
          if (colorText) colorText.value = c;
        }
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
    document.getElementById('store-settings-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      saveStoreSettings();
    });

    // Top Save Button
    document.getElementById('cms-save-top-btn')?.addEventListener('click', () => {
      saveStoreSettings();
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
