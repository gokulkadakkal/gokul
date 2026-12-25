/* DealNest India — Storefront & WhatsApp Reverse Verification Logic */
(function () {
  'use strict';

  const cfg = window.STORE_CONFIG || {};
  const ORDERS_KEY = 'dealnest_orders_v1';

  let products = Array.isArray(cfg.PUBLIC_PRODUCTS) ? [...cfg.PUBLIC_PRODUCTS] : [];
  let activeCategory = 'all';
  let searchTerm = '';
  let selectedProduct = null;
  let selectedQty = 1;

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
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function initMetaPixel() {
    if (!cfg.META_PIXEL_ID) return;
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', cfg.META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  function trackEvent(name, params) {
    if (typeof window.fbq === 'function') {
      try { window.fbq('track', name, params || {}); } catch (_) {}
    }
  }

  function waUrl(message) {
    const phone = String(cfg.WHATSAPP_NUMBER || '919999999999').replace(/\D/g, '');
    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
  }

  function applyBranding() {
    const name = cfg.STORE_NAME || 'DealNest India';
    if ($('announcementBar')) $('announcementBar').textContent = cfg.ANNOUNCEMENT || '';
    if ($('brandName')) $('brandName').textContent = name;
    if ($('brandMark')) $('brandMark').textContent = name.charAt(0).toUpperCase();
    if ($('brandSub')) $('brandSub').textContent = cfg.TAGLINE || '';
    if ($('footerCopy')) $('footerCopy').textContent = '© 2026 ' + name + '. All rights reserved.';

    const helpLink = waUrl('Hi! I have a question about a product on ' + name + '.');
    ['headerWaBtn', 'footerWaLink', 'fabWaBtn'].forEach((id) => {
      if ($(id)) $(id).href = helpLink;
    });
  }

  async function tryLoadRemoteProducts() {
    if (!cfg.GOOGLE_SCRIPT_URL) return;
    try {
      const res = await fetch(cfg.GOOGLE_SCRIPT_URL + '?action=products');
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.products) && data.products.length > 0) {
        products = data.products;
        renderProducts();
      }
    } catch (_) {
      // Keep local PUBLIC_PRODUCTS seamlessly if network/sheet isn't ready
    }
  }

  function getFiltered() {
    return products.filter((p) => {
      const catOk = activeCategory === 'all' || p.category === activeCategory;
      const q = searchTerm.trim().toLowerCase();
      const qOk = !q || p.title.toLowerCase().includes(q) || (p.shortTag || '').toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }

  function renderProducts() {
    const grid = $('productGrid');
    if (!grid) return;
    const list = getFiltered();
    if ($('productCount')) $('productCount').textContent = list.length + (list.length === 1 ? ' product' : ' products');

    if (list.length === 0) {
      grid.innerHTML = '<div class="empty-state"><strong>No matching products found</strong><p>Try clearing your search or switching category.</p></div>';
      return;
    }

    grid.innerHTML = list.map((p) => {
      const discount = p.mrp && p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
      const badgeText = p.badge || (discount > 0 ? discount + '% OFF' : 'COD');
      return (
        '<article class="product-card" data-id="' + esc(p.id) + '" tabindex="0" role="button" aria-label="Order ' + esc(p.title) + '">' +
          '<div class="product-media">' +
            '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy" />' +
            '<span class="badge">' + esc(badgeText) + '</span>' +
            '<span class="cod-tag">COD Available</span>' +
          '</div>' +
          '<div class="product-body">' +
            '<div class="product-meta">' +
              '<span class="rating">★ ' + esc(p.rating || '4.5') + ' (' + esc(p.reviews || 250) + ')</span>' +
              '<span>' + esc(p.shortTag || 'Free Ship') + '</span>' +
            '</div>' +
            '<h3 class="product-title">' + esc(p.title) + '</h3>' +
            '<div class="price-row">' +
              '<span class="price">' + formatINR(p.price) + '</span>' +
              (p.mrp > p.price ? '<span class="mrp">' + formatINR(p.mrp) + '</span>' : '') +
            '</div>' +
            '<button type="button" class="btn-buy">Order Now • COD</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function saveOrderLocally(order) {
    try {
      const existing = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
      existing.unshift(order);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(existing.slice(0, 200)));
    } catch (_) {}
  }

  async function sendOrderToSheet(order) {
    if (!cfg.GOOGLE_SCRIPT_URL) return false;
    try {
      await fetch(cfg.GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(order)
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  function openCheckout(productId) {
    const p = products.find((item) => item.id === productId);
    if (!p) return;
    selectedProduct = p;
    selectedQty = 1;
    trackEvent('ViewContent', { content_ids: [p.id], content_name: p.title, value: p.price, currency: 'INR' });
    renderCheckoutForm();
    $('orderModal').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    $('orderModal').classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderCheckoutForm() {
    const p = selectedProduct;
    if (!p) return;
    $('modalTitle').textContent = 'Cash on Delivery Checkout';
    const total = p.price * selectedQty;
    const mrpTotal = (p.mrp || p.price) * selectedQty;
    const save = Math.max(0, mrpTotal - total);
    const highlightsHtml = Array.isArray(p.highlights) && p.highlights.length
      ? '<ul class="highlights">' + p.highlights.map((h) => '<li>' + esc(h) + '</li>').join('') + '</ul>'
      : '';

    $('modalBody').innerHTML =
      '<div class="modal-prod">' +
        '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" />' +
        '<div>' +
          '<h3>' + esc(p.title) + '</h3>' +
          '<div class="price-row">' +
            '<span class="price">' + formatINR(p.price) + '</span>' +
            (p.mrp > p.price ? '<span class="mrp">' + formatINR(p.mrp) + '</span>' : '') +
          '</div>' +
          '<div class="field-hint ok">★ ' + esc(p.rating || '4.6') + ' • Free Shipping • Est. ' + esc(cfg.DELIVERY_ESTIMATE || '5–7 days') + '</div>' +
        '</div>' +
      '</div>' +
      highlightsHtml +
      '<div class="qty-row">' +
        '<div><strong>Quantity</strong><div class="field-hint">Max ' + (cfg.MAX_QTY_PER_ORDER || 5) + ' per order</div></div>' +
        '<div class="qty-controls">' +
          '<button type="button" class="qty-btn" id="qtyMinus" aria-label="Decrease quantity">−</button>' +
          '<strong id="qtyVal">' + selectedQty + '</strong>' +
          '<button type="button" class="qty-btn" id="qtyPlus" aria-label="Increase quantity">+</button>' +
        '</div>' +
      '</div>' +
      '<form id="codForm" class="form-grid" novalidate>' +
        '<div class="field">' +
          '<label for="custName">Full Name *</label>' +
          '<input id="custName" name="name" type="text" placeholder="e.g. Rahul Nair" required />' +
        '</div>' +
        '<div class="field">' +
          '<label for="custPhone">WhatsApp Mobile Number * (Verified on next step)</label>' +
          '<input id="custPhone" name="phone" type="tel" inputmode="numeric" maxlength="10" placeholder="10-digit mobile number" required />' +
          '<div class="field-hint" id="phoneHint">Use your active WhatsApp number for quick order confirmation</div>' +
        '</div>' +
        '<div class="form-two">' +
          '<div class="field">' +
            '<label for="custPin">6-Digit Pincode *</label>' +
            '<input id="custPin" name="pincode" type="tel" inputmode="numeric" maxlength="6" placeholder="e.g. 682001" required />' +
            '<div class="field-hint" id="pinHint">Auto-checks delivery area</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="custCity">City / State *</label>' +
            '<input id="custCity" name="cityState" type="text" placeholder="City, State" required />' +
          '</div>' +
        '</div>' +
        '<div class="field">' +
          '<label for="custAddress">Full Address &amp; Landmark *</label>' +
          '<textarea id="custAddress" name="address" rows="2" placeholder="House name/flat no, road, nearby landmark" required></textarea>' +
        '</div>' +
        '<div class="cod-summary">' +
          '<div class="row"><span>Product Total (x' + selectedQty + ')</span><span id="sumSubtotal">' + formatINR(total) + '</span></div>' +
          '<div class="row"><span>Delivery Charge</span><span style="color:var(--green-dark);font-weight:700;">FREE</span></div>' +
          (save > 0 ? '<div class="row"><span>Your Savings</span><span style="color:var(--accent);font-weight:700;">-' + formatINR(save) + '</span></div>' : '') +
          '<div class="row total"><span>Pay Cash on Delivery</span><span id="sumTotal">' + formatINR(total) + '</span></div>' +
        '</div>' +
        '<button type="submit" class="btn-primary" id="submitOrderBtn">Confirm COD Order — ' + formatINR(total) + '</button>' +
        '<div class="field-hint" style="text-align:center;">🔒 Next step: 1-tap WhatsApp number verification (stops fake orders)</div>' +
      '</form>';

    bindCheckoutEvents();
  }

  function bindCheckoutEvents() {
    const p = selectedProduct;
    const maxQty = cfg.MAX_QTY_PER_ORDER || 5;
    const updateTotals = () => {
      const total = p.price * selectedQty;
      $('qtyVal').textContent = selectedQty;
      $('sumSubtotal').textContent = formatINR(total);
      $('sumTotal').textContent = formatINR(total);
      $('submitOrderBtn').textContent = 'Confirm COD Order — ' + formatINR(total);
    };

    $('qtyMinus').addEventListener('click', () => {
      if (selectedQty > 1) { selectedQty--; updateTotals(); }
    });
    $('qtyPlus').addEventListener('click', () => {
      if (selectedQty < maxQty) { selectedQty++; updateTotals(); }
    });

    const pinInput = $('custPin');
    pinInput.addEventListener('input', async () => {
      const pin = pinInput.value.replace(/\D/g, '').slice(0, 6);
      pinInput.value = pin;
      const hint = $('pinHint');
      if (pin.length < 6) {
        hint.className = 'field-hint';
        hint.textContent = 'Auto-checks delivery area';
        return;
      }
      if (!/^[1-9][0-9]{5}$/.test(pin)) {
        hint.className = 'field-hint err';
        hint.textContent = 'Enter a valid Indian pincode';
        return;
      }
      hint.textContent = 'Checking pincode...';
      try {
        const res = await fetch('https://api.postalpincode.in/pincode/' + pin);
        const data = await res.json();
        const po = data && data[0] && data[0].Status === 'Success' && data[0].PostOffice && data[0].PostOffice[0];
        if (po) {
          $('custCity').value = po.District + ', ' + po.State;
          hint.className = 'field-hint ok';
          hint.textContent = 'COD available in ' + po.District;
        } else {
          hint.className = 'field-hint err';
          hint.textContent = 'Pincode not found — enter City manually';
        }
      } catch (_) {
        hint.className = 'field-hint ok';
        hint.textContent = 'Pincode saved';
      }
    });

    const phoneInput = $('custPhone');
    phoneInput.addEventListener('input', () => {
      phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
    });

    $('codForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('custName').value.trim();
      const phone = $('custPhone').value.replace(/\D/g, '');
      const pincode = $('custPin').value.replace(/\D/g, '');
      const cityState = $('custCity').value.trim();
      const address = $('custAddress').value.trim();

      if (name.length < 2) { showToast('Please enter your full name'); $('custName').focus(); return; }
      if (!/^[6-9]\d{9}$/.test(phone)) { showToast('Enter a valid 10-digit Indian mobile number'); $('custPhone').focus(); return; }
      if (!/^[1-9]\d{5}$/.test(pincode)) { showToast('Enter a valid 6-digit pincode'); $('custPin').focus(); return; }
      if (cityState.length < 2) { showToast('Enter your City and State'); $('custCity').focus(); return; }
      if (address.length < 8) { showToast('Enter full address with landmark'); $('custAddress').focus(); return; }

      const btn = $('submitOrderBtn');
      btn.disabled = true;
      btn.textContent = 'Saving your order...';

      const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000) + String(Date.now()).slice(-2);
      const total = p.price * selectedQty;
      const order = {
        orderId,
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        name,
        phone,
        address,
        pincode,
        cityState,
        productId: p.id,
        productTitle: p.title,
        qty: selectedQty,
        total,
        status: 'Pending Verify',
        tracking: ''
      };

      saveOrderLocally(order);
      await sendOrderToSheet(order);
      trackEvent('Purchase', { content_ids: [p.id], value: total, currency: 'INR' });
      renderVerifyStep(order);
    });
  }

  function renderVerifyStep(order) {
    $('modalTitle').textContent = 'Final Step: Verify Number';
    const waText =
      'Hi! I confirm my Cash on Delivery order:\n' +
      'Order ID: #' + order.orderId + '\n' +
      'Product: ' + order.productTitle + ' (x' + order.qty + ')\n' +
      'Total COD: ' + formatINR(order.total) + '\n' +
      'Name: ' + order.name + '\n' +
      'Address: ' + order.address + ', ' + order.cityState + ' - ' + order.pincode + '\n' +
      'Phone: ' + order.phone + '\n\n' +
      'Please verify and dispatch my order.';
    const verifyLink = waUrl(waText);

    $('modalBody').innerHTML =
      '<div class="verify-box">' +
        '<div class="verify-icon">✓</div>' +
        '<h3 style="margin:0;">Almost Done! Verify on WhatsApp</h3>' +
        '<div class="order-code">#' + esc(order.orderId) + '</div>' +
        '<p style="margin:0;font-size:13.5px;color:var(--ink-muted);">' +
          'To prevent fake COD orders, please tap the button below and hit <strong>Send</strong> on WhatsApp from <strong>+91 ' + esc(order.phone) + '</strong>.' +
        '</p>' +
        '<a class="btn-whatsapp" id="verifyWaCta" href="' + esc(verifyLink) + '" target="_blank" rel="noopener">' +
          'Verify Order on WhatsApp →' +
        '</a>' +
        '<div class="verify-steps">' +
          '<strong>Important:</strong> Orders are dispatched <u>only after</u> we receive your WhatsApp confirmation message. No online payment required — pay ' + formatINR(order.total) + ' on delivery.' +
        '</div>' +
        '<button type="button" class="btn-secondary" id="doneBrowseBtn">Continue Shopping</button>' +
      '</div>';

    $('doneBrowseBtn').addEventListener('click', closeModal);
  }

  // Event Wiring
  function init() {
    applyBranding();
    initMetaPixel();
    renderProducts();
    tryLoadRemoteProducts();

    $('searchInput').addEventListener('input', (e) => {
      searchTerm = e.target.value;
      renderProducts();
    });

    document.querySelectorAll('.cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.cat-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategory = btn.dataset.cat;
        const labels = {
          all: 'Best-Selling Deals',
          kitchen: 'Kitchen & Home Organizers',
          decor: 'LED Lights & Home Decor',
          gifts: 'Gift Combos (Valentine Pick)',
          jewellery: 'Jewellery & Festive Sets'
        };
        if ($('gridHeading')) $('gridHeading').textContent = labels[activeCategory] || 'Best-Selling Deals';
        renderProducts();
      });
    });

    $('productGrid').addEventListener('click', (e) => {
      const card = e.target.closest('.product-card');
      if (card) openCheckout(card.dataset.id);
    });

    $('productGrid').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('.product-card');
        if (card) { e.preventDefault(); openCheckout(card.dataset.id); }
      }
    });

    $('closeModalBtn').addEventListener('click', closeModal);
    $('orderModal').addEventListener('click', (e) => {
      if (e.target === $('orderModal')) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
