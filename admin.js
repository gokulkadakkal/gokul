/* DealNest India — 1-Click Meesho Helper Admin Panel */
(function () {
  'use strict';

  const cfg = window.STORE_CONFIG || {};
  const ORDERS_KEY = 'dealnest_orders_v1';
  const SUPPLIER_MAP_KEY = 'dealnest_private_meesho_map_v1';

  let orders = [];
  let supplierMap = {};
  let activeStatus = 'all';
  let adminSecret = '';

  const $ = (id) => document.getElementById(id);

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatINR(num) {
    return '₹' + Number(num || 0).toLocaleString('en-IN');
  }

  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2400);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied ' + label + '!');
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('Copied ' + label + '!');
    }
  }

  function loadLocalData() {
    try { orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]'); } catch (_) { orders = []; }
    try { supplierMap = JSON.parse(localStorage.getItem(SUPPLIER_MAP_KEY) || '{}'); } catch (_) { supplierMap = {}; }
  }

  function saveLocalOrders() {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }

  function saveSupplierMap() {
    localStorage.setItem(SUPPLIER_MAP_KEY, JSON.stringify(supplierMap));
  }

  async function fetchOrders() {
    loadLocalData();
    if (cfg.GOOGLE_SCRIPT_URL && adminSecret) {
      try {
        const res = await fetch(
          cfg.GOOGLE_SCRIPT_URL + '?action=admin_orders&secret=' + encodeURIComponent(adminSecret)
        );
        const data = await res.json();
        if (data && data.ok && Array.isArray(data.orders)) {
          orders = data.orders;
          saveLocalOrders();
          showToast('Synced ' + orders.length + ' orders from Google Sheet');
        } else if (data && data.error) {
          showToast('Sheet error: ' + data.error);
        }
      } catch (_) {
        showToast('Could not reach Sheet — showing phone cache');
      }
    }
    renderKPIs();
    renderOrders();
  }

  async function updateOrderStatus(orderId, newStatus) {
    const idx = orders.findIndex((o) => o.orderId === orderId);
    if (idx === -1) return;
    orders[idx].status = newStatus;
    saveLocalOrders();
    renderKPIs();
    renderOrders();
    showToast('#' + orderId + ' -> ' + newStatus);

    if (cfg.GOOGLE_SCRIPT_URL && adminSecret) {
      try {
        await fetch(cfg.GOOGLE_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'update_status',
            secret: adminSecret,
            orderId,
            status: newStatus,
            tracking: orders[idx].tracking || ''
          })
        });
      } catch (_) {}
    }
  }

  function calcProfit(order) {
    const meta = supplierMap[order.productId] || {};
    const costPerUnit = Number(meta.cost || 0);
    if (!costPerUnit) return Math.round(Number(order.total || 0) * 0.42);
    return Math.max(0, Number(order.total || 0) - costPerUnit * Number(order.qty || 1));
  }

  function renderKPIs() {
    $('kpiTotal').textContent = orders.length;
    $('kpiPending').textContent = orders.filter((o) => o.status === 'Pending Verify').length;
    $('kpiOrdered').textContent = orders.filter((o) => o.status === 'Ordered').length;
    const profit = orders
      .filter((o) => o.status !== 'RTO')
      .reduce((sum, o) => sum + calcProfit(o), 0);
    $('kpiProfit').textContent = formatINR(profit);
  }

  function renderOrders() {
    const box = $('ordersList');
    const list = activeStatus === 'all' ? orders : orders.filter((o) => o.status === activeStatus);
    if (!list.length) {
      box.innerHTML = '<div class="empty-state"><strong>No orders here yet</strong><p>Place a test order from your storefront or tap "+ Test Sample Order".</p></div>';
      return;
    }

    box.innerHTML = list.map((o) => {
      const meta = supplierMap[o.productId] || {};
      const hasLink = meta.link && /^https?:\/\//i.test(meta.link);
      const costUnit = Number(meta.cost || 0);
      const margin = calcProfit(o);
      const fullAddr = o.name + '\n' + o.address + '\n' + o.cityState + ' - ' + o.pincode + '\nPhone: ' + o.phone;
      const waBuyer = 'https://wa.me/91' + String(o.phone || '').replace(/\D/g, '').slice(-10) +
        '?text=' + encodeURIComponent(
          'Hi ' + o.name + '! Regarding your COD Order #' + o.orderId + ' (' + o.productTitle + ' - ' + formatINR(o.total) + '): '
        );

      return (
        '<article class="order-card" data-oid="' + esc(o.orderId) + '">' +
          '<div class="order-top">' +
            '<div><strong>#' + esc(o.orderId) + '</strong> <span class="muted" style="font-size:11px;">' + esc(o.timestamp || '') + '</span></div>' +
            '<span class="status-pill ' + esc(o.status) + '">' + esc(o.status) + '</span>' +
          '</div>' +
          '<div class="order-detail">' +
            '<strong>' + esc(o.productTitle) + '</strong> &times; ' + esc(o.qty || 1) + '<br/>' +
            '<span>' + esc(o.name) + ' • <strong>' + esc(o.phone) + '</strong></span><br/>' +
            '<span class="muted">' + esc(o.address) + ', ' + esc(o.cityState) + ' - ' + esc(o.pincode) + '</span>' +
          '</div>' +
          '<div class="resell-bar">' +
            '<span>Type in Meesho Final Price: <strong>' + formatINR(o.total) + '</strong></span>' +
            '<span>' + (costUnit ? 'Cost: ' + formatINR(costUnit * (o.qty || 1)) + ' • ' : '') +
            'Est. Margin: <strong style="color:var(--green-dark);">' + formatINR(margin) + '</strong></span>' +
          '</div>' +
          '<div class="action-grid">' +
            '<button type="button" class="btn-mini js-copy-addr" data-addr="' + esc(fullAddr) + '">📋 Copy Addr</button>' +
            '<button type="button" class="btn-mini js-copy-phone" data-phone="' + esc(o.phone) + '">📞 Copy Phone</button>' +
            (hasLink
              ? '<a class="btn-mini meesho" href="' + esc(meta.link) + '" target="_blank" rel="noopener">🛒 Open Meesho</a>'
              : '<button type="button" class="btn-mini meesho js-go-products">🔗 Add Meesho Link</button>') +
            '<a class="btn-mini wa" href="' + esc(waBuyer) + '" target="_blank" rel="noopener">💬 WhatsApp</a>' +
          '</div>' +
          '<div class="status-row">' +
            '<button type="button" class="btn-mini js-status" data-status="Verified">✓ Verify</button>' +
            '<button type="button" class="btn-mini js-status" data-status="Ordered">📦 Ordered</button>' +
            '<button type="button" class="btn-mini js-status" data-status="Delivered">💰 Delivered</button>' +
            '<button type="button" class="btn-mini js-status" data-status="RTO">✕ RTO</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function renderProductsMap() {
    const list = cfg.PUBLIC_PRODUCTS || [];
    const box = $('productsMapList');
    box.innerHTML = list.map((p) => {
      const saved = supplierMap[p.id] || {};
      const estMargin = saved.cost ? (p.price - Number(saved.cost)) : null;
      return (
        '<div class="prod-admin-card" data-pid="' + esc(p.id) + '">' +
          '<div class="prod-admin-head">' +
            '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" />' +
            '<div style="flex:1;min-width:0;">' +
              '<strong style="font-size:13px;display:block;">' + esc(p.title) + '</strong>' +
              '<span style="font-size:12px;color:var(--ink-muted);">Your Price: <strong>' + formatINR(p.price) + '</strong>' +
              (estMargin !== null ? ' • Margin: <strong style="color:var(--green-dark);">' + formatINR(estMargin) + '</strong>' : '') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="form-two">' +
            '<div class="field">' +
              '<label>Meesho Cost + Ship (₹)</label>' +
              '<input type="number" class="js-cost" value="' + esc(saved.cost || '') + '" placeholder="e.g. 450" />' +
            '</div>' +
            '<div class="field">' +
              '<label>Meesho Product Link</label>' +
              '<input type="url" class="js-link" value="' + esc(saved.link || '') + '" placeholder="https://www.meesho.com/..." />' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn-mini js-save-prod" style="background:var(--ink);color:#fff;">Save Link &amp; Cost</button>' +
        '</div>'
      );
    }).join('');
  }

  function exportCSV() {
    if (!orders.length) { showToast('No orders to export'); return; }
    const header = ['OrderID', 'Timestamp', 'Name', 'Phone', 'Address', 'Pincode', 'CityState', 'Product', 'Qty', 'Total', 'Status', 'EstProfit'];
    const rows = orders.map((o) => [
      o.orderId, o.timestamp, o.name, o.phone, o.address, o.pincode, o.cityState, o.productTitle, o.qty, o.total, o.status, calcProfit(o)
    ].map((v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(','));
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'meesho-cod-orders.csv';
    a.click();
    showToast('Downloaded CSV');
  }

  function init() {
    loadLocalData();

    $('unlockBtn').addEventListener('click', () => {
      const entered = $('pinInput').value.trim();
      const expected = String(cfg.DEFAULT_ADMIN_PIN || '2027');
      if (entered !== expected) {
        showToast('Wrong PIN! Default is ' + expected);
        return;
      }
      adminSecret = $('secretInput').value.trim();
      $('pinGate').style.display = 'none';
      $('adminApp').style.display = 'block';
      renderProductsMap();
      fetchOrders();
    });

    $('pinInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') $('unlockBtn').click();
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const tab = btn.dataset.tab;
        $('tabOrders').style.display = tab === 'orders' ? 'block' : 'none';
        $('tabProducts').style.display = tab === 'products' ? 'block' : 'none';
      });
    });

    document.querySelectorAll('#tabOrders .cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#tabOrders .cat-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeStatus = btn.dataset.status;
        renderOrders();
      });
    });

    $('refreshOrdersBtn').addEventListener('click', fetchOrders);
    $('exportCsvBtn').addEventListener('click', exportCSV);
    $('addSampleOrderBtn').addEventListener('click', () => {
      const sample = {
        orderId: 'ORD-DEMO-' + Math.floor(100 + Math.random() * 900),
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        name: 'Anjali Menon',
        phone: '9876543210',
        address: 'Rose Villa, MG Road, Near Metro Pillar 42',
        pincode: '682016',
        cityState: 'Ernakulam, Kerala',
        productId: 'DN-101',
        productTitle: '360° Rotating Spice Rack Organizer (16 Jars)',
        qty: 1,
        total: 899,
        status: 'Pending Verify',
        tracking: ''
      };
      orders.unshift(sample);
      saveLocalOrders();
      renderKPIs();
      renderOrders();
      showToast('Added sample order to test 1-click flow');
    });

    $('ordersList').addEventListener('click', (e) => {
      const card = e.target.closest('.order-card');
      if (!card) return;
      const oid = card.dataset.oid;

      if (e.target.closest('.js-copy-addr')) {
        copyText(e.target.closest('.js-copy-addr').dataset.addr, 'Address');
      } else if (e.target.closest('.js-copy-phone')) {
        copyText(e.target.closest('.js-copy-phone').dataset.phone, 'Phone');
      } else if (e.target.closest('.js-go-products')) {
        document.querySelector('.tab-btn[data-tab="products"]').click();
        showToast('Paste Meesho link for this product here');
      } else if (e.target.closest('.js-status')) {
        updateOrderStatus(oid, e.target.closest('.js-status').dataset.status);
      }
    });

    $('productsMapList').addEventListener('click', (e) => {
      if (!e.target.closest('.js-save-prod')) return;
      const card = e.target.closest('.prod-admin-card');
      const pid = card.dataset.pid;
      const cost = card.querySelector('.js-cost').value.trim();
      const link = card.querySelector('.js-link').value.trim();
      supplierMap[pid] = { cost: Number(cost || 0), link };
      saveSupplierMap();
      renderProductsMap();
      renderKPIs();
      renderOrders();
      showToast('Saved private Meesho details for ' + pid);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
