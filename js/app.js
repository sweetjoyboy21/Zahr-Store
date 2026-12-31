/* ================= BOOT ================= */
document.addEventListener('DOMContentLoaded', async () => {
  const page = document.body.dataset.page || '';
  initShell(page);
  await initAuthUI();
  initThemePanel();
  updateCartBadges();
  refreshIcons();

  if (page === 'home') initHome();
  if (page === 'produk') initProduk();
  if (page === 'detail') initDetail();
  if (page === 'keranjang') initKeranjang();
  if (page === 'transaksi') initTransaksi();
  if (page === 'login') initLogin();
  if (page === 'register') initRegister();
  if (page === 'akun') initAkun();
  if (page === 'admin') initAdmin();
  if (page === 'global-chat') initGlobalChat();
});

/* ================= UTILS ================= */
const sb = window.supabaseClient;

function formatRupiah(v){ return 'Rp ' + Number(v || 0).toLocaleString('id-ID'); }
function escapeHtml(s){
  return String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
function refreshIcons(){ if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons(); }
function showToast(msg){
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 1900);
}
function safeNext(fb = 'akun.html'){
  const n = new URLSearchParams(location.search).get('next');
  return n && !n.startsWith('http') ? n : fb;
}

const CAT_ICON = {
  panel:'server', vps:'server-cog', domain:'globe',
  apk:'smartphone', bot:'bot', jasa:'wrench', nokos:'phone'
};
function catIcon(cat){ return CAT_ICON[cat] || 'package'; }

/* ================= SHELL ================= */
function shellHeader(active){
  return `
  <header class="nav">
    <div class="nav-inner">
      <a href="index.html" class="logo">Zahr<span>Store</span></a>
      <nav class="nav-links">
        <a href="produk.html" class="${active==='produk'?'active':''}">Produk</a>
        <a href="transaksi.html" class="${active==='transaksi'?'active':''}">Transaksi</a>
        <a href="faq.html" class="${active==='faq'?'active':''}">FAQ</a>
      </nav>
      <div class="nav-right">
        <button class="btn dark theme-btn" id="themeBtn" aria-label="Pilih tema">
          <i data-lucide="palette"></i><span class="theme-btn-label">TEMA</span>
        </button>
        <div class="auth-area" data-auth-area></div>
        <a href="keranjang.html" class="btn dark cart-btn">
          <i data-lucide="shopping-cart"></i>
          <span>KERANJANG</span>
          <span class="cart-count" data-cart-count>0</span>
        </a>
      </div>
    </div>
  </header>`;
}

function shellBottom(active){
  const a = (href, key, icon, label) => `
    <a href="${href}" class="${active===key?'active':''}">
      <i data-lucide="${icon}"></i><span>${label}</span>
    </a>`;
  return `
  <nav class="bottom-nav" aria-label="Navigasi bawah">
    ${a('index.html','home','home','Home')}
    ${a('produk.html','produk','shopping-bag','Produk')}
    <a href="transaksi.html" class="${active==='transaksi'?'active':''}">
      <i data-lucide="receipt"></i><span>Transaksi</span>
    </a>
    ${a('global-chat.html','global-chat','messages-square','Global Chat')}
    ${a('faq.html','faq','help-circle','FAQ')}
    ${a('akun.html','akun','user','Akun')}
  </nav>`;
}

function shellThemePanel(){
  const opt = (theme,label,sw) => `
    <button class="theme-option" data-theme="${theme}">
      <span class="theme-swatch ${sw}"></span>
      <span>${label}</span>
      <span class="check"><i data-lucide="check"></i></span>
    </button>`;
  return `
  <div class="theme-panel" id="themePanel" role="dialog" aria-label="Pilih tema">
    <div class="theme-panel-head">
      <span class="theme-panel-title">Pilih Tema</span>
      <button class="theme-panel-close" id="themePanelClose" aria-label="Tutup">
        <i data-lucide="x"></i>
      </button>
    </div>
    <div class="theme-grid">
      ${opt('brutalism','Brutalism','sw-brutalism')}
      ${opt('glass','Glass','sw-glass')}
      ${opt('minecraft','Minecraft','sw-minecraft')}
      ${opt('roblox','Roblox','sw-roblox')}
      ${opt('retro','Retro','sw-retro')}
      ${opt('modern','Modern','sw-modern')}
      ${opt('lego','Lego','sw-lego')}
      ${opt('cyberpunk','Cyberpunk','sw-cyberpunk')}
      ${opt('terminal','Terminal','sw-terminal')}
      ${opt('neumorphism','Neumorphism','sw-neumorphism')}
      ${opt('vaporwave','Vaporwave','sw-vaporwave')}
    </div>
  </div>`;
}

function shellFooter(){
  return `
  <footer>
    <div class="wrap">
      <div class="foot-grid">
        <div>
          <a href="index.html" class="logo">Zahr<span>Store</span></a>
          <p>Toko digital independen. Produk siap pakai, harga jujur, tanpa langganan.</p>
        </div>
        <div>
          <h4>Navigasi</h4>
          <ul>
            <li><a href="produk.html">Produk</a></li>
            <li><a href="transaksi.html">Transaksi</a></li>
            <li><a href="global-chat.html">Global Chat</a></li>
            <li><a href="akun.html">Akun</a></li>
            <li><a href="faq.html">FAQ</a></li>
          </ul>
        </div>
        <div>
          <h4>Kontak</h4>
          <ul>
            <li><a href="https://t.me/maklausehat" target="_blank" rel="noopener">Telegram @maklausehat</a></li>
            <li><a href="https://wa.me/6285813354781" target="_blank" rel="noopener">WhatsApp +62 858-1335-4781</a></li>
            <li><a href="mailto:hai@zahrstore.digital">hai@zahrstore.digital</a></li>
          </ul>
        </div>
      </div>
      <div class="foot-bottom">
        <span>&copy; 2025 Zahr Store</span>
        <span>Dibuat dengan sengaja.</span>
      </div>
    </div>
  </footer>`;
}

function initShell(active){
  document.body.insertAdjacentHTML('afterbegin', shellHeader(active));
  document.body.insertAdjacentHTML('beforeend',
    shellBottom(active) + shellThemePanel() + shellFooter() + `<div class="toast" id="toast"></div>`);
  refreshIcons();
}

/* ================= THEME ================= */
function applyTheme(t){
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('zahrstore-theme', t); } catch(e){}
  syncThemeActive(t);
}
function syncThemeActive(t){
  document.querySelectorAll('.theme-option').forEach(o => o.classList.toggle('active', o.dataset.theme === t));
}
function initThemePanel(){
  const panel = document.getElementById('themePanel');
  const btn = document.getElementById('themeBtn');
  const close = document.getElementById('themePanelClose');
  if (!panel || !btn) return;
  let cur = 'modern';
  try { cur = localStorage.getItem('zahrstore-theme') || 'modern'; } catch(e){}
  syncThemeActive(cur);
  btn.addEventListener('click', e => { e.stopPropagation(); panel.classList.toggle('open'); });
  close?.addEventListener('click', () => panel.classList.remove('open'));
  document.querySelectorAll('.theme-option').forEach(o => {
    o.addEventListener('click', () => { applyTheme(o.dataset.theme); panel.classList.remove('open'); });
  });
  document.addEventListener('click', e => {
    if (!panel.contains(e.target) && !btn.contains(e.target)) panel.classList.remove('open');
  });
}

/* ================= PROFILE / AUTH ================= */
let CURRENT_PROFILE = null;
let CURRENT_SESSION = null;

async function loadProfile(userId, email){
  try {
    const { data, error } = await sb.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (data) return data;
    if (error && error.code !== 'PGRST116') console.error('loadProfile error:', error.message);
    return await createProfile(userId, email);
  } catch(e){
    console.error('loadProfile exception:', e);
    return null;
  }
}

async function createProfile(userId, email){
  try {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    const isOwner = (email || '').toLowerCase() === 'asussilverbrave999@gmail.com';
    for (let attempt = 0; attempt < 5; attempt++){
      let code = '#';
      for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
      const base = (email || 'user').split('@')[0] || 'user';
      const { data, error } = await sb.from('profiles').insert({
        id: userId, user_code: code,
        username: base, display_name: base,
        role: isOwner ? 'owner' : 'buyer', verified: isOwner
      }).select().single();
      if (data) return data;
      if (error && error.code === '23505') continue;
      console.error('createProfile error:', error.message);
      return null;
    }
    return null;
  } catch(e){ console.error('createProfile exception:', e); return null; }
}

function isAdminOrOwner(p){ return p && ['admin','owner'].includes(p.role); }
function isCSOrUp(p){ return p && ['cs','admin','owner'].includes(p.role); }
function isOwner(p){ return p && p.role === 'owner'; }

async function initAuthUI(){
  const { data: { session } } = await sb.auth.getSession();
  CURRENT_SESSION = session;
  if (session) CURRENT_PROFILE = await loadProfile(session.user.id, session.user.email);
  renderAuthArea(session);
  sb.auth.onAuthStateChange(async (_e, s) => {
    CURRENT_SESSION = s;
    CURRENT_PROFILE = s ? await loadProfile(s.user.id, s.user.email) : null;
    renderAuthArea(s);
  });
}

async function renderAuthArea(session){
  const el = document.querySelector('[data-auth-area]');
  if (!el) return;
  if (!session?.user){
    el.innerHTML = `<a href="login.html" class="btn dark sm"><i data-lucide="log-in"></i><span>Masuk</span></a>`;
    refreshIcons();
    return;
  }
  const p = CURRENT_PROFILE || await loadProfile(session.user.id, session.user.email);
  const display = p?.display_name || p?.username || (session.user.email || '').split('@')[0];
  const verifiedIcon = p?.verified ? `<i data-lucide="badge-check" class="verified-icon"></i>` : '';
  const roleBadge = p?.role && p.role !== 'buyer' ? `<span class="role-badge role-${p.role}">${p.role}</span>` : '';
  el.innerHTML = `
    <a href="akun.html" class="user-chip" title="${escapeHtml(session.user.email)}">
      <i data-lucide="user"></i>
      <span>${escapeHtml(display)}</span>
      ${verifiedIcon}${roleBadge}
    </a>
    <button class="btn dark sm" id="logoutBtn" title="Keluar">
      <i data-lucide="log-out"></i>
    </button>`;
  document.getElementById('logoutBtn')?.addEventListener('click', logout);
  refreshIcons();
}

async function logout(){ await sb.auth.signOut(); location.href = 'index.html'; }

async function requireAuth(next = 'akun.html'){
  const { data: { session } } = await sb.auth.getSession();
  if (!session){ location.href = 'login.html?next=' + encodeURIComponent(next); return null; }
  CURRENT_SESSION = session;
  if (!CURRENT_PROFILE) CURRENT_PROFILE = await loadProfile(session.user.id, session.user.email);
  return session;
}

/* ================= CART ================= */
const CART_KEY = 'zahrstore-cart';
function getCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch(e){ return []; } }
function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartBadges(); }
function updateCartBadges(){
  const n = getCart().reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('[data-cart-count]').forEach(el => el.textContent = n);
}
function addToCart(product, plan, qty = 1){
  if (!product || !plan) return;
  const cart = getCart();
  const key = product.id + ':' + plan.id;
  const ex = cart.find(i => i.key === key);
  if (ex) ex.qty += qty;
  else cart.push({
    key, product_id: product.id, product_name: product.name,
    plan_id: plan.id, plan_name: plan.name,
    price: plan.price, old_price: plan.old_price || null,
    image: product.image, logo: product.logo || product.image,
    category: product.category, qty
  });
  saveCart(cart);
  showToast(`${product.name} x${qty} ditambahkan`);
}
function removeCartItem(key){ saveCart(getCart().filter(i => i.key !== key)); }
function changeCartQty(key, delta){
  const cart = getCart();
  const item = cart.find(i => i.key === key);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(cart);
}
window.removeCartItem = removeCartItem;
window.changeCartQty = changeCartQty;

/* ================= PRODUCT CARD ================= */
function productThumb(p){
  const badge = p.badge ? `<span class="product-badge">${escapeHtml(p.badge)}</span>` : '';
  return `
    <div class="thumb-wrap">
      ${badge}
      <img src="${escapeHtml(p.logo || p.image || '')}" alt="${escapeHtml(p.name)}" loading="lazy"
        class="${p.logo ? 'product-logo-image' : ''}"
        onerror="this.classList.add('failed');this.parentElement.classList.add('fallback')">
      <div class="thumb-fallback"><i data-lucide="${catIcon(p.category)}"></i></div>
    </div>`;
}
function productCardHTML(p){
  const plans = (p.product_plans || []).filter(x => x.is_active !== false);
  const min = plans.length ? Math.min(...plans.map(x => x.price)) : 0;
  const out = p.is_active === false;
  return `
    <a class="product-card ${out ? 'is-out' : ''}" href="detail.html?id=${encodeURIComponent(p.id)}">
      ${productThumb(p)}
      <div class="product-cat">${escapeHtml(p.category)}</div>
      <h3 class="product-title">${escapeHtml(p.name)}</h3>
      <p class="product-desc">${escapeHtml(p.description || '')}</p>
      <div class="price-row">
        ${out ? `<span class="price">OUT OF STOCK</span>`
              : `<span class="price">${formatRupiah(min)}</span><span class="price-from">mulai</span>`}
      </div>
      <span class="btn add-btn card-link">
        <i data-lucide="arrow-right"></i> ${out ? 'STOK HABIS' : 'LIHAT DETAIL'}
      </span>
    </a>`;
}

/* ================= HOME ================= */
async function initHome(){
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;
  const { data, error } = await sb.from('products')
    .select('*, product_plans(price,is_active)')
    .eq('is_active', true).order('sort_order', { ascending: true }).limit(3);
  if (error){
    grid.innerHTML = `<div class="empty-cart" style="grid-column:1/-1">Gagal memuat produk: ${escapeHtml(error.message)}</div>`;
    return;
  }
  grid.innerHTML = (data || []).map(productCardHTML).join('') ||
    `<div class="empty-cart" style="grid-column:1/-1">Belum ada produk.</div>`;
  refreshIcons();
}

/* ================= PRODUK ================= */
let PRODUK_CACHE = [];
async function initProduk(){
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  const filterBar = document.querySelector('.filter-bar');
  filterBar?.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    filterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProduk(btn.dataset.filter || 'all');
  });
  const { data, error } = await sb.from('products')
    .select('*, product_plans(*)').order('sort_order', { ascending: true });
  if (error){
    grid.innerHTML = `<div class="empty-cart" style="grid-column:1/-1">Gagal memuat produk: ${escapeHtml(error.message)}</div>`;
    return;
  }
  PRODUK_CACHE = data || [];
  renderProduk('all');
}
function renderProduk(filter = 'all'){
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  let list = PRODUK_CACHE;
  if (filter !== 'all') list = list.filter(p => p.category === filter);
  if (!list.length){
    grid.innerHTML = `<div class="empty-cart" style="grid-column:1/-1">Belum ada produk di kategori ini.</div>`;
    return;
  }
  grid.innerHTML = list.map(productCardHTML).join('');
  refreshIcons();
}

/* ================= DETAIL ================= */
let DETAIL_PRODUCT = null, DETAIL_PLAN = null, DETAIL_QTY = 1;
async function initDetail(){
  const id = new URLSearchParams(location.search).get('id');
  const root = document.getElementById('detailRoot');
  if (!id){ root.innerHTML = `<div class="empty-cart">Produk tidak ditemukan. <a href="produk.html">Kembali</a></div>`; return; }
  const { data, error } = await sb.from('products')
    .select('*, product_plans(*)').eq('id', id).single();
  if (error || !data){
    root.innerHTML = `<div class="empty-cart">Produk tidak ditemukan. <a href="produk.html">Kembali</a></div>`;
    return;
  }
  DETAIL_PRODUCT = data;
  const plans = (data.product_plans || []).filter(x => x.is_active !== false);
  DETAIL_PLAN = plans[0] || null;
  DETAIL_QTY = 1;
  document.title = data.name + ' - Zahr Store';
  const logoImg = data.logo || data.image || '';
  const bannerImg = data.image || '';
  root.innerHTML = `
    <a href="produk.html" class="breadcrumb"><i data-lucide="arrow-left"></i> Kembali ke Produk</a>
    <div class="detail-banner">
      ${data.badge ? `<span class="detail-badge">${escapeHtml(data.badge)}</span>` : ''}
      <img src="${escapeHtml(bannerImg)}" alt="${escapeHtml(data.name)}"
        onerror="this.classList.add('failed');this.parentElement.classList.add('fallback')">
      <div class="detail-banner-fallback"><i data-lucide="${catIcon(data.category)}"></i></div>
    </div>
    <div class="detail-body">
      <div class="detail-logo">
        <img src="${escapeHtml(logoImg)}" alt="${escapeHtml(data.name)}"
          class="product-logo-image"
          onerror="this.classList.add('failed');this.parentElement.classList.add('fallback')">
        <div class="detail-logo-fallback"><i data-lucide="${catIcon(data.category)}"></i></div>
      </div>
      <div class="detail-cat">${escapeHtml(data.category)}</div>
      <h1 class="detail-title">${escapeHtml(data.name)}</h1>
      <div class="detail-stats">
        <i data-lucide="star" style="width:.9em;height:.9em;fill:currentColor"></i>
        <span>${Number(data.rating || 0).toFixed(1)}</span>
        <span>·</span>
        <span>${Number(data.sold || 0)} terjual</span>
        <span>·</span>
        <span>${data.is_active === false ? 'OUT OF STOCK' : 'Tersedia'}</span>
      </div>
      <div class="detail-price-row" id="detailPriceRow"></div>
      <p class="detail-desc">${escapeHtml(data.long_description || data.description || '')}</p>
      <div class="plan-grid" id="planGrid"></div>
      <div class="detail-actions-bar">
        <div class="qty-selector">
          <button id="qtyMinus" aria-label="Kurangi"><i data-lucide="minus"></i></button>
          <span id="detailQty">1</span>
          <button id="qtyPlus" aria-label="Tambah"><i data-lucide="plus"></i></button>
        </div>
        <button class="btn pink detail-add" id="detailAddBtn">
          <i data-lucide="shopping-cart"></i> TAMBAH KE KERANJANG
        </button>
      </div>
    </div>`;
  renderDetailPlans(plans);
  refreshIcons();
}
function renderDetailPlans(plans){
  const grid = document.getElementById('planGrid');
  if (!grid) return;
  if (!plans.length){
    grid.innerHTML = `<div class="empty-cart" style="grid-column:1/-1">Belum ada plan.</div>`;
    return;
  }
  grid.innerHTML = plans.map(p => `
    <button class="plan-card ${DETAIL_PLAN?.id === p.id ? 'selected' : ''}"
      data-plan-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>
      <div class="plan-name">${escapeHtml(p.name)}</div>
      ${p.specs ? `<div class="plan-specs">${escapeHtml(p.specs)}</div>` : ''}
      <div class="plan-price">${formatRupiah(p.price)}
        ${p.old_price ? `<s>${formatRupiah(p.old_price)}</s>` : ''}</div>
      <div class="plan-stock">Stok ${Number(p.stock || 0)}</div>
    </button>`).join('');
  grid.querySelectorAll('.plan-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = Number(card.dataset.planId);
      const plan = plans.find(x => x.id === id);
      if (!plan) return;
      DETAIL_PLAN = plan;
      grid.querySelectorAll('.plan-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      renderDetailPrice();
    });
  });
  renderDetailPrice();
}
function renderDetailPrice(){
  const row = document.getElementById('detailPriceRow');
  if (!row || !DETAIL_PLAN) return;
  row.innerHTML = `<span class="detail-price">${formatRupiah(DETAIL_PLAN.price)}</span>
    ${DETAIL_PLAN.old_price ? `<span class="detail-old">${formatRupiah(DETAIL_PLAN.old_price)}</span>` : ''}`;
  const btn = document.getElementById('detailAddBtn');
  if (btn){
    const out = DETAIL_PRODUCT?.is_active === false || DETAIL_PLAN.stock <= 0;
    btn.disabled = out;
    btn.innerHTML = out ? `<i data-lucide="x"></i> STOK HABIS`
                        : `<i data-lucide="shopping-cart"></i> TAMBAH KE KERANJANG`;
    refreshIcons();
  }
}
document.addEventListener('click', e => {
  if (e.target.closest('#qtyMinus')){
    DETAIL_QTY = Math.max(1, DETAIL_QTY - 1);
    const el = document.getElementById('detailQty'); if (el) el.textContent = DETAIL_QTY;
  }
  if (e.target.closest('#qtyPlus')){
    DETAIL_QTY++;
    const el = document.getElementById('detailQty'); if (el) el.textContent = DETAIL_QTY;
  }
  if (e.target.closest('#detailAddBtn')){
    if (!DETAIL_PRODUCT || !DETAIL_PLAN || DETAIL_PLAN.stock <= 0) return;
    addToCart(DETAIL_PRODUCT, DETAIL_PLAN, DETAIL_QTY);
  }
});

/* ================= KERANJANG ================= */
let APPLIED_DISCOUNT = null;

async function initKeranjang(){
  APPLIED_DISCOUNT = null;
  renderCartPage();
  const btn = document.getElementById('applyDiscountBtn');
  if (btn) btn.addEventListener('click', () => applyDiscountCode(document.getElementById('discountCode').value));
  const co = document.getElementById('checkoutBtn');
  co?.addEventListener('click', checkout);
}

function showDiscountMsg(text, type){
  const msg = document.getElementById('discountMsg');
  if (!msg) return;
  msg.textContent = text;
  msg.className = 'discount-msg show ' + type;
}

async function applyDiscountCode(code){
  code = (code || '').trim().toUpperCase();
  if (!code) return showDiscountMsg('Masukkan kode diskon', 'error');
  const { data } = await sb.from('discount_codes').select('*').eq('code', code).eq('is_active', true).maybeSingle();
  if (!data){ APPLIED_DISCOUNT = null; renderCartPage(); return showDiscountMsg('Kode tidak ditemukan', 'error'); }
  if (data.expires_at && new Date(data.expires_at) < new Date()){ return showDiscountMsg('Kode sudah expired', 'error'); }
  if (data.max_uses && data.used_count >= data.max_uses){ return showDiscountMsg('Kode sudah habis', 'error'); }
  const cartTotal = getCart().reduce((s, i) => s + i.price * i.qty, 0);
  if (cartTotal < data.min_purchase){
    APPLIED_DISCOUNT = null; renderCartPage();
    return showDiscountMsg(`Minimal pembelian ${formatRupiah(data.min_purchase)}`, 'error');
  }
  let calc = data.discount_type === 'percent'
    ? Math.floor(cartTotal * data.discount_value / 100)
    : Math.min(data.discount_value, cartTotal);
  APPLIED_DISCOUNT = { ...data, calculated: calc };
  showDiscountMsg(`Kode "${data.code}" berhasil - diskon ${formatRupiah(calc)}`, 'success');
  renderCartPage();
}

function renderCartPage(){
  const container = document.getElementById('cartContainer');
  const summary = document.getElementById('cartSummary');
  const totalEl = document.getElementById('cartTotal');
  const discountRow = document.getElementById('discountRow');
  const discountVal = document.getElementById('discountVal');
  const subtotalEl = document.getElementById('subtotalEl');
  if (!container) return;
  const cart = getCart();
  if (!cart.length){
    if (summary) summary.style.display = 'none';
    container.innerHTML = `<div class="empty-cart">Keranjang masih kosong.<br><a href="produk.html">Lihat produk</a></div>`;
    return;
  }
  let subtotal = 0;
  container.innerHTML = cart.map(item => {
    const st = item.price * item.qty;
    subtotal += st;
    const imgSrc = item.logo || item.image || '';
    const icon = catIcon(item.category);
    return `
      <div class="cart-page-item">
        <div class="thumb">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.product_name)}"
            onerror="this.classList.add('failed');this.parentElement.classList.add('fallback')">
          <div class="thumb-fallback"><i data-lucide="${icon}"></i></div>
        </div>
        <div class="info">
          <a href="detail.html?id=${encodeURIComponent(item.product_id)}" style="text-decoration:none;color:inherit">
            <div class="title">${escapeHtml(item.product_name)}</div>
          </a>
          <div class="meta">${escapeHtml(item.plan_name)} - ${formatRupiah(item.price)} / item</div>
          <div class="bottom">
            <div class="qty-selector">
              <button onclick="changeCartQty('${item.key}',-1);renderCartPage()"><i data-lucide="minus"></i></button>
              <span>${item.qty}</span>
              <button onclick="changeCartQty('${item.key}',1);renderCartPage()"><i data-lucide="plus"></i></button>
            </div>
            <span class="subtotal">${formatRupiah(st)}</span>
            <button class="remove-btn" onclick="removeCartItem('${item.key}');renderCartPage()">Hapus</button>
          </div>
        </div>
      </div>`;
  }).join('');
  const disc = APPLIED_DISCOUNT?.calculated || 0;
  const total = subtotal - disc;
  if (summary) summary.style.display = 'block';
  if (subtotalEl) subtotalEl.textContent = formatRupiah(subtotal);
  if (discountRow){
    discountRow.style.display = disc > 0 ? 'flex' : 'none';
    if (discountVal) discountVal.textContent = '- ' + formatRupiah(disc);
  }
  if (totalEl) totalEl.textContent = formatRupiah(total);
  refreshIcons();
}
window.renderCartPage = renderCartPage;

async function checkout(){
  const cart = getCart();
  if (!cart.length) return showToast('Keranjang masih kosong');
  const session = await requireAuth('keranjang.html');
  if (!session) return;
  const notesEl = document.getElementById('checkoutNotes');
  const notes = (notesEl?.value || '').trim();
  if (notes.length < 3) return showToast('Isi catatan pembayaran dulu');
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discountAmount = APPLIED_DISCOUNT?.calculated || 0;
  const total = subtotal - discountAmount;
  const items = cart.map(i => ({
    product_id: i.product_id, product_name: i.product_name,
    plan_id: i.plan_id, plan_name: i.plan_name,
    price: i.price, quantity: i.qty
  }));
  const btn = document.getElementById('checkoutBtn');
  if (btn) btn.disabled = true;
  const { data: tx, error } = await sb.from('transactions').insert({
    user_id: session.user.id, items, subtotal,
    discount_code: APPLIED_DISCOUNT?.code || null,
    discount_amount: discountAmount, total,
    status: 'pending', payment_method: 'qris', notes
  }).select().single();
  if (error){
    if (btn) btn.disabled = false;
    return showToast('Gagal: ' + error.message);
  }
  if (APPLIED_DISCOUNT){
    await sb.from('discount_usage').insert({
      user_id: session.user.id, code: APPLIED_DISCOUNT.code,
      transaction_id: tx.id, discount_amount: discountAmount
    });
    await sb.from('discount_codes')
      .update({ used_count: (APPLIED_DISCOUNT.used_count || 0) + 1 })
      .eq('id', APPLIED_DISCOUNT.id);
  }
  localStorage.removeItem(CART_KEY);
  updateCartBadges();
  APPLIED_DISCOUNT = null;
  showToast('Transaksi dikirim');
  setTimeout(() => location.href = 'transaksi.html', 800);
}

/* ================= TRANSAKSI ================= */
const STATUS_LABEL = { pending:'Menunggu', processing:'Diproses', success:'Berhasil', failed:'Gagal', cancelled:'Dibatalkan' };

async function initTransaksi(){
  const session = await requireAuth('transaksi.html');
  if (!session) return;
  const list = document.getElementById('txList');
  const { data, error } = await sb.from('transactions').select('*').order('created_at', { ascending: false });
  if (error){ list.innerHTML = `<div class="empty-cart">Gagal memuat: ${escapeHtml(error.message)}</div>`; return; }
  if (!data || !data.length){
    list.innerHTML = `<div class="empty-cart">Belum ada transaksi. <a href="produk.html">Mulai belanja</a></div>`;
    return;
  }
  list.innerHTML = data.map(txCardHTML).join('');
  refreshIcons();
}

function txCardHTML(t){
  const items = Array.isArray(t.items) ? t.items : [];
  const itemsHtml = items.map(i =>
    `<div class="admin-row-meta">${escapeHtml(i.product_name)} - ${escapeHtml(i.plan_name || '')} - ${i.quantity}x ${formatRupiah(i.price)}</div>`
  ).join('');
  return `
    <div class="admin-row">
      <div class="admin-row-head">
        <div>
          <div class="admin-row-title">${items.length ? escapeHtml(items[0].product_name) : 'Transaksi'}</div>
          <div class="admin-row-meta">${new Date(t.created_at).toLocaleString('id-ID')}</div>
        </div>
        <span class="status-pill status-${t.status}">${STATUS_LABEL[t.status] || t.status}</span>
      </div>
      ${itemsHtml}
      ${t.discount_amount > 0 ? `<div class="admin-row-meta">Diskon ${escapeHtml(t.discount_code || '')} : -${formatRupiah(t.discount_amount)}</div>` : ''}
      <div class="admin-row-meta" style="font-family:var(--font-display);font-weight:var(--display-weight);font-size:1.1rem;color:var(--ink);opacity:1;margin-top:.4rem">
        Total: ${formatRupiah(t.total)}
      </div>
      ${t.notes ? `<div class="admin-row-meta">Catatan: ${escapeHtml(t.notes)}</div>` : ''}
      ${t.admin_notes ? `<div class="admin-row-meta">Balasan: ${escapeHtml(t.admin_notes)}</div>` : ''}
    </div>`;
}

/* ================= LOGIN / REGISTER ================= */
async function initLogin(){
  const { data: { session } } = await sb.auth.getSession();
  if (session){ location.href = safeNext('akun.html'); return; }
  const form = document.getElementById('loginForm');
  const msg = document.getElementById('formMsg');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    msg.className = 'form-msg';
    const { error } = await sb.auth.signInWithPassword({
      email: form.email.value.trim(), password: form.password.value
    });
    if (error){ msg.className = 'form-msg error show'; msg.textContent = error.message; return; }
    msg.className = 'form-msg success show';
    msg.textContent = 'Berhasil masuk. Mengalihkan...';
    setTimeout(() => location.href = safeNext('akun.html'), 600);
  });
}

async function initRegister(){
  const { data: { session } } = await sb.auth.getSession();
  if (session){ location.href = safeNext('akun.html'); return; }
  const form = document.getElementById('registerForm');
  const msg = document.getElementById('formMsg');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    msg.className = 'form-msg';
    const email = form.email.value.trim();
    const password = form.password.value;
    if (password.length < 6){ msg.className = 'form-msg error show'; msg.textContent = 'Password minimal 6 karakter.'; return; }
    if (password !== form.confirm.value){ msg.className = 'form-msg error show'; msg.textContent = 'Konfirmasi tidak sama.'; return; }
    const { data, error } = await sb.auth.signUp({ email, password });
    if (error){ msg.className = 'form-msg error show'; msg.textContent = error.message; return; }
    if (data.session){
      msg.className = 'form-msg success show';
      msg.textContent = 'Akun dibuat. Mengalihkan...';
      setTimeout(() => location.href = safeNext('akun.html'), 600);
    } else {
      msg.className = 'form-msg success show';
      msg.textContent = 'Cek email untuk verifikasi. Setelah itu login.';
    }
  });
}

/* ================= AKUN ================= */
async function initAkun(){
  const session = await requireAuth('akun.html');
  if (!session) return;
  if (!CURRENT_PROFILE) CURRENT_PROFILE = await loadProfile(session.user.id, session.user.email);
  const root = document.getElementById('akunRoot');
  if (!root) return;
  if (!CURRENT_PROFILE){
    root.innerHTML = `<div class="empty-cart">Gagal memuat profil. Coba refresh.<br><button class="btn" onclick="location.reload()"><i data-lucide="refresh-cw"></i> REFRESH</button></div>`;
    refreshIcons();
    return;
  }
  const profile = CURRENT_PROFILE;
  const initial = (profile.display_name || profile.username || 'U').slice(0, 1).toUpperCase();
  const verifiedIcon = profile.verified ? `<i data-lucide="badge-check" class="verified-icon"></i>` : '';
  const roleBadge = profile.role && profile.role !== 'buyer' ? `<span class="role-badge role-${profile.role}">${profile.role}</span>` : '';

  root.innerHTML = `
    <div class="profile-card">
      <div class="profile-avatar" id="profileAvatar">
        ${profile.avatar_url ? `<img src="${escapeHtml(profile.avatar_url)}" alt="avatar">` : `<span>${escapeHtml(initial)}</span>`}
        <label class="avatar-upload" title="Ganti foto">
          <input type="file" id="avatarInput" accept="image/*">
          <span class="avatar-upload-overlay">GANTI</span>
        </label>
      </div>
      <div class="profile-info">
        <div class="profile-name">
          ${escapeHtml(profile.display_name || profile.username || 'User')}
          ${verifiedIcon}${roleBadge}
        </div>
        <div class="profile-username">@${escapeHtml(profile.username || '-')} - ${escapeHtml(session.user.email || '')}</div>
        <div class="profile-code" title="ID tidak bisa diganti">ID: ${escapeHtml(profile.user_code)}</div>
      </div>
      ${isAdminOrOwner(profile) ? `<a href="admin.html" class="btn dark"><i data-lucide="shield"></i> ADMIN PANEL</a>` : ''}
    </div>
    <div class="account-tabs">
      <button class="account-tab active" data-tab="profil">Profil</button>
      <button class="account-tab" data-tab="pengaduan">Pengaduan</button>
      <button class="account-tab" data-tab="diskon">Riwayat Diskon</button>
    </div>
    <div class="account-panel" id="tab-profil"></div>
    <div class="account-panel" id="tab-pengaduan" hidden></div>
    <div class="account-panel" id="tab-diskon" hidden></div>
  `;

  document.querySelectorAll('.account-tab').forEach(t => {
    t.addEventListener('click', () => {
      document.querySelectorAll('.account-tab').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      ['profil','pengaduan','diskon'].forEach(k => {
        document.getElementById('tab-' + k).hidden = k !== t.dataset.tab;
      });
      if (t.dataset.tab === 'pengaduan') loadPengaduan();
      if (t.dataset.tab === 'diskon') loadDiskonHistory();
    });
  });

  document.getElementById('avatarInput')?.addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return showToast('Maks 2MB');
    showToast('Uploading...');
    const ext = (file.name.split('.').pop() || 'png').toLowerCase();
    const path = `${session.user.id}/avatar-${Date.now()}.${ext}`;
    const { error } = await sb.storage.from('avatars').upload(path, file, { upsert: true });
    if (error) return showToast('Upload gagal: ' + error.message);
    const { data: urlData } = sb.storage.from('avatars').getPublicUrl(path);
    const { error: upErr } = await sb.from('profiles')
      .update({ avatar_url: urlData.publicUrl }).eq('id', session.user.id);
    if (upErr) return showToast('Gagal simpan: ' + upErr.message);
    CURRENT_PROFILE.avatar_url = urlData.publicUrl;
    showToast('Foto diperbarui');
    initAkun();
  });

  document.getElementById('tab-profil').innerHTML = `
    <form class="admin-form" id="profileForm">
      <div class="field">
        <label>Username</label>
        <input name="username" value="${escapeHtml(profile.username || '')}" required>
      </div>
      <div class="field">
        <label>Display Name</label>
        <input name="display_name" value="${escapeHtml(profile.display_name || '')}" required>
      </div>
      <div class="field full">
        <label>ID (tidak bisa diganti)</label>
        <input value="${escapeHtml(profile.user_code)}" readonly>
      </div>
      <button class="btn lime" type="submit"><i data-lucide="save"></i> SIMPAN PERUBAHAN</button>
    </form>`;

  document.getElementById('profileForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const username = f.username.value.trim();
    const display_name = f.display_name.value.trim();
    if (username.length < 2 || display_name.length < 2) return showToast('Minimal 2 karakter');
    const { error } = await sb.from('profiles')
      .update({ username, display_name, updated_at: new Date().toISOString() })
      .eq('id', session.user.id);
    if (error) return showToast('Gagal: ' + error.message);
    CURRENT_PROFILE.username = username;
    CURRENT_PROFILE.display_name = display_name;
    showToast('Profil diperbarui');
    renderAuthArea(session);
  });

  refreshIcons();
}

async function loadPengaduan(){
  const el = document.getElementById('tab-pengaduan');
  el.innerHTML = `
    <form class="admin-form" id="complaintForm" style="margin-bottom:1.5rem">
      <div class="field full">
        <label>Subjek</label>
        <input name="subject" required placeholder="Contoh: Pesanan belum diproses">
      </div>
      <div class="field full">
        <label>Pesan</label>
        <textarea name="message" required placeholder="Ceritakan masalahmu..."></textarea>
      </div>
      <button class="btn pink" type="submit"><i data-lucide="send"></i> KIRIM PENGADUAN</button>
    </form>
    <div id="complaintsList"><div class="empty-cart">Memuat...</div></div>`;

  const { data } = await sb.from('complaints').select('*').order('created_at', { ascending: false });
  const list = document.getElementById('complaintsList');
  if (!data || !data.length){
    list.innerHTML = `<div class="empty-cart">Belum ada pengaduan.</div>`;
  } else {
    const label = { open:'Terbuka', in_progress:'Diproses', resolved:'Selesai' };
    list.innerHTML = data.map(c => `
      <div class="admin-row">
        <div class="admin-row-head">
          <div>
            <div class="admin-row-title">${escapeHtml(c.subject)}</div>
            <div class="admin-row-meta">${new Date(c.created_at).toLocaleString('id-ID')}</div>
          </div>
          <span class="status-pill status-${c.status === 'resolved' ? 'success' : c.status === 'in_progress' ? 'processing' : 'pending'}">${label[c.status] || c.status}</span>
        </div>
        <div class="admin-row-meta" style="margin-top:.4rem">${escapeHtml(c.message)}</div>
        ${c.reply ? `<div class="admin-row-meta" style="margin-top:.5rem;padding:.5rem .75rem;border:2px solid var(--ink);border-radius:var(--r-sm);background:var(--yellow);color:#000"><strong>Balasan CS:</strong> ${escapeHtml(c.reply)}</div>` : ''}
      </div>`).join('');
  }

  document.getElementById('complaintForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const { error } = await sb.from('complaints').insert({
      user_id: CURRENT_SESSION.user.id,
      subject: f.subject.value.trim(),
      message: f.message.value.trim()
    });
    if (error) return showToast('Gagal: ' + error.message);
    showToast('Pengaduan terkirim');
    f.reset();
    loadPengaduan();
  });
  refreshIcons();
}

async function loadDiskonHistory(){
  const el = document.getElementById('tab-diskon');
  el.innerHTML = `<div class="empty-cart">Memuat...</div>`;
  const { data } = await sb.from('discount_usage').select('*').order('used_at', { ascending: false });
  if (!data || !data.length){
    el.innerHTML = `<div class="empty-cart">Belum pernah pakai kode diskon.</div>`;
    return;
  }
  el.innerHTML = data.map(d => `
    <div class="admin-row">
      <div class="admin-row-head">
        <div>
          <div class="admin-row-title">${escapeHtml(d.code)}</div>
          <div class="admin-row-meta">${new Date(d.used_at).toLocaleString('id-ID')}</div>
        </div>
        <div class="admin-row-meta" style="font-family:var(--font-display);font-size:1rem;color:var(--ink);opacity:1">- ${formatRupiah(d.discount_amount)}</div>
      </div>
    </div>`).join('');
}

/* ================= ADMIN PANEL ================= */
async function initAdmin(){
  const session = await requireAuth('admin.html');
  if (!session) return;
  const p = CURRENT_PROFILE;
  if (!isCSOrUp(p)){
    document.getElementById('adminRoot').innerHTML = `<div class="empty-cart">Akses ditolak. Halaman ini hanya untuk CS, Admin, dan Owner.<br><a href="akun.html">Kembali ke akun</a></div>`;
    return;
  }
  document.getElementById('adminHeader').innerHTML = `
    <div>
      <span class="sec-label">Admin Panel</span>
      <h1 style="font-size:clamp(1.8rem,4vw,2.6rem)">Panel ${escapeHtml(p.role)}</h1>
    </div>
    <span class="role-badge role-${p.role}">${p.role}</span>`;

  document.querySelectorAll('.admin-tab').forEach(t => {
    t.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      document.querySelectorAll('.admin-panel').forEach(x => x.hidden = true);
      const panel = document.getElementById('tab-' + t.dataset.tab);
      if (panel) panel.hidden = false;
      loadAdminTab(t.dataset.tab);
    });
  });
  loadAdminTab('transactions');
}

async function loadAdminTab(tab){
  if (tab === 'transactions') loadAdminTransactions();
  if (tab === 'products') loadAdminProducts();
  if (tab === 'discounts') loadAdminDiscounts();
  if (tab === 'complaints') loadAdminComplaints();
  if (tab === 'users') loadAdminUsers();
}

async function fetchProfileMap(ids){
  const unique = [...new Set(ids.filter(Boolean))];
  if (!unique.length) return {};
  const { data } = await sb.from('profiles').select('id,display_name,username,user_code,verified,role').in('id', unique);
  const map = {};
  (data || []).forEach(p => { map[p.id] = p; });
  return map;
}

async function loadAdminTransactions(){
  const el = document.getElementById('tab-transactions');
  el.innerHTML = `<div class="empty-cart">Memuat...</div>`;
  const { data, error } = await sb.from('transactions').select('*').order('created_at', { ascending: false });
  if (error || !data || !data.length){ el.innerHTML = `<div class="empty-cart">Belum ada transaksi.</div>`; return; }
  const profMap = await fetchProfileMap(data.map(t => t.user_id));
  const canUpdate = isAdminOrOwner(CURRENT_PROFILE);
  el.innerHTML = data.map(t => {
    const prof = profMap[t.user_id] || {};
    const items = Array.isArray(t.items) ? t.items : [];
    const itemsHtml = items.map(i =>
      `<div class="admin-row-meta">${escapeHtml(i.product_name)} - ${escapeHtml(i.plan_name || '')} - ${i.quantity}x ${formatRupiah(i.price)}</div>`
    ).join('');
    const statusOptions = ['pending','processing','success','failed','cancelled'];
    return `
      <div class="admin-row">
        <div class="admin-row-head">
          <div>
            <div class="admin-row-title">${escapeHtml(prof.display_name || 'User')} <span class="admin-row-meta">${escapeHtml(prof.user_code || '')}</span></div>
            <div class="admin-row-meta">${new Date(t.created_at).toLocaleString('id-ID')}</div>
          </div>
          <span class="status-pill status-${t.status}">${STATUS_LABEL[t.status] || t.status}</span>
        </div>
        ${itemsHtml}
        ${t.discount_amount > 0 ? `<div class="admin-row-meta">Diskon ${escapeHtml(t.discount_code || '')} : -${formatRupiah(t.discount_amount)}</div>` : ''}
        <div class="admin-row-meta" style="font-family:var(--font-display);font-size:1.05rem;color:var(--ink);opacity:1;margin-top:.3rem">Total: ${formatRupiah(t.total)}</div>
        ${t.notes ? `<div class="admin-row-meta">Catatan user: ${escapeHtml(t.notes)}</div>` : ''}
        ${t.admin_notes ? `<div class="admin-row-meta">Catatan admin: ${escapeHtml(t.admin_notes)}</div>` : ''}
        ${canUpdate ? `
          <div class="admin-actions">
            <select id="status-${t.id}">
              ${statusOptions.map(s => `<option value="${s}" ${t.status === s ? 'selected' : ''}>${STATUS_LABEL[s]}</option>`).join('')}
            </select>
            <input id="adminNotes-${t.id}" value="${escapeHtml(t.admin_notes || '')}" placeholder="Catatan admin">
            <button class="btn pink" onclick="adminUpdateTx('${t.id}')">SIMPAN</button>
          </div>` : ''}
      </div>`;
  }).join('');
}

async function adminUpdateTx(id){
  const status = document.getElementById('status-' + id).value;
  const admin_notes = document.getElementById('adminNotes-' + id).value.trim();
  const { error } = await sb.from('transactions').update({
    status, admin_notes,
    processed_by: CURRENT_SESSION.user.id,
    updated_at: new Date().toISOString()
  }).eq('id', id);
  if (error) return showToast('Gagal: ' + error.message);
  showToast('Transaksi diupdate');
  loadAdminTransactions();
}

async function loadAdminProducts(){
  const el = document.getElementById('tab-products');
  el.innerHTML = `
    <form class="admin-form" id="productForm">
      <div class="field full">
        <label>Nama Produk</label>
        <input name="name" required placeholder="Nama produk baru">
      </div>
      <div class="field">
        <label>Kategori</label>
        <select name="category" required>
          <option value="panel">Panel</option>
          <option value="vps">VPS</option>
          <option value="domain">Domain</option>
          <option value="apk">APK</option>
          <option value="bot">Bot</option>
          <option value="jasa">Jasa</option>
          <option value="nokos">Nokos</option>
        </select>
      </div>
      <div class="field">
        <label>ID unik (slug)</label>
        <input name="id" required placeholder="paket-baru" pattern="[a-z0-9-]+">
      </div>
      <div class="field full">
        <label>Deskripsi singkat</label>
        <input name="description" required placeholder="Deskripsi singkat">
      </div>
      <div class="field full">
        <label>Deskripsi panjang</label>
        <textarea name="long_description" placeholder="Deskripsi detail"></textarea>
      </div>
      <div class="field">
        <label>Harga plan default (Rp)</label>
        <input name="price" type="number" required min="0" placeholder="10000">
      </div>
      <div class="field">
        <label>Nama plan default</label>
        <input name="plan_name" required placeholder="Standar">
      </div>
      <div class="field">
        <label>URL Gambar</label>
        <input name="image" placeholder="assets/products/nama.png">
      </div>
      <div class="field">
        <label>URL Logo (opsional)</label>
        <input name="logo" placeholder="Kosongkan untuk pakai gambar banner">
      </div>
      <button class="btn lime" type="submit"><i data-lucide="plus"></i> TAMBAH PRODUK</button>
    </form>
    <div id="productsAdminList"><div class="empty-cart">Memuat...</div></div>`;

  document.getElementById('productForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const id = f.id.value.trim().toLowerCase();
    if (!/^[a-z0-9-]+$/.test(id)) return showToast('ID harus huruf kecil, angka, strip');
    const { error } = await sb.from('products').insert({
      id, name: f.name.value.trim(), category: f.category.value,
      description: f.description.value.trim(),
      long_description: f.long_description.value.trim() || null,
      image: f.image.value.trim() || `assets/products/${id}.png`,
      logo: f.logo.value.trim() || null,
      is_active: true, sort_order: 99
    });
    if (error) return showToast('Gagal: ' + error.message);
    const planName = f.plan_name.value.trim() || 'Standar';
    const price = parseInt(f.price.value) || 0;
    await sb.from('product_plans').insert({
      product_id: id, name: planName, price, stock: 999, is_active: true, sort_order: 1
    });
    showToast('Produk ditambahkan');
    f.reset();
    loadAdminProducts();
  });

  const { data } = await sb.from('products').select('*, product_plans(*)').order('sort_order', { ascending: true });
  const list = document.getElementById('productsAdminList');
  if (!data || !data.length){ list.innerHTML = `<div class="empty-cart">Belum ada produk.</div>`; return; }
  list.innerHTML = data.map(p => `
    <div class="admin-row">
      <div class="admin-row-head">
        <div>
          <div class="admin-row-title">${escapeHtml(p.name)}</div>
          <div class="admin-row-meta">ID: ${escapeHtml(p.id)} - ${escapeHtml(p.category)}</div>
        </div>
        <span class="status-pill status-${p.is_active === false ? 'failed' : 'success'}">${p.is_active === false ? 'OUT' : 'AKTIF'}</span>
      </div>
      <div class="admin-row-meta">
        ${(p.product_plans || []).map(pl =>
          `${escapeHtml(pl.name)} - ${formatRupiah(pl.price)} - stok ${pl.stock}`
        ).join('<br>') || 'Belum ada plan'}
      </div>
      <div class="admin-actions">
        <button class="btn cyan" onclick="adminToggleProductActive('${escapeHtml(p.id)}')">
          ${p.is_active === false ? 'AKTIFKAN' : 'TANDAI OUT'}
        </button>
        <button class="btn pink" onclick="adminDeleteProduct('${escapeHtml(p.id)}')">HAPUS</button>
      </div>
    </div>`).join('');
}

async function adminToggleProductActive(id){
  const { data } = await sb.from('products').select('is_active').eq('id', id).single();
  if (!data) return;
  const { error } = await sb.from('products').update({ is_active: !data.is_active }).eq('id', id);
  if (error) return showToast('Gagal: ' + error.message);
  showToast('Produk diupdate');
  loadAdminProducts();
}

async function adminDeleteProduct(id){
  if (!confirm('Hapus produk ' + id + ' beserta semua plan-nya?')) return;
  const { error } = await sb.from('products').delete().eq('id', id);
  if (error) return showToast('Gagal: ' + error.message);
  showToast('Produk dihapus');
  loadAdminProducts();
}

async function loadAdminDiscounts(){
  const el = document.getElementById('tab-discounts');
  el.innerHTML = `
    <form class="admin-form" id="discountForm">
      <div class="field">
        <label>Kode</label>
        <input name="code" required placeholder="PROMO10" style="text-transform:uppercase">
      </div>
      <div class="field">
        <label>Tipe</label>
        <select name="discount_type">
          <option value="percent">Persen (%)</option>
          <option value="fixed">Nominal (Rp)</option>
        </select>
      </div>
      <div class="field">
        <label>Nilai</label>
        <input name="discount_value" type="number" required min="1" placeholder="10">
      </div>
      <div class="field">
        <label>Min pembelian (Rp)</label>
        <input name="min_purchase" type="number" value="0" min="0">
      </div>
      <div class="field">
        <label>Max uses (kosong = unlimited)</label>
        <input name="max_uses" type="number" min="1" placeholder="">
      </div>
      <div class="field">
        <label>Deskripsi</label>
        <input name="description" placeholder="Diskon spesial">
      </div>
      <button class="btn lime" type="submit"><i data-lucide="plus"></i> BUAT DISKON</button>
    </form>
    <div id="discountsList"><div class="empty-cart">Memuat...</div></div>`;

  document.getElementById('discountForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const code = f.code.value.trim().toUpperCase();
    const { error } = await sb.from('discount_codes').insert({
      code, description: f.description.value.trim() || null,
      discount_type: f.discount_type.value,
      discount_value: parseInt(f.discount_value.value),
      min_purchase: parseInt(f.min_purchase.value) || 0,
      max_uses: f.max_uses.value ? parseInt(f.max_uses.value) : null,
      is_active: true, created_by: CURRENT_SESSION.user.id
    });
    if (error) return showToast('Gagal: ' + error.message);
    showToast('Diskon dibuat');
    f.reset();
    loadAdminDiscounts();
  });

  const { data } = await sb.from('discount_codes').select('*').order('created_at', { ascending: false });
  const list = document.getElementById('discountsList');
  if (!data || !data.length){ list.innerHTML = `<div class="empty-cart">Belum ada diskon.</div>`; return; }
  list.innerHTML = data.map(d => `
    <div class="admin-row">
      <div class="admin-row-head">
        <div>
          <div class="admin-row-title">${escapeHtml(d.code)}</div>
          <div class="admin-row-meta">
            ${d.discount_type === 'percent' ? d.discount_value + '%' : formatRupiah(d.discount_value)} -
            min ${formatRupiah(d.min_purchase)} -
            used ${d.used_count}/${d.max_uses || 'unlimited'}
          </div>
        </div>
        <span class="status-pill status-${d.is_active ? 'success' : 'failed'}">${d.is_active ? 'AKTIF' : 'NONAKTIF'}</span>
      </div>
      <div class="admin-actions">
        <button class="btn cyan" onclick="adminToggleDiscount(${d.id}, ${d.is_active})">
          ${d.is_active ? 'NONAKTIFKAN' : 'AKTIFKAN'}
        </button>
        <button class="btn pink" onclick="adminDeleteDiscount(${d.id})">HAPUS</button>
      </div>
    </div>`).join('');
}

async function adminToggleDiscount(id, current){
  const { error } = await sb.from('discount_codes').update({ is_active: !current }).eq('id', id);
  if (error) return showToast('Gagal: ' + error.message);
  loadAdminDiscounts();
}
async function adminDeleteDiscount(id){
  if (!confirm('Hapus kode diskon?')) return;
  const { error } = await sb.from('discount_codes').delete().eq('id', id);
  if (error) return showToast('Gagal: ' + error.message);
  loadAdminDiscounts();
}

async function loadAdminComplaints(){
  const el = document.getElementById('tab-complaints');
  el.innerHTML = `<div class="empty-cart">Memuat...</div>`;
  const { data } = await sb.from('complaints').select('*').order('created_at', { ascending: false });
  if (!data || !data.length){ el.innerHTML = `<div class="empty-cart">Belum ada pengaduan.</div>`; return; }
  const profMap = await fetchProfileMap(data.map(c => c.user_id));
  const label = { open:'Terbuka', in_progress:'Diproses', resolved:'Selesai' };
  el.innerHTML = data.map(c => {
    const prof = profMap[c.user_id] || {};
    return `
      <div class="admin-row">
        <div class="admin-row-head">
          <div>
            <div class="admin-row-title">${escapeHtml(c.subject)}</div>
            <div class="admin-row-meta">${escapeHtml(prof.display_name || 'User')} ${escapeHtml(prof.user_code || '')} - ${new Date(c.created_at).toLocaleString('id-ID')}</div>
          </div>
          <span class="status-pill status-${c.status === 'resolved' ? 'success' : 'pending'}">${label[c.status] || c.status}</span>
        </div>
        <div class="admin-row-meta" style="margin-top:.4rem">${escapeHtml(c.message)}</div>
        ${c.reply ? `<div class="admin-row-meta" style="margin-top:.5rem"><strong>Balasan:</strong> ${escapeHtml(c.reply)}</div>` : ''}
        <div class="admin-actions">
          <input id="reply-${c.id}" value="${escapeHtml(c.reply || '')}" placeholder="Tulis balasan" style="flex:1;min-width:200px">
          <button class="btn pink" onclick="adminReplyComplaint(${c.id})">BALAS</button>
        </div>
      </div>`;
  }).join('');
}

async function adminReplyComplaint(id){
  const reply = document.getElementById('reply-' + id).value.trim();
  if (!reply) return showToast('Balasan kosong');
  const { error } = await sb.from('complaints').update({
    reply, status: 'resolved',
    replied_by: CURRENT_SESSION.user.id,
    updated_at: new Date().toISOString()
  }).eq('id', id);
  if (error) return showToast('Gagal: ' + error.message);
  showToast('Pengaduan dibalas');
  loadAdminComplaints();
}

async function loadAdminUsers(){
  const el = document.getElementById('tab-users');
  el.innerHTML = `<div class="empty-cart">Memuat...</div>`;
  const { data } = await sb.from('profiles').select('*').order('created_at', { ascending: false });
  if (!data || !data.length){ el.innerHTML = `<div class="empty-cart">Belum ada user.</div>`; return; }
  const isOwn = isOwner(CURRENT_PROFILE);
  el.innerHTML = data.map(u => `
    <div class="admin-row">
      <div class="admin-row-head">
        <div>
          <div class="admin-row-title">
            ${escapeHtml(u.display_name || u.username || 'User')}
            ${u.verified ? `<i data-lucide="badge-check" class="verified-icon"></i>` : ''}
          </div>
          <div class="admin-row-meta">@${escapeHtml(u.username || '-')} - ${escapeHtml(u.user_code)}</div>
        </div>
        <span class="role-badge role-${u.role}">${u.role}</span>
      </div>
      <div class="admin-actions">
        <select id="role-${u.id}" ${u.role === 'owner' && !isOwn ? 'disabled' : ''}>
          ${['buyer','cs','admin','owner'].map(r => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}
        </select>
        <button class="btn cyan" onclick="adminUpdateUser('${u.id}', 'role')">GANTI ROLE</button>
        <button class="btn ${u.verified ? 'pink' : 'lime'}" onclick="adminToggleVerified('${u.id}', ${u.verified})">
          ${u.verified ? 'CABUT CENTANG' : 'KASIH CENTANG'}
        </button>
      </div>
    </div>`).join('');
  refreshIcons();
}

async function adminUpdateUser(id, field){
  if (field === 'role'){
    const role = document.getElementById('role-' + id).value;
    const { error } = await sb.from('profiles').update({ role }).eq('id', id);
    if (error) return showToast('Gagal: ' + error.message);
    showToast('Role diupdate');
    loadAdminUsers();
  }
}
async function adminToggleVerified(id, current){
  const { error } = await sb.from('profiles').update({ verified: !current }).eq('id', id);
  if (error) return showToast('Gagal: ' + error.message);
  showToast('Verified diupdate');
  loadAdminUsers();
}

window.adminUpdateTx = adminUpdateTx;
window.adminToggleProductActive = adminToggleProductActive;
window.adminDeleteProduct = adminDeleteProduct;
window.adminToggleDiscount = adminToggleDiscount;
window.adminDeleteDiscount = adminDeleteDiscount;
window.adminReplyComplaint = adminReplyComplaint;
window.adminUpdateUser = adminUpdateUser;
window.adminToggleVerified = adminToggleVerified;


/* ================= GLOBAL CHAT ================= */
let GLOBAL_CHAT_TIMER = null;
async function initGlobalChat(){
  const messagesEl = document.getElementById('chatMessages');
  const form = document.getElementById('chatForm');
  const input = document.getElementById('chatInput');
  const send = document.getElementById('chatSend');
  const status = document.getElementById('chatStatus');
  const note = document.getElementById('chatNote');
  if (!messagesEl || !form) return;

  const session = await requireAuth('global-chat.html');
  if (!session) return;
  note.textContent = 'Pesan terlihat oleh seluruh pengguna yang login. Hindari membagikan data pribadi.';
  status.textContent = '● Online';

  const render = async () => {
    const { data, error } = await sb.from('global_messages')
      .select('id,user_id,message,created_at')
      .order('created_at', { ascending: true }).limit(100);
    if (error){
      status.textContent = '● Gagal memuat';
      messagesEl.innerHTML = `<div class="chat-note">Tidak dapat memuat chat. Pastikan SQL Global Chat sudah dijalankan di Supabase.</div>`;
      console.error('Global chat:', error.message);
      return;
    }
    const ids = [...new Set((data || []).map(x => x.user_id))];
    let profiles = {};
    if (ids.length){
      const { data: rows } = await sb.from('profiles').select('id,username,display_name,verified').in('id', ids);
      (rows || []).forEach(p => profiles[p.id] = p);
    }
    const wasNearBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < 100;
    messagesEl.innerHTML = (data || []).map(m => {
      const p = profiles[m.user_id] || {};
      const mine = m.user_id === session.user.id;
      const who = mine ? 'Kamu' : (p.display_name || p.username || 'Pengguna');
      const verified = p.verified ? ' ✓' : '';
      const time = new Date(m.created_at).toLocaleString('id-ID', {hour:'2-digit',minute:'2-digit',day:'2-digit',month:'short'});
      return `<article class="chat-message ${mine ? 'mine' : ''}">
        <div class="chat-meta"><strong>${escapeHtml(who + verified)}</strong><span>${escapeHtml(time)}</span></div>
        <div class="chat-bubble">${escapeHtml(m.message)}</div>
      </article>`;
    }).join('') || `<div class="chat-note">Belum ada pesan. Jadilah yang pertama menyapa!</div>`;
    if (wasNearBottom) messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  await render();
  if (GLOBAL_CHAT_TIMER) clearInterval(GLOBAL_CHAT_TIMER);
  GLOBAL_CHAT_TIMER = setInterval(render, 5000);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const message = input.value.trim();
    if (!message) return;
    if (message.length > 1000) return showToast('Maksimal 1000 karakter');
    send.disabled = true;
    send.textContent = '...';
    const { error } = await sb.from('global_messages').insert({
      user_id: session.user.id, message
    });
    send.disabled = false;
    send.textContent = 'Kirim';
    if (error){
      showToast('Pesan gagal dikirim. Periksa SQL dan izin tabel.');
      console.error('Global chat send:', error.message);
      return;
    }
    input.value = '';
    await render();
    messagesEl.scrollTop = messagesEl.scrollHeight;
  });
  window.addEventListener('beforeunload', () => {
    if (GLOBAL_CHAT_TIMER) clearInterval(GLOBAL_CHAT_TIMER);
  }, { once:true });
}
