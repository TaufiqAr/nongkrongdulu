// ==================== 1. HELPER & INITIAL DATA ====================
const $ = (sel) => document.querySelector(sel);
const fmt = (num) => {
  const n = Number(num);
  return 'Rp ' + (Number.isFinite(n) ? Math.round(n) : 0).toLocaleString('id-ID');
};
const esc = (str) => String(str ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dateKey = (ts) => new Date(ts).toLocaleDateString('en-CA');

const CATEGORIES = ['Minuman', 'Makanan', 'Snack'];

const FALLBACK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360">
      <rect width="100%" height="100%" fill="#EFE6DC"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#8C583A" font-family="sans-serif" font-weight="bold" font-size="22">nongkrongdulu.</text>
    </svg>`
  );

// Konversi file gambar yang diupload user menjadi JPEG terkompresi agar ringan & sesuai ukuran kartu
function convertFileToJpeg(file, maxWidth = 520, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('File gambar tidak valid'));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

// Data Menu Bawaan (menggunakan foto menu seperti versi awal)
const SEED_MENU = [
  { id: 1, name: 'Kopi Susu Gula Aren', cat: 'Minuman', price: 22000, stock: 45, img: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=480&q=80' },
  { id: 2, name: 'Iced Americano', cat: 'Minuman', price: 18000, stock: 40, img: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=480&q=80' },
  { id: 3, name: 'Caramel Macchiato', cat: 'Minuman', price: 26000, stock: 30, img: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=480&q=80' },
  { id: 4, name: 'Matcha Latte Creamy', cat: 'Minuman', price: 25000, stock: 28, img: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=480&q=80' },
  { id: 5, name: 'Signature Hot Chocolate', cat: 'Minuman', price: 21000, stock: 32, img: 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=480&q=80' },
  { id: 6, name: 'Lychee Iced Tea', cat: 'Minuman', price: 17000, stock: 35, img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=480&q=80' },
  { id: 7, name: 'Nasi Goreng Kampung', cat: 'Makanan', price: 28000, stock: 20, img: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=480&q=80' },
  { id: 8, name: 'Chicken Katsu Curry Rice', cat: 'Makanan', price: 34000, stock: 16, img: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?auto=format&fit=crop&w=480&q=80' },
  { id: 9, name: 'Spaghetti Beef Bolognese', cat: 'Makanan', price: 32000, stock: 18, img: 'https://images.unsplash.com/photo-1622973536968-3ead9e780960?auto=format&fit=crop&w=480&q=80' },
  { id: 10, name: 'Club Sandwich Smoked Beef', cat: 'Makanan', price: 26000, stock: 15, img: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=480&q=80' },
  { id: 11, name: 'Butter Croissant', cat: 'Snack', price: 19000, stock: 22, img: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=480&q=80' },
  { id: 12, name: 'Truffle French Fries', cat: 'Snack', price: 18000, stock: 30, img: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=480&q=80' },
  { id: 13, name: 'Churros Cokelat Karamel', cat: 'Snack', price: 20000, stock: 24, img: 'https://images.unsplash.com/photo-1624371414361-e670edf4898d?auto=format&fit=crop&w=480&q=80' },
  { id: 14, name: 'Classic Fudgy Brownies', cat: 'Snack', price: 22000, stock: 9, img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=480&q=80' }
];

const SEED_USERS = [
  { id: 1, name: 'Daffa Owner', user: 'owner', pass: 'owner123', role: 'superadmin' },
  { id: 2, name: 'Nadia Kasir', user: 'kasir', pass: 'kasir123', role: 'admin' }
];

const PROMOS = [
  { label: 'Tanpa Promo', type: 'percent', val: 0 },
  { label: 'Member Nongkrong (10%)', type: 'percent', val: 10 },
  { label: 'Happy Hour (15%)', type: 'percent', val: 15 },
  { label: 'Voucher Potongan Rp 5.000', type: 'fixed', val: 5000 }
];

const loadLS = (key, def) => {
  try { return JSON.parse(localStorage.getItem(key)) || def; } catch { return def; }
};

function saveLS(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    return true;
  } catch (err) {
    toast('Penyimpanan browser penuh! Gunakan foto berukuran lebih kecil.', 'err');
    return false;
  }
}

const DB = {
  menu: loadLS('nd_menu_v4', SEED_MENU),
  users: loadLS('nd_users_v4', SEED_USERS),
  trx: loadLS('nd_trx_v4', null)
};

if (!DB.trx) {
  DB.trx = [];
  let counter = 1;
  for (let d = 6; d >= 0; d--) {
    const countPerDay = d === 0 ? 3 : 4 + (d % 3);
    for (let k = 0; k < countPerDay; k++) {
      const dt = new Date();
      dt.setDate(dt.getDate() - d);
      dt.setHours(10 + k * 2, 20, 0, 0);
      const m1 = SEED_MENU[(d * 2 + k) % 6];
      const m2 = SEED_MENU[6 + ((d + k) % 8)];
      const items = [
        { id: m1.id, name: m1.name, cat: m1.cat, price: m1.price, qty: 1 + (k % 2) },
        { id: m2.id, name: m2.name, cat: m2.cat, price: m2.price, qty: 1 }
      ];
      const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
      const tax = Math.round(sub * 0.1);
      DB.trx.push({
        id: `ND-${dateKey(dt).replace(/-/g, '')}-${String(counter++).padStart(3, '0')}`,
        ts: dt.getTime(),
        cashier: 'Nadia Kasir',
        type: k % 2 === 0 ? 'Dine-in' : 'Takeaway',
        table: k % 2 === 0 ? `Meja 0${k + 1}` : '-',
        items,
        sub,
        disc: 0,
        tax,
        total: sub + tax,
        pay: ['Tunai', 'QRIS', 'Debit'][k % 3],
        cash: sub + tax,
        change: 0,
        note: ''
      });
    }
  }
  saveLS('nd_trx_v4', DB.trx);
}

const syncDB = () => {
  const okMenu = saveLS('nd_menu_v4', DB.menu);
  const okUsers = saveLS('nd_users_v4', DB.users);
  const okTrx = saveLS('nd_trx_v4', DB.trx);
  return okMenu && okUsers && okTrx;
};

// ==================== 2. APP STATE ====================
const state = {
  user: JSON.parse(sessionStorage.getItem('nd_session')) || null,
  page: 'dashboard',
  cat: 'Semua',
  menuManageCat: 'Semua',
  search: '',
  cart: [],
  orderType: 'Dine-in',
  tableNo: 'Meja 01',
  note: '',
  promoIdx: 0,
  payMethod: 'Tunai',
  cashInput: '',
  pendingImgData: '',
  isProcessingImg: false,
  loginError: '',
  charts: []
};

const isSuperAdmin = () => state.user?.role === 'superadmin';

function brandLogoHTML(sizeClass = 'brand-logo-sm') {
  return `
    <div class="brand-logo ${sizeClass}">
      <span class="word-main">nongkrong</span><span class="word-accent">dulu</span><span class="dot"></span>
    </div>
  `;
}

function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${type === 'ok' ? 'toast-ok' : 'toast-err'}`;
  el.innerHTML = `<i data-lucide="${type === 'ok' ? 'check-circle-2' : 'alert-circle'}" style="width:16px;height:16px"></i><span>${esc(msg)}</span>`;
  $('#toast-container').appendChild(el);
  lucide.createIcons();
  setTimeout(() => el.remove(), 2800);
}

function openModal(html) {
  const overlay = $('#modal-overlay');
  overlay.innerHTML = html;
  overlay.classList.remove('hidden');
  lucide.createIcons();
}

function closeModal() {
  $('#modal-overlay').classList.add('hidden');
  $('#modal-overlay').innerHTML = '';
}

// ==================== 3. AUTHENTICATION (NOTIFIKASI ERROR DI ATAS TOMBOL MASUK) ====================
function handleLogin(username, password) {
  const found = DB.users.find((u) => u.user === username.trim() && u.pass === password.trim());
  if (!found) {
    state.loginError = 'Username atau password tidak sesuai!';
    renderLogin(username);
    return;
  }

  state.loginError = '';
  state.user = found;
  sessionStorage.setItem('nd_session', JSON.stringify(found));
  state.page = isSuperAdmin() ? 'dashboard' : 'pos';
  renderShell();
  toast(`Selamat bertugas, ${found.name}!`);
}

function handleLogout() {
  state.user = null;
  state.cart = [];
  state.loginError = '';
  sessionStorage.removeItem('nd_session');
  renderLogin();
}

let loginAnimFrame = null;

function renderLogin(savedUsername = '') {
  if (loginAnimFrame) cancelAnimationFrame(loginAnimFrame);

  $('#app').innerHTML = `
    <div class="login-wrapper" id="login-stage">
      <!-- Canvas Animasi Interaktif: Biji Kopi Melayang, Partikel Karamel & Jaring Cahaya -->
      <canvas id="login-canvas"></canvas>
      <div class="login-halo"></div>

      <div class="login-card">
        <div class="login-header">
          ${brandLogoHTML('brand-logo-lg')}
          <p class="login-subtitle">Coffee & Eatery Point of Sale System</p>
        </div>
        <form class="login-body" onsubmit="event.preventDefault(); handleLogin($('#in-user').value, $('#in-pass').value)">
          <div class="form-group">
            <label>Username</label>
            <input id="in-user" type="text" value="${esc(savedUsername)}" placeholder="Masukkan username..." required autocomplete="username" />
          </div>
          <div class="form-group">
            <label>Password</label>
            <input id="in-pass" type="password" placeholder="Masukkan password..." required autocomplete="current-password" />
          </div>

          ${state.loginError ? `
            <div class="login-alert">
              <i data-lucide="alert-circle" style="width:16px;height:16px;flex-shrink:0"></i>
              <span>${esc(state.loginError)}</span>
            </div>
          ` : ''}

          <button type="submit" class="btn btn-primary w-full" style="margin-top:0.2rem">Masuk ke Sistem</button>
        </form>
      </div>
    </div>
  `;
  lucide.createIcons();
  initLoginCanvas();
}

function initLoginCanvas() {
  const canvas = $('#login-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  const mouse = { x: w / 2, y: h / 2, active: false };

  const onResize = () => {
    if (!document.body.contains(canvas)) return;
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  const onMouseMove = (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  };

  window.addEventListener('resize', onResize);
  window.addEventListener('mousemove', onMouseMove);

  // 1. Partikel Emas Karamel (Constellation + Reaksi Kursor)
  const particles = Array.from({ length: 55 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.65,
    vy: -0.25 - Math.random() * 0.55,
    r: 1.5 + Math.random() * 2.5,
    alpha: 0.35 + Math.random() * 0.55
  }));

  // 2. Biji Kopi Melayang & Berputar
  const beans = Array.from({ length: 14 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    size: 11 + Math.random() * 11,
    speedY: 0.35 + Math.random() * 0.55,
    swayAmp: 0.4 + Math.random() * 0.8,
    swayPhase: Math.random() * Math.PI * 2,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.025,
    opacity: 0.16 + Math.random() * 0.22
  }));

  function drawCoffeeBean(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.globalAlpha = b.opacity;

    // Badan biji kopi oval
    const grad = ctx.createRadialGradient(-b.size * 0.25, -b.size * 0.2, 2, 0, 0, b.size);
    grad.addColorStop(0, '#C87D32');
    grad.addColorStop(0.6, '#5C3824');
    grad.addColorStop(1, '#26140C');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, b.size * 0.68, b.size, 0, 0, Math.PI * 2);
    ctx.fill();

    // Garis belahan khas di tengah biji kopi
    ctx.strokeStyle = '#140A06';
    ctx.lineWidth = Math.max(1.5, b.size * 0.11);
    ctx.beginPath();
    ctx.moveTo(0, -b.size * 0.78);
    ctx.bezierCurveTo(b.size * 0.26, -b.size * 0.25, -b.size * 0.26, b.size * 0.25, 0, b.size * 0.78);
    ctx.stroke();

    ctx.restore();
  }

  let tick = 0;
  function animate() {
    if (!document.body.contains(canvas)) {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      return;
    }

    tick += 0.015;
    ctx.clearRect(0, 0, w, h);

    // Gelombang cahaya aroma hangat di bagian bawah
    for (let wave = 0; wave < 2; wave++) {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 40) {
        const y =
          h -
          70 -
          wave * 35 +
          Math.sin(x * 0.004 + tick * (1.2 + wave * 0.4) + wave) * 24;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = wave === 0 ? 'rgba(200, 125, 50, 0.07)' : 'rgba(247, 235, 221, 0.04)';
      ctx.fill();
    }

    // Update & gambar biji kopi
    beans.forEach((b) => {
      b.y -= b.speedY;
      b.x += Math.sin(tick + b.swayPhase) * b.swayAmp;
      b.angle += b.spin;
      if (b.y < -30) {
        b.y = h + 30;
        b.x = Math.random() * w;
      }
      drawCoffeeBean(b);
    });

    // Update & gambar partikel emas + garis koneksi
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      // Interaksi halus menjauh/mengorbit kursor mouse
      if (mouse.active) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130 && dist > 1) {
          p.x += (dx / dist) * 1.1;
          p.y += (dy / dist) * 1.1;
        }
      }

      // Titik cahaya karamel
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(226, 165, 92, ${p.alpha})`;
      ctx.fill();

      // Garis jaring halus antar partikel berdekatan
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const d = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (d < 115) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(200, 125, 50, ${(1 - d / 115) * 0.22})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    loginAnimFrame = requestAnimationFrame(animate);
  }

  animate();
}

// ==================== 4. MAIN SHELL & NAVIGATION ====================
function renderShell() {
  const navMenus = [
    { id: 'dashboard', label: 'Dashboard & Grafik', icon: 'bar-chart-3', ownerOnly: true },
    { id: 'pos', label: 'Kasir (POS)', icon: 'shopping-bag', ownerOnly: false },
    { id: 'history', label: 'Riwayat Transaksi', icon: 'receipt', ownerOnly: false },
    { id: 'menu', label: 'Kelola Menu & Stok', icon: 'coffee', ownerOnly: true },
    { id: 'users', label: 'Kelola Akun', icon: 'users', ownerOnly: true }
  ].filter((item) => !item.ownerOnly || isSuperAdmin());

  $('#app').innerHTML = `
    <div class="app-layout">
      <aside class="sidebar no-print">
        <div>
          <div class="sidebar-brand">
            ${brandLogoHTML('brand-logo-sm')}
            <div>
              <span class="role-pill ${isSuperAdmin() ? 'role-owner' : 'role-kasir'}">
                ${isSuperAdmin() ? 'Super Admin' : 'Admin Kasir'}
              </span>
            </div>
          </div>
          <nav class="nav-list">
            ${navMenus.map((m) => `
              <button class="nav-item ${state.page === m.id ? 'active' : ''}" onclick="navigate('${m.id}')">
                <i data-lucide="${m.icon}" style="width:18px;height:18px"></i>
                <span>${m.label}</span>
              </button>
            `).join('')}
          </nav>
        </div>

        <div class="sidebar-footer">
          <div class="user-info">
            <div class="avatar-circle">${esc(state.user.name.charAt(0).toUpperCase())}</div>
            <div>
              <div style="font-size:0.82rem;font-weight:700;color:#fff">${esc(state.user.name)}</div>
              <div style="font-size:0.7rem;color:#B8A699">${isSuperAdmin() ? 'Owner Access' : 'Cashier Access'}</div>
            </div>
          </div>
          <button class="btn btn-danger-soft btn-sm" onclick="handleLogout()" title="Keluar">
            <i data-lucide="log-out" style="width:15px;height:15px"></i>
          </button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar no-print">
          <div>
            <h1 id="topbar-title">Dashboard</h1>
            <p id="live-time"></p>
          </div>
          <span class="badge badge-brown">Shift Aktif • Bogor</span>
        </header>
        <main id="page-container" class="content-scroll"></main>
      </div>
    </div>
  `;

  updateClock();
  navigate(state.page);
}

function navigate(page) {
  if (!isSuperAdmin() && ['dashboard', 'menu', 'users'].includes(page)) page = 'pos';
  state.page = page;

  state.charts.forEach((c) => c.destroy());
  state.charts = [];

  const titles = {
    dashboard: 'Ringkasan Bisnis & Grafik Penjualan',
    pos: 'Kasir Pemesanan (Point of Sale)',
    history: 'Riwayat Transaksi & Struk',
    menu: 'Manajemen Menu & Stok Bahan',
    users: 'Manajemen Hak Akses Pengguna'
  };
  $('#topbar-title').textContent = titles[page] || 'nongkrongdulu';

  document.querySelectorAll('.nav-item').forEach((btn) => {
    const active = btn.getAttribute('onclick').includes(`'${page}'`);
    btn.classList.toggle('active', active);
  });

  const container = $('#page-container');
  if (page === 'dashboard') viewDashboard(container);
  else if (page === 'pos') viewPOS(container);
  else if (page === 'history') viewHistory(container);
  else if (page === 'menu') viewMenu(container);
  else if (page === 'users') viewUsers(container);

  lucide.createIcons();
}

// ==================== 5. DASHBOARD & GRAFIK (DENGAN ANIMASI MASUK) ====================
function viewDashboard(container) {
  const todayStr = dateKey(Date.now());
  const todayTrx = DB.trx.filter((t) => dateKey(t.ts) === todayStr);
  const sumTotal = (arr) => arr.reduce((a, b) => a + (Number(b.total) || 0), 0);
  const sumItems = (arr) => arr.reduce((a, b) => a + b.items.reduce((x, y) => x + y.qty, 0), 0);

  const last7Days = [...Array(7)].map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const key = dateKey(d);
    const total = sumTotal(DB.trx.filter((t) => dateKey(t.ts) === key));
    return {
      label: d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }),
      total
    };
  });

  const catSales = { Minuman: 0, Makanan: 0, Snack: 0 };
  DB.trx.forEach((t) => {
    t.items.forEach((i) => {
      const menuObj = DB.menu.find((m) => m.id === i.id);
      const cat = i.cat || menuObj?.cat || 'Minuman';
      catSales[cat] = (catSales[cat] || 0) + i.qty;
    });
  });

  const productCount = {};
  DB.trx.forEach((t) => t.items.forEach((i) => {
    productCount[i.name] = (productCount[i.name] || 0) + i.qty;
  }));
  const topMenus = Object.entries(productCount).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const lowStockMenus = DB.menu.filter((m) => m.stock <= 10);

  container.innerHTML = `
    <div class="kpi-grid">
      <div class="card kpi-card dash-anim delay-1">
        <div>
          <div class="kpi-label">Omzet Hari Ini</div>
          <div class="kpi-value">${fmt(sumTotal(todayTrx))}</div>
          <div class="kpi-sub">${todayTrx.length} transaksi hari ini</div>
        </div>
        <div class="kpi-icon"><i data-lucide="wallet"></i></div>
      </div>
      <div class="card kpi-card dash-anim delay-2">
        <div>
          <div class="kpi-label">Total Pendapatan</div>
          <div class="kpi-value">${fmt(sumTotal(DB.trx))}</div>
          <div class="kpi-sub">Akumulasi keseluruhan</div>
        </div>
        <div class="kpi-icon"><i data-lucide="trending-up"></i></div>
      </div>
      <div class="card kpi-card dash-anim delay-3">
        <div>
          <div class="kpi-label">Menu Terjual</div>
          <div class="kpi-value">${sumItems(DB.trx)} Item</div>
          <div class="kpi-sub">${sumItems(todayTrx)} item hari ini</div>
        </div>
        <div class="kpi-icon"><i data-lucide="coffee"></i></div>
      </div>
      <div class="card kpi-card dash-anim delay-4">
        <div>
          <div class="kpi-label">Stok Menipis</div>
          <div class="kpi-value" style="color:${lowStockMenus.length ? 'var(--danger)' : 'var(--success)'}">${lowStockMenus.length} Menu</div>
          <div class="kpi-sub">Batas aman &le; 10 porsi</div>
        </div>
        <div class="kpi-icon"><i data-lucide="alert-triangle"></i></div>
      </div>
    </div>

    <div class="charts-grid">
      <div class="card dash-anim delay-4">
        <h3 style="font-size:0.95rem;font-weight:800;color:var(--espresso)">Grafik Omzet 7 Hari Terakhir</h3>
        <p style="font-size:0.75rem;color:var(--text-muted)">Perbandingan pendapatan harian kafe</p>
        <div class="chart-box"><canvas id="revenueChart"></canvas></div>
      </div>
      <div class="card dash-anim delay-5">
        <h3 style="font-size:0.95rem;font-weight:800;color:var(--espresso)">Proporsi Kategori</h3>
        <p style="font-size:0.75rem;color:var(--text-muted)">Jumlah item terjual per kategori</p>
        <div class="chart-box"><canvas id="categoryChart"></canvas></div>
      </div>
    </div>

    <div class="charts-grid" style="grid-template-columns: 1fr 1fr;">
      <div class="card dash-anim delay-5">
        <h3 style="font-size:0.95rem;font-weight:800;margin-bottom:0.8rem">Menu Paling Laris</h3>
        ${topMenus.map(([name, qty], idx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:0.6rem 0;border-bottom:1px dashed var(--border-sand)">
            <span style="font-size:0.84rem;font-weight:600"><b>#${idx + 1}</b> ${esc(name)}</span>
            <span class="badge badge-brown">${qty} terjual</span>
          </div>
        `).join('')}
      </div>

      <div class="card dash-anim delay-6">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.8rem">
          <h3 style="font-size:0.95rem;font-weight:800">Peringatan Stok Rendah</h3>
          <button class="btn btn-outline btn-sm" onclick="navigate('menu')">Atur Stok</button>
        </div>
        ${lowStockMenus.length ? lowStockMenus.map((m) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px dashed var(--border-sand)">
            <div style="display:flex;align-items:center">
              <img src="${m.img || FALLBACK_SVG}" onerror="this.src='${FALLBACK_SVG}'" class="menu-thumb" style="width:36px;height:36px" />
              <span style="font-size:0.84rem;font-weight:600">${esc(m.name)}</span>
            </div>
            <span class="badge badge-red">Sisa ${m.stock}</span>
          </div>
        `).join('') : '<p style="font-size:0.84rem;color:var(--text-muted)">Semua stok menu dalam kondisi aman.</p>'}
      </div>
    </div>
  `;

  const ctxRev = $('#revenueChart');
  if (ctxRev) {
    state.charts.push(new Chart(ctxRev, {
      type: 'bar',
      data: {
        labels: last7Days.map((d) => d.label),
        datasets: [{
          label: 'Pendapatan (Rp)',
          data: last7Days.map((d) => d.total),
          backgroundColor: '#C87D32',
          hoverBackgroundColor: '#4A3228',
          borderRadius: 8,
          maxBarThickness: 38
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 900, easing: 'easeOutQuart' },
        plugins: { legend: { display: false } },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#EFE7DF' },
            ticks: { callback: (v) => 'Rp ' + (v / 1000) + 'k', font: { family: 'Plus Jakarta Sans', size: 11 } }
          },
          x: { grid: { display: false }, ticks: { font: { family: 'Plus Jakarta Sans', size: 11 } } }
        }
      }
    }));
  }

  const ctxCat = $('#categoryChart');
  if (ctxCat) {
    state.charts.push(new Chart(ctxCat, {
      type: 'doughnut',
      data: {
        labels: Object.keys(catSales),
        datasets: [{
          data: Object.values(catSales),
          backgroundColor: ['#4A3228', '#C87D32', '#E2B47D'],
          borderWidth: 2,
          borderColor: '#FFFFFF'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { animateRotate: true, duration: 950 },
        cutout: '64%',
        plugins: {
          legend: { position: 'bottom', labels: { font: { family: 'Plus Jakarta Sans', size: 12 } } }
        }
      }
    }));
  }
}

// ==================== 6. KASIR (POS) — TERPISAH PER KATEGORI ====================
function viewPOS(container) {
  const filterTabs = ['Semua', ...CATEGORIES];
  const calc = calculateCart();

  container.innerHTML = `
    <div class="pos-grid">
      <section>
        <div class="pos-toolbar">
          <div class="cat-pills">
            ${filterTabs.map((c) => `
              <button class="chip ${state.cat === c ? 'active' : ''}" onclick="state.cat='${c}'; navigate('pos')">${c}</button>
            `).join('')}
          </div>
          <div style="width:240px">
            <input type="text" placeholder="Cari menu favorit..." value="${esc(state.search)}"
              oninput="state.search=this.value; renderGroupedMenuContainer()" />
          </div>
        </div>

        <div id="pos-menu-container">
          ${buildGroupedMenuHTML()}
        </div>
      </section>

      <aside class="cart-panel">
        <div class="cart-header">
          <strong style="font-size:0.92rem">Keranjang Pesanan</strong>
          <button class="btn btn-sm" style="background:rgba(255,255,255,0.12);color:#F7EBDD" onclick="clearCart()">Reset</button>
        </div>

        <div style="padding:0.75rem;background:var(--latte-bg);border-bottom:1px solid var(--border-sand);display:grid;grid-template-columns:1fr 1fr;gap:0.5rem">
          <select onchange="state.orderType=this.value; navigate('pos')">
            <option value="Dine-in" ${state.orderType === 'Dine-in' ? 'selected' : ''}>Dine-in (Makan Sini)</option>
            <option value="Takeaway" ${state.orderType === 'Takeaway' ? 'selected' : ''}>Takeaway (Bungkus)</option>
          </select>
          <input type="text" value="${esc(state.tableNo)}" ${state.orderType === 'Takeaway' ? 'disabled' : ''}
            placeholder="Nomor Meja" oninput="state.tableNo=this.value" />
        </div>

        <div class="cart-items">
          ${state.cart.length === 0 ? `
            <div style="text-align:center;color:var(--text-muted);padding:2rem 1rem;font-size:0.82rem">
              Belum ada pesanan dipilih.<br>Klik gambar menu di samping untuk menambahkan.
            </div>
          ` : state.cart.map((c) => {
            const m = DB.menu.find((x) => x.id === c.id);
            return `
              <div class="cart-item">
                <img src="${m.img || FALLBACK_SVG}" onerror="this.src='${FALLBACK_SVG}'" alt="${esc(m.name)}" />
                <div style="flex:1;min-width:0">
                  <div style="font-size:0.82rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.name)}</div>
                  <div style="font-size:0.75rem;color:var(--caramel);font-weight:700">${fmt(m.price * c.qty)}</div>
                </div>
                <div class="qty-controls">
                  <button class="qty-btn" onclick="updateQty(${c.id}, -1)">-</button>
                  <span style="font-size:0.82rem;font-weight:800;min-width:18px;text-align:center">${c.qty}</span>
                  <button class="qty-btn plus" onclick="updateQty(${c.id}, 1)">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="cart-footer">
          <input type="text" placeholder="Catatan dapur (contoh: less sugar, pedas)..." value="${esc(state.note)}" oninput="state.note=this.value" />
          <select onchange="state.promoIdx=+this.value; navigate('pos')">
            ${PROMOS.map((p, idx) => `<option value="${idx}" ${state.promoIdx === idx ? 'selected' : ''}>${p.label}</option>`).join('')}
          </select>

          <div class="summary-row"><span>Subtotal</span><b>${fmt(calc.sub)}</b></div>
          <div class="summary-row" style="color:var(--success)"><span>Diskon Promo</span><b>-${fmt(calc.disc)}</b></div>
          <div class="summary-row"><span>Pajak PB1 (10%)</span><b>${fmt(calc.tax)}</b></div>
          <div class="summary-total"><span>Total Bayar</span><span style="color:var(--caramel)">${fmt(calc.total)}</span></div>

          <div class="pay-methods">
            ${['Tunai', 'QRIS', 'Debit'].map((m) => `
              <button type="button" class="pay-chip ${state.payMethod === m ? 'active' : ''}"
                onclick="state.payMethod='${m}'; navigate('pos')">${m}</button>
            `).join('')}
          </div>

          ${state.payMethod === 'Tunai' ? `
            <input type="number" placeholder="Nominal uang tunai diterima (Rp)..." value="${state.cashInput}"
              oninput="state.cashInput=this.value; updateChangeDisplay()" />
            <div id="change-info" style="font-size:0.78rem;font-weight:700;text-align:right"></div>
          ` : ''}

          <button class="btn btn-primary w-full" onclick="processCheckout()">
            <i data-lucide="printer" style="width:16px;height:16px"></i> Bayar & Cetak Struk
          </button>
        </div>
      </aside>
    </div>
  `;
  updateChangeDisplay();
}

function buildGroupedMenuHTML() {
  const keyword = state.search.toLowerCase();
  const targetCats = state.cat === 'Semua' ? CATEGORIES : [state.cat];

  const sectionsHTML = targetCats.map((catName) => {
    const items = DB.menu.filter(
      (m) => m.cat === catName && m.name.toLowerCase().includes(keyword)
    );
    if (!items.length) return '';

    return `
      <div class="category-section">
        <div class="category-section-header">
          <h3 class="category-section-title">Menu ${esc(catName)}</h3>
          <span class="badge badge-brown">${items.length} item</span>
        </div>
        <div class="menu-cards-grid">
          ${items.map((m) => `
            <div class="product-card ${m.stock <= 0 ? 'out-stock' : ''}" onclick="addToCart(${m.id})">
              <div class="product-img-wrap">
                <img src="${m.img || FALLBACK_SVG}" onerror="this.src='${FALLBACK_SVG}'" alt="${esc(m.name)}" />
                <span class="product-cat-badge">${esc(m.cat)}</span>
              </div>
              <div class="product-info">
                <div class="product-title">${esc(m.name)}</div>
                <div class="product-meta">
                  <span class="product-price">${fmt(m.price)}</span>
                  <span class="product-stock" style="${m.stock <= 5 ? 'color:var(--danger)' : ''}">
                    ${m.stock <= 0 ? 'Habis' : `Stok: ${m.stock}`}
                  </span>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');

  return sectionsHTML || `<div class="card" style="text-align:center;color:var(--text-muted)">Menu yang dicari tidak ditemukan.</div>`;
}

function renderGroupedMenuContainer() {
  const container = $('#pos-menu-container');
  if (container) container.innerHTML = buildGroupedMenuHTML();
}

function addToCart(id) {
  const item = DB.menu.find((m) => m.id === id);
  if (!item || item.stock <= 0) return;
  const exist = state.cart.find((c) => c.id === id);
  if (exist) {
    if (exist.qty >= item.stock) return toast(`Stok ${item.name} tidak mencukupi!`, 'err');
    exist.qty++;
  } else {
    state.cart.push({ id, qty: 1 });
  }
  navigate('pos');
}

function updateQty(id, delta) {
  const idx = state.cart.findIndex((c) => c.id === id);
  if (idx === -1) return;
  const menu = DB.menu.find((m) => m.id === id);
  if (delta > 0 && state.cart[idx].qty >= menu.stock) return toast('Batas maksimal stok tercapai!', 'err');
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
  navigate('pos');
}

function clearCart() {
  state.cart = [];
  state.promoIdx = 0;
  state.cashInput = '';
  state.note = '';
  navigate('pos');
}

function calculateCart() {
  const sub = state.cart.reduce((sum, c) => {
    const m = DB.menu.find((x) => x.id === c.id);
    return sum + (m ? m.price * c.qty : 0);
  }, 0);
  const promo = PROMOS[state.promoIdx];
  const disc = Math.min(sub, promo.type === 'percent' ? Math.round((sub * promo.val) / 100) : promo.val);
  const tax = Math.round((sub - disc) * 0.1);
  return { sub, disc, tax, total: sub - disc + tax };
}

function updateChangeDisplay() {
  const el = $('#change-info');
  if (!el || !state.cashInput) return;
  const total = calculateCart().total;
  const diff = Number(state.cashInput) - total;
  el.style.color = diff < 0 ? 'var(--danger)' : 'var(--success)';
  el.textContent = diff < 0 ? `Kurang: ${fmt(Math.abs(diff))}` : `Kembalian: ${fmt(diff)}`;
}

function processCheckout() {
  if (!state.cart.length) return toast('Keranjang masih kosong!', 'err');
  const calc = calculateCart();
  const cash = Number(state.cashInput) || 0;
  if (state.payMethod === 'Tunai' && cash < calc.total) {
    return toast('Uang tunai yang diterima masih kurang!', 'err');
  }

  const items = state.cart.map((c) => {
    const m = DB.menu.find((x) => x.id === c.id);
    m.stock -= c.qty;
    return { id: m.id, name: m.name, cat: m.cat, price: m.price, qty: c.qty };
  });

  const trx = {
    id: `ND-${dateKey(Date.now()).replace(/-/g, '')}-${String(DB.trx.length + 1).padStart(3, '0')}`,
    ts: Date.now(),
    cashier: state.user.name,
    type: state.orderType,
    table: state.orderType === 'Dine-in' ? state.tableNo : '-',
    items,
    sub: calc.sub,
    disc: calc.disc,
    tax: calc.tax,
    total: calc.total,
    pay: state.payMethod,
    cash: state.payMethod === 'Tunai' ? cash : calc.total,
    change: state.payMethod === 'Tunai' ? cash - calc.total : 0,
    note: state.note
  };

  DB.trx.unshift(trx);
  syncDB();
  clearCart();
  showReceiptModal(trx);
  toast('Pembayaran berhasil dicatat!');
}

function showReceiptModal(trx) {
  openModal(`
    <div class="modal-box" style="max-width:360px">
      <div id="receipt-area" style="padding:1.4rem;font-family:monospace;font-size:0.8rem;color:#111">
        <div style="text-align:center;border-bottom:1px dashed #999;padding-bottom:0.8rem">
          <strong style="font-size:1.1rem;letter-spacing:-0.5px">nongkrongdulu.</strong>
          <div style="font-size:0.72rem;color:#555">Jl. Raya Pajajaran No. 88, Bogor</div>
        </div>
        <div style="padding:0.7rem 0;border-bottom:1px dashed #999;font-size:0.74rem">
          <div>No. Struk : <b>${trx.id}</b></div>
          <div>Waktu     : ${new Date(trx.ts).toLocaleString('id-ID')}</div>
          <div>Kasir     : ${esc(trx.cashier)}</div>
          <div>Pesanan   : ${trx.type} (${esc(trx.table)})</div>
        </div>
        <div style="padding:0.7rem 0;border-bottom:1px dashed #999">
          ${trx.items.map((i) => `
            <div style="margin-bottom:0.35rem">
              <div><b>${esc(i.name)}</b></div>
              <div style="display:flex;justify-content:space-between">
                <span>${i.qty} x ${fmt(i.price)}</span>
                <span>${fmt(i.qty * i.price)}</span>
              </div>
            </div>
          `).join('')}
        </div>
        <div style="padding:0.7rem 0;font-size:0.76rem">
          <div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>${fmt(trx.sub)}</span></div>
          <div style="display:flex;justify-content:space-between"><span>Diskon</span><span>-${fmt(trx.disc)}</span></div>
          <div style="display:flex;justify-content:space-between"><span>PB1 (10%)</span><span>${fmt(trx.tax)}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:0.95rem;font-weight:bold;margin-top:0.4rem">
            <span>TOTAL</span><span>${fmt(trx.total)}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:0.3rem"><span>Bayar (${trx.pay})</span><span>${fmt(trx.cash)}</span></div>
          <div style="display:flex;justify-content:space-between"><span>Kembali</span><span>${fmt(trx.change)}</span></div>
          ${trx.note ? `<div style="margin-top:0.4rem">Catatan: ${esc(trx.note)}</div>` : ''}
        </div>
        <div style="text-align:center;border-top:1px dashed #999;padding-top:0.7rem;font-size:0.72rem;color:#555">
          Terima kasih sudah nongkrong!<br>WiFi: <b>nongkrongdulu_free</b>
        </div>
      </div>
      <div class="no-print" style="padding:0.9rem;background:var(--latte-bg);display:flex;gap:0.6rem;border-top:1px solid var(--border-sand)">
        <button class="btn btn-dark" style="flex:1" onclick="window.print()">Cetak Struk</button>
        <button class="btn btn-primary" style="flex:1" onclick="closeModal()">Selesai</button>
      </div>
    </div>
  `);
}

// ==================== 7. RIWAYAT TRANSAKSI ====================
function viewHistory(container) {
  const list = isSuperAdmin()
    ? DB.trx
    : DB.trx.filter((t) => dateKey(t.ts) === dateKey(Date.now()));

  container.innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
        <div>
          <h3 style="font-size:1rem;font-weight:800">Daftar Transaksi ${isSuperAdmin() ? 'Keseluruhan' : 'Hari Ini'}</h3>
          <p style="font-size:0.78rem;color:var(--text-muted)">Total ${list.length} transaksi tercatat</p>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>No. Invoice</th>
              <th>Waktu</th>
              <th>Kasir</th>
              <th>Detail Menu</th>
              <th>Pembayaran</th>
              <th class="text-right">Total</th>
              <th class="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((t) => {
              const grandTotal = Number(t.total) || t.items.reduce((s, i) => s + i.price * i.qty, 0);
              return `
                <tr>
                  <td style="white-space:nowrap"><b>${esc(t.id)}</b></td>
                  <td style="white-space:nowrap">${new Date(t.ts).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td style="white-space:nowrap">${esc(t.cashier)}</td>
                  <td>${t.items.map((i) => `${esc(i.name)} (${i.qty}x)`).join(', ')}</td>
                  <td><span class="badge badge-brown">${esc(t.pay)}</span></td>
                  <td class="price-cell"><b style="color:var(--caramel)">${fmt(grandTotal)}</b></td>
                  <td class="text-center">
                    <button class="btn btn-outline btn-sm" onclick='showReceiptModal(DB.trx.find(x => x.id === "${t.id}"))'>Struk</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ==================== 8. KELOLA MENU & STOK (TERKELOMPOK PER KATEGORI + UPLOAD JPEG) ====================
function viewMenu(container) {
  const filterTabs = ['Semua', ...CATEGORIES];
  const targetCats = state.menuManageCat === 'Semua' ? CATEGORIES : [state.menuManageCat];

  container.innerHTML = `
    <div class="card">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;margin-bottom:1.1rem">
        <div>
          <h3 style="font-size:1rem;font-weight:800">Katalog Menu & Stok</h3>
          <p style="font-size:0.78rem;color:var(--text-muted)">Kelola produk, harga jual, dan jumlah stok</p>
        </div>
        <button class="btn btn-primary" onclick="openMenuForm()">+ Tambah Menu</button>
      </div>

      <!-- Tab Filter Kategori seperti Gambar 4 -->
      <div class="cat-pills" style="margin-bottom:1.25rem">
        ${filterTabs.map((c) => `
          <button class="chip ${state.menuManageCat === c ? 'active' : ''}" onclick="state.menuManageCat='${c}'; navigate('menu')">${c}</button>
        `).join('')}
      </div>

      ${targetCats.map((catName) => {
        const items = DB.menu.filter((m) => m.cat === catName);
        return `
          <div class="category-section" style="margin-bottom:1.6rem">
            <div class="category-section-header">
              <h4 class="category-section-title">Menu ${esc(catName)}</h4>
              <span class="badge badge-brown">${items.length} menu</span>
            </div>

            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Kategori</th>
                    <th class="text-right">Harga</th>
                    <th class="text-center">Stok</th>
                    <th class="text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  ${items.length ? items.map((m) => `
                    <tr>
                      <td>
                        <div style="display:flex;align-items:center">
                          <img src="${m.img || FALLBACK_SVG}" onerror="this.src='${FALLBACK_SVG}'" class="menu-thumb" />
                          <b>${esc(m.name)}</b>
                        </div>
                      </td>
                      <td><span class="badge badge-brown">${esc(m.cat)}</span></td>
                      <td class="price-cell"><b>${fmt(m.price)}</b></td>
                      <td class="text-center"><span class="badge ${m.stock <= 10 ? 'badge-red' : 'badge-green'}">${m.stock} porsi</span></td>
                      <td class="text-center" style="white-space:nowrap">
                        <button class="btn btn-outline btn-sm" onclick="openMenuForm(${m.id})">Edit</button>
                        <button class="btn btn-danger-soft btn-sm" onclick="deleteMenu(${m.id})">Hapus</button>
                      </td>
                    </tr>
                  `).join('') : `
                    <tr><td colspan="5" style="text-align:center;color:var(--text-muted)">Belum ada menu di kategori ${esc(catName)}.</td></tr>
                  `}
                </tbody>
              </table>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function openMenuForm(id = null) {
  const m = DB.menu.find((x) => x.id === id) || {
    name: '',
    cat: 'Minuman',
    price: '',
    stock: '',
    img: FALLBACK_SVG
  };
  state.pendingImgData = m.img || FALLBACK_SVG;
  state.isProcessingImg = false;

  openModal(`
    <div class="modal-box">
      <div class="modal-head">
        <strong>${id ? 'Edit Menu' : 'Tambah Menu Baru'}</strong>
        <button style="background:none;border:none;color:#fff;cursor:pointer" onclick="closeModal()">✕</button>
      </div>
      <form class="modal-body" onsubmit="saveMenu(event, ${id || 0})">
        <div class="form-group">
          <label>Pratinjau Foto Menu (Rasio 4:3 Kartu Kasir)</label>
          <div class="img-preview-box">
            <img id="m-img-preview" src="${state.pendingImgData}" onerror="this.src='${FALLBACK_SVG}'" alt="Preview Foto Menu" />
          </div>
        </div>

        <div class="form-group">
          <label>Upload Foto Produk (Format .JPEG / .JPG / .PNG)</label>
          <input id="m-img-file" type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onchange="handleMenuPhotoUpload(this)" />
        </div>

        <div class="form-group">
          <label>Nama Menu</label>
          <input id="m-name" value="${esc(m.name)}" required placeholder="Contoh: Kopi Tubruk Robusta" />
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.65rem">
          <div class="form-group">
            <label>Kategori</label>
            <select id="m-cat">
              ${CATEGORIES.map((c) => `<option ${m.cat === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Harga (Rp)</label>
            <input id="m-price" type="number" min="1000" step="500" value="${m.price}" required />
          </div>
          <div class="form-group">
            <label>Stok</label>
            <input id="m-stock" type="number" min="0" value="${m.stock}" required />
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:0.5rem;margin-top:0.5rem">
          <button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button>
          <button id="btn-save-menu" type="submit" class="btn btn-primary">Simpan Menu</button>
        </div>
      </form>
    </div>
  `);
}

async function handleMenuPhotoUpload(input) {
  const file = input.files?.[0];
  if (!file) return;

  const saveBtn = $('#btn-save-menu');
  state.isProcessingImg = true;
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Memproses Foto...';
  }

  try {
    const jpegDataUrl = await convertFileToJpeg(file, 520, 0.8);
    state.pendingImgData = jpegDataUrl;
    const preview = $('#m-img-preview');
    if (preview) preview.src = jpegDataUrl;
    toast('Foto JPEG siap disimpan!');
  } catch (err) {
    toast('Gagal memproses file gambar. Pastikan file berupa foto JPG/PNG.', 'err');
  } finally {
    state.isProcessingImg = false;
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Simpan Menu';
    }
  }
}

function saveMenu(e, id) {
  e.preventDefault();
  if (state.isProcessingImg) return toast('Tunggu proses upload foto selesai...', 'err');

  const name = $('#m-name').value.trim();
  const finalImg = state.pendingImgData || FALLBACK_SVG;
  const payload = {
    name,
    cat: $('#m-cat').value,
    price: Number($('#m-price').value),
    stock: Number($('#m-stock').value),
    img: finalImg
  };

  if (id) {
    const target = DB.menu.find((x) => x.id === id);
    if (target) Object.assign(target, payload);
  } else {
    DB.menu.push({ id: Date.now(), ...payload });
  }

  if (syncDB()) {
    closeModal();
    navigate('menu');
    toast('Menu dan foto berhasil disimpan!');
  }
}

function deleteMenu(id) {
  if (!confirm('Hapus menu ini dari daftar?')) return;
  DB.menu = DB.menu.filter((m) => m.id !== id);
  syncDB();
  navigate('menu');
  toast('Menu telah dihapus.');
}

// ==================== 9. KELOLA AKUN (SUPER ADMIN) ====================
function viewUsers(container) {
  container.innerHTML = `
    <div style="display:grid;grid-template-columns:320px 1fr;gap:1.2rem">
      <div class="card" style="height:fit-content">
        <h3 style="font-size:0.95rem;font-weight:800;margin-bottom:0.9rem">Tambah Akun Baru</h3>
        <form onsubmit="addUser(event)" style="display:flex;flex-direction:column;gap:0.75rem">
          <input id="u-name" placeholder="Nama Lengkap" required />
          <input id="u-user" placeholder="Username Login" required />
          <input id="u-pass" type="password" placeholder="Password (min. 4 karakter)" required />
          <select id="u-role">
            <option value="admin">Admin (Kasir)</option>
            <option value="superadmin">Super Admin (Owner)</option>
          </select>
          <button type="submit" class="btn btn-primary w-full">Simpan Akun</button>
        </form>
      </div>

      <div class="card">
        <h3 style="font-size:0.95rem;font-weight:800;margin-bottom:0.9rem">Daftar Pengguna Aktif</h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Nama</th><th>Username</th><th>Role</th><th class="text-center">Aksi</th></tr>
            </thead>
            <tbody>
              ${DB.users.map((u) => `
                <tr>
                  <td><b>${esc(u.name)}</b></td>
                  <td>${esc(u.user)}</td>
                  <td><span class="badge ${u.role === 'superadmin' ? 'badge-brown' : 'badge-green'}">
                    ${u.role === 'superadmin' ? 'Super Admin' : 'Admin Kasir'}
                  </span></td>
                  <td class="text-center">
                    ${u.id === state.user.id ? '<span style="font-size:0.75rem;color:var(--text-muted)">Sedang Aktif</span>' :
                    `<button class="btn btn-danger-soft btn-sm" onclick="deleteUser(${u.id})">Hapus</button>`}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function addUser(e) {
  e.preventDefault();
  const name = $('#u-name').value.trim();
  const user = $('#u-user').value.trim();
  const pass = $('#u-pass').value.trim();
  const role = $('#u-role').value;
  if (pass.length < 4) return toast('Password minimal 4 karakter!', 'err');
  if (DB.users.some((u) => u.user === user)) return toast('Username sudah digunakan!', 'err');

  DB.users.push({ id: Date.now(), name, user, pass, role });
  syncDB();
  navigate('users');
  toast('Akun pengguna baru ditambahkan!');
}

function deleteUser(id) {
  DB.users = DB.users.filter((u) => u.id !== id);
  syncDB();
  navigate('users');
  toast('Akun pengguna dihapus.');
}

// ==================== 10. CLOCK & BOOTSTRAP ====================
function updateClock() {
  const el = $('#live-time');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) +
    ' • ' + now.toLocaleTimeString('id-ID');
}
setInterval(updateClock, 1000);

if (state.user && DB.users.some((u) => u.id === state.user.id)) {
  state.page = isSuperAdmin() ? 'dashboard' : 'pos';
  renderShell();
} else {
  renderLogin();
}