/* ============ INIT ============ */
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
  if (page === 'login') initLogin();
  if (page === 'register') initRegister();
  if (page === 'akun') initAkun();
});

/* ============ UTILS ============ */
const sb = window.supabaseClient;

function formatRupiah(v){
  return 'Rp ' + Number(v || 0).toLocaleString('id-ID');
}
function escapeHtml(s){
  return String(s ?? '').replace(/[&<>"']/g, m => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[m]));
}
function refreshIcons(){
  if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
}
function showToast(msg){
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ============ SHELL ============ */
function shellHeader(active){
  const link = (href, key, label) =>
    `<a href="${href}" class="${active === key ? 'active' : ''}">${label}</a>`;
  return `
  <header class="nav">
    <div class="nav-inner">
      <a href="index.html" class="logo">Zahr<span>Soft</span>°</a>
      <nav class="nav-links">
        ${link('produk.html','produk','Produk')}
        ${link('faq.html','faq','FAQ')}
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
    <a href="${href}" class="${active === key ? 'active' : ''}">
      <i data-lucide="${icon}"></i><span>${label}</span>
    </a>`;
  return `
  <nav class="bottom-nav" aria-label="Navigasi bawah">
    ${a('index.html','home','home','Home')}
    ${a('produk.html','produk','shopping-bag','Produk')}
    <a href="keranjang.html" class="${active === 'keranjang' ? 'active' : ''}">
      <i data-lucide="shopping-cart"></i><span>Keranjang</span>
      <span class="bn-count" data-cart-count>0</span>
    </a>
    ${a('faq.html','faq','help-circle','FAQ')}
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
    </div>
  </div>`;
}
function shellFooter(){
  return `
  <footer>
    <div class="wrap">
      <div class="foot-grid">
        <div>
          <a href="index.html" class="logo">Zahr<span>Soft</span>°</a>
          <p>Toko digital independen. Produk siap pakai, harga jujur, tanpa langganan.</p>
        </div>
        <div>
          <h4>Navigasi</h4>
          <ul>
            <li><a href="produk.html">Produk</a></li>
            <li><a href="keranjang.html">Keranjang</a></li>
            <li><a href="akun.html">Akun</a></li>
            <li><a href="faq.html">FAQ</a></li>
          </ul>
        </div>
        <div>
          <h4>Kontak</h4>
          <ul>
            <li><a href="mailto:hai@zahrsoft.digital">hai@zahrsoft.digital</a></li>
            <li><a href="tel:+6281234567890">+62 812 3456 7890</a></li>
          </ul>
        </div>
      </div>
      <div class="foot-bottom">
        <span>© 2025 ZahrSoft° Digital</span>
        <span>Dibuat dengan sengaja.</span>
      </div>
    </div>
  </footer>`;
}
function initShell(active){
  document.body.insertAdjacentHTML('afterbegin', shellHeader(active));
  document.body.insertAdjacentHTML('beforeend',
    shellBottom(active) + shellThemePanel() + shellFooter() + `<div class="toast" id="toast"></div>`
  );
  refreshIcons();
}

/* ============ THEME ============ */
function applyTheme(t){
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('zahrsoft-theme', t); } catch(e){}
  syncThemeActive(t);
}
function syncThemeActive(t){
  document.querySelectorAll('.theme-option').forEach(o =>
    o.classList.toggle('active', o.dataset.theme === t)
  );
}
function initThemePanel(){
  const panel = document.getElementById('themePanel');
  const btn = document.getElementById('themeBtn');
  const close = document.getElementById('themePanelClose');
  if (!panel || !btn) return;

  const current = localStorage.getItem('zahrsoft-theme') || 'brutalism';
  syncThemeActive(current);

  btn.addEventListener('click', e => { e.stopPropagation(); panel.classList.toggle('open'); });
  close?.addEventListener('click', () => panel.classList.remove('open'));
  document.querySelectorAll('.theme-option').forEach(o => {
    o.addEventListener('click', () => {
      applyTheme(o.dataset.theme);
      panel.classList.remove('open');
    });
  });
  document.addEventListener('click', e => {
    if (!panel.contains(e.target) && !btn.contains(e.target)) panel.classList.remove('open');
  });
}

/* ============ AUTH UI ============ */
async function initAuthUI(){
  const { data: { session } } = await sb.auth.getSession();
  renderAuthArea(session);
  sb.auth.onAuthStateChange((_e, s) => renderAuthArea(s));
}
function renderAuthArea(session){
  const el = document.querySelector('[data-auth-area]');
  if (!el) return;

  if (session?.user){
    const name = escapeHtml((session.user.email || 'user').split('@')[0]);
    el.innerHTML = `
      <span class="user-chip" title="${escapeHtml(session.user.email)}">
        <i data-lucide="user"></i><span>${name}</span>
      </span>
      <button class="btn dark sm" id="logoutBtn">
        <i data-lucide="log-out"></i><span>Keluar</span>
      </button>`;
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
  } else {
    el.innerHTML = `
      <a href="login.html" class="btn dark sm">
        <i data-lucide="log-in"></i><span>Masuk</span>
      </a>`;
  }
  refreshIcons();
}
async function logout(){
  await sb.auth.signOut();
  location.href = 'index.html';
}
async function requireAuth(next = 'akun.html'){
  const { data: { session } } = await sb.auth.getSession();
  if (!session){
    location.href = 'login.html?next=' + encodeURIComponent(next);
    return null;
  }
  return session;
}

/* ============ CART ============ */
const CART_KEY = 'zahrsoft-cart';

function getCart(){
  try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
  catch(e){ return []; }
}
function saveCart(cart){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadges();
}
function updateCartBadges(){
  const n = getCart().reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('[data-cart-count]').forEach(el => el.textContent = n);
}
function addToCart(product, plan, qty = 1){
  if (!product || !plan) return;
  const cart = getCart();
  const key = product.id + ':' + plan.id;
  const existing = cart.find(i => i.key === key);

  if (existing){
    existing.qty += qty;
  } else {
    cart.push({
      key,
      product_id: product.id,
      product_name: product.name,
      plan_id: plan.id,
      plan_name: plan.name,
      price: plan.price,
      old_price: plan.old_price || null,
      image: product.image,
      emoji: product.emoji || '📦',
      color: product.color || '#eee',
      qty
    });
  }
  saveCart(cart);
  showToast(`${product.name} ×${qty} ditambahkan`);
}
function removeCartItem(key){
  saveCart(getCart().filter(i => i.key !== key));
}
function changeCartQty(key, delta){
  const cart = getCart();
  const item = cart.find(i => i.key === key);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(cart);
}

/* ============ PRODUCT CARD ============ */
function productThumb(p, cls = ''){
  const badge = p.badge ? `<span class="product-badge">${escapeHtml(p.badge)}</span>` : '';
  return `
    <div class="thumb-wrap ${cls}" style="background:${p.color || '#eee'}" data-emoji="${escapeHtml(p.emoji || '📦')}">
      ${badge}
      <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy"
        onerror="this.closest('.thumb-wrap').classList.add('fallback');this.remove()">
    </div>`;
}
function productCardHTML(p){
  const plans = p.product_plans || [];
  const active = plans.filter(x => x.is_active !== false);
  const min = active.length ? Math.min(...active.map(x => x.price)) : 0;
  const out = p.is_active === false;

  return `
    <a class="product-card ${out ? 'is-out' : ''}" href="detail.html?id=${encodeURIComponent(p.id)}">
      ${productThumb(p)}
      <div class="product-cat">${escapeHtml(p.category)}</div>
      <h3 class="product-title">${escapeHtml(p.name)}</h3>
      <p class="product-desc">${escapeHtml(p.description || '')}</p>
      <div class="price-row">
        ${out
          ? `<span class="price">OUT OF STOCK</span>`
          : `<span class="price">${formatRupiah(min)}</span><span class="price-from">mulai</span>`
        }
      </div>
      <span class="btn add-btn card-link">
        <i data-lucide="arrow-right"></i> ${out ? 'STOK HABIS' : 'LIHAT DETAIL'}
      </span>
    </a>`;
}

/* ============ HOME ============ */
async function initHome(){
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;

  const { data, error } = await sb
    .from('products')
    .select('*, product_plans(price,is_active)')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .limit(3);

  if (error){
    grid.innerHTML = `<div class="empty-cart" style="grid-column:1/-1">Gagal memuat produk: ${escapeHtml(error.message)}</div>`;
    return;
  }
  grid.innerHTML = (data || []).map(productCardHTML).join('') ||
    `<div class="empty-cart" style="grid-column:1/-1">Belum ada produk.</div>`;
  refreshIcons();
}

/* ============ PRODUK ============ */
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

  await loadProduk('all');
}

async function loadProduk(filter){
  const grid = document.getElementById('productGrid');
  const { data, error } = await sb
    .from('products')
    .select('*, product_plans(*)')
    .order('sort_order', { ascending: true });

  if (error){
    grid.innerHTML = `<div class="empty-cart" style="grid-column:1/-1">Gagal memuat produk: ${escapeHtml(error.message)}</div>`;
    return;
  }
  PRODUK_CACHE = data || [];
  renderProduk(filter);
}

function renderProduk(filter = 'all'){
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  let list = PRODUK_CACHE;
  if (filter !== 'all'){
    list = list.filter(p => p.category === filter);
  }
  if (!list.length){
    grid.innerHTML = `<div class="empty-cart" style="grid-column:1/-1">Belum ada produk di kategori ini.</div>`;
    return;
  }
  grid.innerHTML = list.map(productCardHTML).join('');
  refreshIcons();
}

/* ============ DETAIL ============ */
let DETAIL_PRODUCT = null;
let DETAIL_PLAN = null;
let DETAIL_QTY = 1;

async function initDetail(){
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const root = document.getElementById('detailRoot');

  if (!id){
    root.innerHTML = `<div class="empty-cart">Produk tidak ditemukan. <a href="produk.html">Kembali ke katalog →</a></div>`;
    return;
  }

  const { data, error } = await sb
    .from('products')
    .select('*, product_plans(*)')
    .eq('id', id)
    .single();

  if (error || !data){
    root.innerHTML = `<div class="empty-cart">Produk tidak ditemukan. <a href="produk.html">Kembali ke katalog →</a></div>`;
    return;
  }

  DETAIL_PRODUCT = data;
  const plans = (data.product_plans || []).filter(x => x.is_active !== false);
  DETAIL_PLAN = plans[0] || null;
  DETAIL_QTY = 1;

  document.title = data.name + ' — ZahrSoft°';

  root.innerHTML = `
    <a href="produk.html" class="breadcrumb">
      <i data-lucide="arrow-left"></i> Kembali ke Produk
    </a>

    <div class="detail-banner ${data.image ? '' : 'fallback'}" style="background:${data.color || '#eee'}" data-emoji="${escapeHtml(data.emoji || '📦')}">
      ${data.badge ? `<span class="detail-badge">${escapeHtml(data.badge)}</span>` : ''}
      <img src="${escapeHtml(data.image)}" alt="${escapeHtml(data.name)}"
        onerror="this.closest('.detail-banner').classList.add('fallback');this.remove()">
    </div>

    <div class="detail-body">
      <div class="detail-logo" style="background:${data.color || '#eee'}">${escapeHtml(data.emoji || '📦')}</div>
      <div class="detail-cat">${escapeHtml(data.category)}</div>
      <h1 class="detail-title">${escapeHtml(data.name)}</h1>

      <div class="detail-stats">
        <span>★ ${Number(data.rating || 0).toFixed(1)}</span>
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
      <div class="plan-price">
        ${formatRupiah(p.price)}
        ${p.old_price ? `<s>${formatRupiah(p.old_price)}</s>` : ''}
      </div>
      <div class="plan-stock">Stok ${Number(p.stock || 0)}</div>
    </button>
  `).join('');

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
  row.innerHTML = `
    <span class="detail-price">${formatRupiah(DETAIL_PLAN.price)}</span>
    ${DETAIL_PLAN.old_price ? `<span class="detail-old">${formatRupiah(DETAIL_PLAN.old_price)}</span>` : ''}
  `;
  const btn = document.getElementById('detailAddBtn');
  if (btn){
    const out = DETAIL_PRODUCT?.is_active === false || DETAIL_PLAN.stock <= 0;
    btn.disabled = out;
    btn.innerHTML = out
      ? `<i data-lucide="x"></i> STOK HABIS`
      : `<i data-lucide="shopping-cart"></i> TAMBAH KE KERANJANG`;
    refreshIcons();
  }
}

document.addEventListener('click', e => {
  if (e.target.closest('#qtyMinus')){
    DETAIL_QTY = Math.max(1, DETAIL_QTY - 1);
    const el = document.getElementById('detailQty');
    if (el) el.textContent = DETAIL_QTY;
  }
  if (e.target.closest('#qtyPlus')){
    DETAIL_QTY++;
    const el = document.getElementById('detailQty');
    if (el) el.textContent = DETAIL_QTY;
  }
  if (e.target.closest('#detailAddBtn')){
    if (!DETAIL_PRODUCT || !DETAIL_PLAN) return;
    if (DETAIL_PLAN.stock <= 0) return;
    addToCart(DETAIL_PRODUCT, DETAIL_PLAN, DETAIL_QTY);
  }
});

/* ============ KERANJANG ============ */
async function initKeranjang(){
  renderCartPage();

  const { data: { session } } = await sb.auth.getSession();
  const btn = document.getElementById('checkoutBtn');
  if (btn && !session){
    btn.innerHTML = `<i data-lucide="log-in"></i> MASUK UNTUK CHECKOUT`;
  }
  refreshIcons();

  btn?.addEventListener('click', checkout);
}

function renderCartPage(){
  const container = document.getElementById('cartContainer');
  const summary = document.getElementById('cartSummary');
  const totalEl = document.getElementById('cartTotal');
  if (!container) return;

  const cart = getCart();

  if (!cart.length){
    summary.style.display = 'none';
    container.innerHTML = `
      <div class="empty-cart">
        Keranjang masih kosong.<br>
        <a href="produk.html">← Lihat produk</a>
      </div>`;
    return;
  }

  let total = 0;
  container.innerHTML = cart.map(item => {
    const subtotal = item.price * item.qty;
    total += subtotal;
    return `
      <div class="cart-page-item">
        <div class="thumb" style="background:${item.color || '#eee'}">
          ${item.image ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.product_name)}"
            onerror="this.remove();this.parentElement.textContent='${escapeHtml(item.emoji || '📦')}'">`
            : escapeHtml(item.emoji || '📦')}
        </div>
        <div class="info">
          <a href="detail.html?id=${encodeURIComponent(item.product_id)}" style="text-decoration:none;color:inherit">
            <div class="title">${escapeHtml(item.product_name)}</div>
          </a>
          <div class="meta">${escapeHtml(item.plan_name)} · ${formatRupiah(item.price)} / item</div>
          <div class="bottom">
            <div class="qty-selector">
              <button onclick="changeCartQty('${item.key}',-1);renderCartPage()">
                <i data-lucide="minus"></i>
              </button>
              <span>${item.qty}</span>
              <button onclick="changeCartQty('${item.key}',1);renderCartPage()">
                <i data-lucide="plus"></i>
              </button>
            </div>
            <span class="subtotal">${formatRupiah(subtotal)}</span>
            <button class="remove-btn" onclick="removeCartItem('${item.key}');renderCartPage()">
              Hapus
            </button>
          </div>
        </div>
      </div>`;
  }).join('');

  summary.style.display = 'block';
  totalEl.textContent = formatRupiah(total);
  refreshIcons();
}
window.renderCartPage = renderCartPage;
window.changeCartQty = changeCartQty;
window.removeCartItem = removeCartItem;

async function checkout(){
  const cart = getCart();
  if (!cart.length){
    showToast('Keranjang masih kosong');
    return;
  }

  const { data: { session } } = await sb.auth.getSession();
  if (!session){
    location.href = 'login.html?next=keranjang.html';
    return;
  }

  const btn = document.getElementById('checkoutBtn');
  if (btn) btn.disabled = true;

  const rows = cart.map(i => ({
    user_id: session.user.id,
    product_id: i.product_id,
    plan_id: i.plan_id,
    product_name: i.product_name,
    plan_name: i.plan_name,
    price: i.price,
    quantity: i.qty,
    total: i.price * i.qty,
    status: 'pending'
  }));

  const { error } = await sb.from('orders').insert(rows);

  if (error){
    if (btn) btn.disabled = false;
    showToast('Checkout gagal: ' + error.message);
    return;
  }

  localStorage.removeItem(CART_KEY);
  updateCartBadges();
  showToast('Checkout berhasil!');
  setTimeout(() => location.href = 'akun.html', 900);
}

/* ============ LOGIN ============ */
async function initLogin(){
  const { data: { session } } = await sb.auth.getSession();
  if (session){
    location.href = safeNext('akun.html');
    return;
  }

  const form = document.getElementById('loginForm');
  const msg = document.getElementById('formMsg');

  form?.addEventListener('submit', async e => {
    e.preventDefault();
    msg.className = 'form-msg';
    msg.textContent = '';

    const email = form.email.value.trim();
    const password = form.password.value;

    const { error } = await sb.auth.signInWithPassword({ email, password });

    if (error){
      msg.className = 'form-msg error show';
      msg.textContent = error.message;
      return;
    }
    msg.className = 'form-msg success show';
    msg.textContent = 'Berhasil masuk. Mengalihkan...';
    setTimeout(() => location.href = safeNext('akun.html'), 600);
  });
}

/* ============ REGISTER ============ */
async function initRegister(){
  const { data: { session } } = await sb.auth.getSession();
  if (session){
    location.href = safeNext('akun.html');
    return;
  }

  const form = document.getElementById('registerForm');
  const msg = document.getElementById('formMsg');

  form?.addEventListener('submit', async e => {
    e.preventDefault();
    msg.className = 'form-msg';
    msg.textContent = '';

    const email = form.email.value.trim();
    const password = form.password.value;
    const confirm = form.confirm.value;

    if (password.length < 6){
      msg.className = 'form-msg error show';
      msg.textContent = 'Password minimal 6 karakter.';
      return;
    }
    if (password !== confirm){
      msg.className = 'form-msg error show';
      msg.textContent = 'Konfirmasi password tidak sama.';
      return;
    }

    const { data, error } = await sb.auth.signUp({ email, password });

    if (error){
      msg.className = 'form-msg error show';
      msg.textContent = error.message;
      return;
    }

    if (data.session){
      msg.className = 'form-msg success show';
      msg.textContent = 'Akun dibuat. Mengalihkan...';
      setTimeout(() => location.href = safeNext('akun.html'), 600);
    } else {
      msg.className = 'form-msg success show';
      msg.textContent = 'Cek email kamu untuk verifikasi, lalu login.';
    }
  });
}

/* ============ AKUN ============ */
async function initAkun(){
  const session = await requireAuth('akun.html');
  if (!session) return;

  const emailEl = document.getElementById('accountEmail');
  if (emailEl) emailEl.textContent = session.user.email || '';

  const list = document.getElementById('ordersList');
  const { data, error } = await sb
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error){
    list.innerHTML = `<div class="empty-cart">Gagal memuat pesanan: ${escapeHtml(error.message)}</div>`;
    return;
  }

  if (!data || !data.length){
    list.innerHTML = `<div class="empty-cart">Belum ada pesanan. <a href="produk.html">Mulai belanja →</a></div>`;
    return;
  }

  list.innerHTML = data.map(o => `
    <div class="order-card">
      <div>
        <div class="on">${escapeHtml(o.product_name || '-')}</div>
        <div class="om">${escapeHtml(o.plan_name || '-')} · ${o.quantity}× ${formatRupiah(o.price)}</div>
        <div class="om">${new Date(o.created_at).toLocaleString('id-ID')}</div>
      </div>
      <div style="text-align:right">
        <div class="op">${formatRupiah(o.total)}</div>
        <span class="status-pill">${escapeHtml(o.status || 'pending')}</span>
      </div>
    </div>
  `).join('');
  refreshIcons();
}

function safeNext(fallback = 'akun.html'){
  const n = new URLSearchParams(location.search).get('next');
  return n && !n.startsWith('http') ? n : fallback;
}
