/* ==========================================================================
   FUTSALIZZ ADMIN DASHBOARD - MULTI-PAGE CORE LOGIC (app.js)
   Works seamlessly across index.html, dashboard.html, products.html, orders.html
   ========================================================================== */

const STORAGE_KEYS = {
  ADMIN: 'futsalizz_admin_account_v4',
  SESSION: 'futsalizz_admin_logged_in_v4',
  SHOES: 'futsalizz_shoes_catalog_v4',
  ORDERS: 'futsalizz_orders_list_v4',
  THEME: 'futsalizz_theme_v4'
};

const DEFAULT_ADMIN = {
  name: 'Futsalizz Coach',
  email: 'admin@futsalizz.my',
  password: 'Futsal2026'
};

const DEFAULT_SHOES = [
  { id: 'SH-01', name: 'Nike Lunar Gato II', brand: 'Nike', outsole: 'IC', price: 389, stock: 14, sold: 13, image: 'gambar/nike.jpg' },
  { id: 'SH-02', name: 'Joma Top Flex Rebound', brand: 'Joma', outsole: 'IC', price: 350, stock: 11, sold: 11, image: 'gambar/joma.jpg' },
  { id: 'SH-03', name: 'Mizuno Morelia Sala Elite', brand: 'Mizuno', outsole: 'IC', price: 439, stock: 4, sold: 8, image: 'gambar/mizuno.jpg' },
  { id: 'SH-04', name: 'Desporte Sao Luis KI III', brand: 'Desporte', outsole: 'IC', price: 420, stock: 3, sold: 7, image: 'gambar/desporte.jpg' },
  { id: 'SH-05', name: 'Munich Continental V2', brand: 'Munich', outsole: 'IC', price: 375, stock: 9, sold: 6, image: 'gambar/munich.jpg' },
  { id: 'SH-06', name: 'Pan Wave Classic Pro', brand: 'Pan', outsole: 'IC', price: 239, stock: 16, sold: 11, image: 'gambar/pan.jpg' },
  { id: 'SH-07', name: 'Nike React Gato Turf', brand: 'Nike', outsole: 'TF', price: 449, stock: 5, sold: 7, image: 'gambar/nike2.jpg' },
  { id: 'SH-08', name: 'Joma Mundial Turf', brand: 'Joma', outsole: 'TF', price: 310, stock: 8, sold: 8, image: 'gambar/joma2.jpg' }
];

const DEFAULT_ORDERS = [
  { id: 'ORD-2601', customer: 'Hakim Zulkifli', shoeId: 'SH-01', shoeName: 'Nike Lunar Gato II', size: 'UK 8.5', qty: 1, total: 389, date: '2026-12-10', status: 'Delivered' },
  { id: 'ORD-2602', customer: 'Danish Irfan', shoeId: 'SH-02', shoeName: 'Joma Top Flex Rebound', size: 'UK 9', qty: 2, total: 700, date: '2026-12-11', status: 'Shipped' },
  { id: 'ORD-2603', customer: 'Syafiq Ahmad', shoeId: 'SH-03', shoeName: 'Mizuno Morelia Sala Elite', size: 'UK 8', qty: 1, total: 439, date: '2026-12-11', status: 'Processing' },
  { id: 'ORD-2604', customer: 'Aiman Tino', shoeId: 'SH-06', shoeName: 'Pan Wave Classic Pro', size: 'UK 7.5', qty: 2, total: 478, date: '2026-12-12', status: 'Processing' }
];

let shoes = [];
let orders = [];
let adminAccount = { ...DEFAULT_ADMIN };
let brandChartInstance = null;
let outsoleChartInstance = null;
let pendingPhotoShoeId = null;
let pendingDeleteOrderId = null;

// ==================== INITIALIZATION ====================
window.addEventListener('DOMContentLoaded', () => {
  loadStateFromStorage();
  applySavedTheme();
  guardProtectedPages();
  if (document.getElementById('headerAdminName')) updateProfileUI();
  if (document.getElementById('catalogGrid')) renderCatalog();
  if (document.getElementById('ordersTableBody')) renderOrders();
  if (document.getElementById('brandRevenueChart')) updateDashboardMetricsAndCharts();
  if (document.getElementById('shoePhotoUploader')) setupPhotoUploader();
  makeLogoTransparent();
});

function guardProtectedPages() {
  const isLoginPage = Boolean(document.getElementById('loginForm'));
  const session = localStorage.getItem(STORAGE_KEYS.SESSION);
  if (!isLoginPage && session === 'false') {
    window.location.href = 'index.html';
  }
}

// Remove white background from logo.png cleanly (works on HTTP & local file://)
function makeLogoTransparent() {
  const logos = document.querySelectorAll('.futsalizz-transparent-logo');
  if (!logos.length) return;

  const tempImg = new Image();
  tempImg.src = 'logo.png';
  tempImg.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = tempImg.naturalWidth || 300;
      canvas.height = tempImg.naturalHeight || 300;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(tempImg, 0, 0);

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (r > 210 && g > 210 && b > 210) {
          data[i + 3] = 0;
        }
      }

      ctx.putImageData(imgData, 0, 0);
      const transparentDataUrl = canvas.toDataURL('image/png');
      logos.forEach((imgEl) => {
        imgEl.src = transparentDataUrl;
        imgEl.style.mixBlendMode = 'normal';
      });
    } catch (err) {
      // Fallback to CSS mix-blend-mode in style.css for strict file:// security
    }
  };
}

function loadStateFromStorage() {
  const savedAdmin = localStorage.getItem(STORAGE_KEYS.ADMIN);
  adminAccount = savedAdmin ? JSON.parse(savedAdmin) : { ...DEFAULT_ADMIN };
  if (!savedAdmin) localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(adminAccount));

  const savedShoes = localStorage.getItem(STORAGE_KEYS.SHOES);
  shoes = savedShoes ? JSON.parse(savedShoes) : [...DEFAULT_SHOES];
  if (!savedShoes) localStorage.setItem(STORAGE_KEYS.SHOES, JSON.stringify(shoes));

  const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
  orders = savedOrders ? JSON.parse(savedOrders) : [...DEFAULT_ORDERS];
  if (!savedOrders) localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

function showToast(message) {
  const toast = document.getElementById('toastNotification');
  const msgEl = document.getElementById('toastMessage');
  if (!toast || !msgEl) return;
  msgEl.textContent = message;
  toast.classList.remove('hidden');
  toast.classList.add('flex');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('flex');
  }, 3200);
}

// ==================== AUTH & DOMAIN AUTOFILL (@futsalizz.my) ====================
function formatFutsalizzEmail(rawInput) {
  const clean = rawInput.trim().toLowerCase();
  if (!clean) return '';
  if (clean.includes('@')) return clean;
  return `${clean}@futsalizz.my`;
}

function switchAuthMode(mode) {
  const loginForm = document.getElementById('loginForm');
  const regForm = document.getElementById('registerForm');
  const tabLogin = document.getElementById('tabLoginBtn');
  const tabReg = document.getElementById('tabRegisterBtn');
  if (!loginForm || !regForm) return;

  if (mode === 'login') {
    loginForm.classList.remove('hidden');
    regForm.classList.add('hidden');
    tabLogin.className = 'py-2 text-xs font-bold rounded-lg bg-lime-400 text-slate-950 transition';
    tabReg.className = 'py-2 text-xs font-bold rounded-lg text-slate-400 hover:text-white transition';
  } else {
    loginForm.classList.add('hidden');
    regForm.classList.remove('hidden');
    tabReg.className = 'py-2 text-xs font-bold rounded-lg bg-emerald-400 text-slate-950 transition';
    tabLogin.className = 'py-2 text-xs font-bold rounded-lg text-slate-400 hover:text-white transition';
  }
}

function resetDemoAccount() {
  adminAccount = { ...DEFAULT_ADMIN };
  localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(adminAccount));
  const userInput = document.getElementById('loginUsername');
  const passInput = document.getElementById('loginPassword');
  const errorEl = document.getElementById('loginError');
  if (userInput) userInput.value = 'admin';
  if (passInput) passInput.value = 'Futsal2026';
  if (errorEl) errorEl.classList.add('hidden');
  showToast('Demo account reset! Click "Enter Dashboard".');
}

function handleLogin(event) {
  event.preventDefault();
  const email = formatFutsalizzEmail(document.getElementById('loginUsername').value);
  const password = document.getElementById('loginPassword').value.trim();
  const errorEl = document.getElementById('loginError');

  const isSavedMatch = email === adminAccount.email.toLowerCase() && password === adminAccount.password;
  const isDefaultMatch = email === DEFAULT_ADMIN.email.toLowerCase() && password === DEFAULT_ADMIN.password;

  if (isSavedMatch || isDefaultMatch) {
    errorEl.classList.add('hidden');
    localStorage.setItem(STORAGE_KEYS.SESSION, 'true');
    window.location.href = 'dashboard.html';
  } else {
    errorEl.textContent = 'Invalid email or password. Try admin@futsalizz.my / Futsal2026';
    errorEl.classList.remove('hidden');
  }
}

function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = formatFutsalizzEmail(document.getElementById('regUsername').value);
  const password = document.getElementById('regPassword').value.trim();

  adminAccount = { name, email, password };
  localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(adminAccount));
  localStorage.setItem(STORAGE_KEYS.SESSION, 'true');
  window.location.href = 'dashboard.html';
}

function handleLogout() {
  localStorage.setItem(STORAGE_KEYS.SESSION, 'false');
  window.location.href = 'index.html';
}

// ==================== THEME ====================
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.classList.toggle('dark');
  localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
  applySavedTheme();
}

function applySavedTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
  const html = document.documentElement;
  if (saved === 'dark') html.classList.add('dark');
  else html.classList.remove('dark');

  const label = saved === 'dark' ? 'Dark Mode' : 'Light Mode';
  const icon = saved === 'dark' ? '🌙' : '☀️';
  if (document.getElementById('themeLabel')) document.getElementById('themeLabel').textContent = label;
  if (document.getElementById('themeIcon')) document.getElementById('themeIcon').textContent = icon;
  if (document.getElementById('profileThemeStatus')) document.getElementById('profileThemeStatus').textContent = label;
}

// ==================== PROFILE MODAL & CHANGE PASSWORD ====================
function updateProfileUI() {
  if (document.getElementById('headerAdminName')) document.getElementById('headerAdminName').textContent = adminAccount.name;
  if (document.getElementById('modalRoleSubtitle')) document.getElementById('modalRoleSubtitle').textContent = adminAccount.name;
  if (document.getElementById('profileFullName')) document.getElementById('profileFullName').textContent = adminAccount.name;
  if (document.getElementById('profileEmail')) document.getElementById('profileEmail').textContent = adminAccount.email;
}

function openProfileModal() {
  const modal = document.getElementById('profileModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeProfileModal() {
  const modal = document.getElementById('profileModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  if (document.getElementById('changePasswordForm')) document.getElementById('changePasswordForm').classList.add('hidden');
  if (document.getElementById('pwdFeedback')) document.getElementById('pwdFeedback').classList.add('hidden');
}

function toggleChangePasswordForm() {
  const form = document.getElementById('changePasswordForm');
  if (form) form.classList.toggle('hidden');
}

function togglePasswordField(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPwd = input.type === 'password';
  input.type = isPwd ? 'text' : 'password';
  btn.innerHTML = isPwd
    ? `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
    : `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
}

function handleChangePassword(event) {
  event.preventDefault();
  const currentPwd = document.getElementById('currentPasswordInput').value;
  const newPwd = document.getElementById('newPasswordInput').value;
  const confirmPwd = document.getElementById('confirmNewPasswordInput').value;
  const feedback = document.getElementById('pwdFeedback');

  if (currentPwd !== adminAccount.password) {
    feedback.textContent = 'Current password is incorrect.';
    feedback.className = 'text-xs text-rose-400';
    feedback.classList.remove('hidden');
    return;
  }
  if (newPwd !== confirmPwd) {
    feedback.textContent = 'New password and confirmation do not match.';
    feedback.className = 'text-xs text-rose-400';
    feedback.classList.remove('hidden');
    return;
  }

  adminAccount.password = newPwd;
  localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(adminAccount));
  document.getElementById('changePasswordForm').reset();
  feedback.textContent = 'Password updated successfully!';
  feedback.className = 'text-xs text-emerald-400';
  feedback.classList.remove('hidden');
  showToast('Admin password updated successfully.');
}

// ==================== SHOE CATALOG & CHANGE PHOTO ====================
function renderCatalog() {
  const grid = document.getElementById('catalogGrid');
  if (!grid) return;
  const filter = document.getElementById('catalogBrandFilter')?.value || 'ALL';
  const filtered = filter === 'ALL' ? shoes : shoes.filter((s) => s.brand === filter);

  grid.innerHTML = filtered.map((shoe) => {
    const lowStock = shoe.stock <= 5;
    return `
      <div class="bento-card rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden flex flex-col justify-between">
        <div>
          <div class="relative h-44 bg-slate-950 overflow-hidden">
            <img src="${shoe.image}" alt="${shoe.name}" onerror="this.src='logo.png'" class="w-full h-full object-cover" />
            <span class="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase bg-slate-950/85 text-lime-400 border border-lime-400/30">${shoe.brand}</span>
            <span class="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${shoe.outsole === 'IC' ? 'bg-lime-400 text-slate-950' : 'bg-cyan-400 text-slate-950'}">${shoe.outsole}</span>
          </div>
          <div class="p-4">
            <h3 class="text-sm font-extrabold text-white line-clamp-1">${shoe.name}</h3>
            <div class="flex items-center justify-between mt-2">
              <span class="text-base font-black text-lime-400">RM ${shoe.price}</span>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full ${lowStock ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'}">
                Stock: ${shoe.stock} pairs
              </span>
            </div>
          </div>
        </div>
        <div class="p-4 pt-0 space-y-2">
          <button type="button" onclick="triggerShoePhotoChange('${shoe.id}')" class="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-cyan-300 transition">
            📷 Change Photo
          </button>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" onclick="openShoeModal('${shoe.id}')" class="py-1.5 rounded-xl bg-slate-800 hover:bg-lime-400/20 border border-slate-700 hover:border-lime-400/40 text-xs font-semibold text-slate-200 transition">Edit</button>
            <button type="button" onclick="deleteShoe('${shoe.id}')" class="py-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 border border-slate-700 hover:border-rose-500/40 text-xs font-semibold text-rose-300 transition">Delete</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function setupPhotoUploader() {
  const uploader = document.getElementById('shoePhotoUploader');
  if (!uploader) return;
  uploader.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file || !pendingPhotoShoeId) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const idx = shoes.findIndex((s) => s.id === pendingPhotoShoeId);
      if (idx !== -1) {
        shoes[idx].image = ev.target.result;
        localStorage.setItem(STORAGE_KEYS.SHOES, JSON.stringify(shoes));
        renderCatalog();
        showToast(`Photo updated for ${shoes[idx].name}`);
      }
      pendingPhotoShoeId = null;
      uploader.value = '';
    };
    reader.readAsDataURL(file);
  });
}

function triggerShoePhotoChange(shoeId) {
  pendingPhotoShoeId = shoeId;
  const uploader = document.getElementById('shoePhotoUploader');
  if (uploader) uploader.click();
}

function openShoeModal(shoeId = null) {
  const modal = document.getElementById('shoeModal');
  const title = document.getElementById('shoeModalTitle');
  if (!modal) return;
  if (shoeId) {
    const shoe = shoes.find((s) => s.id === shoeId);
    title.textContent = 'Edit Futsal Shoe';
    document.getElementById('editShoeId').value = shoe.id;
    document.getElementById('shoeName').value = shoe.name;
    document.getElementById('shoeBrand').value = shoe.brand;
    document.getElementById('shoeOutsole').value = shoe.outsole;
    document.getElementById('shoePrice').value = shoe.price;
    document.getElementById('shoeStock').value = shoe.stock;
    document.getElementById('shoeImageUrl').value = shoe.image;
  } else {
    title.textContent = 'Add Futsal Shoe';
    document.getElementById('editShoeId').value = '';
    document.getElementById('shoeName').value = '';
    document.getElementById('shoePrice').value = '';
    document.getElementById('shoeStock').value = '10';
    document.getElementById('shoeImageUrl').value = '';
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeShoeModal() {
  const modal = document.getElementById('shoeModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function saveShoeProduct(event) {
  event.preventDefault();
  const id = document.getElementById('editShoeId').value;
  const name = document.getElementById('shoeName').value.trim();
  const brand = document.getElementById('shoeBrand').value;
  const outsole = document.getElementById('shoeOutsole').value;
  const price = Number(document.getElementById('shoePrice').value);
  const stock = Number(document.getElementById('shoeStock').value);
  const imageInput = document.getElementById('shoeImageUrl').value.trim();
  const fallbackImg = 'gambar/nike.jpg';

  if (id) {
    const idx = shoes.findIndex((s) => s.id === id);
    if (idx !== -1) {
      shoes[idx] = { ...shoes[idx], name, brand, outsole, price, stock, image: imageInput || shoes[idx].image };
      showToast(`Updated ${name}`);
    }
  } else {
    const newId = 'SH-' + String(shoes.length + 1).padStart(2, '0');
    shoes.unshift({ id: newId, name, brand, outsole, price, stock, sold: 0, image: imageInput || fallbackImg });
    showToast(`Added ${name} to catalog`);
  }

  localStorage.setItem(STORAGE_KEYS.SHOES, JSON.stringify(shoes));
  closeShoeModal();
  renderCatalog();
}

function deleteShoe(id) {
  shoes = shoes.filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEYS.SHOES, JSON.stringify(shoes));
  renderCatalog();
  showToast('Shoe removed from catalog.');
}

// ==================== TRACK ORDERS (AUTO-CALCULATE PRICE & UPDATE) ====================
function renderOrders() {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;
  const filter = document.getElementById('orderStatusFilter')?.value || 'ALL';
  const search = (document.getElementById('searchOrderInput')?.value || '').toLowerCase();

  const filtered = orders.filter((o) => {
    const matchStatus = filter === 'ALL' || o.status === filter;
    const matchSearch = !search ||
      o.id.toLowerCase().includes(search) ||
      o.customer.toLowerCase().includes(search) ||
      o.shoeName.toLowerCase().includes(search);
    return matchStatus && matchSearch;
  });

  tbody.innerHTML = filtered.map((ord) => {
    const matchedShoe = shoes.find((s) => s.id === ord.shoeId) || shoes.find((s) => s.name.toLowerCase() === ord.shoeName.toLowerCase());
    const shoeImg = (matchedShoe && matchedShoe.image) || 'logo.png';

    let badgeClass = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    if (ord.status === 'Shipped') badgeClass = 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
    if (ord.status === 'Delivered') badgeClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';

    return `
      <tr class="hover:bg-slate-800/40 transition">
        <td class="py-3.5 px-4 font-mono font-bold text-lime-400">${ord.id}</td>
        <td class="py-3.5 px-4 font-semibold text-white">${ord.customer}</td>
        <td class="py-3.5 px-4 text-slate-300">
          <div class="flex items-center gap-3">
            <img src="${shoeImg}" alt="${ord.shoeName}" onerror="this.src='logo.png'" class="w-9 h-9 rounded-lg object-cover border border-slate-700 bg-slate-950 shrink-0" />
            <span>${ord.shoeName}</span>
          </div>
        </td>
        <td class="py-3.5 px-4 text-slate-300">${ord.size} • <span class="font-bold text-white">${ord.qty}x</span></td>
        <td class="py-3.5 px-4 font-bold text-white">RM ${ord.total.toLocaleString()}</td>
        <td class="py-3.5 px-4 text-slate-400">${ord.date}</td>
        <td class="py-3.5 px-4">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold border ${badgeClass}">${ord.status}</span>
        </td>
        <td class="py-3.5 px-4 text-right space-x-1.5">
          <button type="button" onclick="openOrderModal('${ord.id}')" class="px-3 py-1.5 rounded-lg bg-lime-400/15 hover:bg-lime-400 text-lime-400 hover:text-slate-950 border border-lime-400/40 text-xs font-bold transition">
            Update
          </button>
          <button type="button" onclick="deleteOrder('${ord.id}')" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold transition">
            Delete
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function recalculateOrderTotal() {
  const shoeSelect = document.getElementById('orderShoeSelect');
  const qtyInput = document.getElementById('orderQty');
  const totalInput = document.getElementById('orderTotalInput');
  const breakdownEl = document.getElementById('orderUnitBreakdown');
  if (!shoeSelect || !qtyInput || !totalInput) return;

  const shoeId = shoeSelect.value;
  const qty = Math.max(1, Number(qtyInput.value) || 1);
  const shoe = shoes.find((s) => s.id === shoeId) || shoes[0];
  if (shoe) {
    const subtotal = shoe.price * qty;
    totalInput.value = subtotal;
    if (breakdownEl) {
      breakdownEl.textContent = `${qty} ${qty > 1 ? 'pairs' : 'pair'} × RM ${shoe.price}`;
    }
  }
}

function openOrderModal(orderId = null) {
  const modal = document.getElementById('orderModal');
  const title = document.getElementById('orderModalTitle');
  const select = document.getElementById('orderShoeSelect');
  const breakdownEl = document.getElementById('orderUnitBreakdown');
  if (!modal || !select) return;

  select.innerHTML = shoes.map((s) => `<option value="${s.id}">${s.name} (RM ${s.price})</option>`).join('');

  if (orderId) {
    const ord = orders.find((o) => o.id === orderId);
    const shoe = shoes.find((s) => s.id === ord.shoeId) || shoes[0];
    title.textContent = `Update Order ${ord.id}`;
    document.getElementById('editOrderId').value = ord.id;
    document.getElementById('orderCustomer').value = ord.customer;
    document.getElementById('orderShoeSelect').value = ord.shoeId;
    document.getElementById('orderSize').value = ord.size;
    document.getElementById('orderQty').value = ord.qty;
    if (document.getElementById('orderTotalInput')) document.getElementById('orderTotalInput').value = ord.total;
    if (breakdownEl && shoe) breakdownEl.textContent = `${ord.qty} ${ord.qty > 1 ? 'pairs' : 'pair'} × RM ${shoe.price}`;
    document.getElementById('orderDate').value = ord.date;
    document.getElementById('orderStatus').value = ord.status;
  } else {
    title.textContent = 'Add Customer Order';
    document.getElementById('editOrderId').value = '';
    document.getElementById('orderCustomer').value = '';
    document.getElementById('orderSize').value = 'UK 8.5';
    document.getElementById('orderQty').value = '1';
    document.getElementById('orderDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('orderStatus').value = 'Processing';
    recalculateOrderTotal();
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeOrderModal() {
  const modal = document.getElementById('orderModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function saveOrder(event) {
  event.preventDefault();
  const id = document.getElementById('editOrderId').value;
  const customer = document.getElementById('orderCustomer').value.trim();
  const shoeId = document.getElementById('orderShoeSelect').value;
  const shoe = shoes.find((s) => s.id === shoeId) || shoes[0];
  const size = document.getElementById('orderSize').value.trim();
  const qty = Math.max(1, Number(document.getElementById('orderQty').value) || 1);
  const totalInput = document.getElementById('orderTotalInput');
  const total = totalInput && totalInput.value ? Number(totalInput.value) : (shoe.price * qty);
  const date = document.getElementById('orderDate').value;
  const status = document.getElementById('orderStatus').value;

  if (id) {
    const idx = orders.findIndex((o) => o.id === id);
    if (idx !== -1) {
      orders[idx] = { ...orders[idx], customer, shoeId: shoe.id, shoeName: shoe.name, size, qty, total, date, status };
      showToast(`Order ${id} updated (RM ${total.toLocaleString()} • ${status})`);
    }
  } else {
    const newId = 'ORD-' + (2601 + orders.length);
    orders.unshift({ id: newId, customer, shoeId: shoe.id, shoeName: shoe.name, size, qty, total, date, status });
    showToast(`New order ${newId} created (RM ${total.toLocaleString()})`);
  }

  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  closeOrderModal();
  renderOrders();
}

function deleteOrder(id) {
  const modal = document.getElementById('deleteOrderModal');
  const msgEl = document.getElementById('deleteOrderMessage');
  const ord = orders.find((o) => o.id === id);

  if (!modal) {
    if (!confirm(`Are you sure you want to delete order ${id}?`)) return;
    orders = orders.filter((o) => o.id !== id);
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    renderOrders();
    showToast(`Order ${id} deleted.`);
    return;
  }

  pendingDeleteOrderId = id;
  if (msgEl) {
    msgEl.innerHTML = ord
      ? `Are you sure you want to delete order <strong class="text-lime-400 font-mono">${ord.id}</strong> for <strong class="text-white">${ord.customer}</strong> (${ord.shoeName})?`
      : `Are you sure you want to delete order <strong class="text-lime-400 font-mono">${id}</strong>?`;
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeDeleteOrderModal() {
  const modal = document.getElementById('deleteOrderModal');
  pendingDeleteOrderId = null;
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function confirmDeleteOrder() {
  if (!pendingDeleteOrderId) return;
  const id = pendingDeleteOrderId;
  orders = orders.filter((o) => o.id !== id);
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  closeDeleteOrderModal();
  renderOrders();
  showToast(`Order ${id} deleted.`);
}

// ==================== DASHBOARD CHARTS & SALES ANALYSIS PDF ====================
function updateDashboardMetricsAndCharts() {
  const brandCtx = document.getElementById('brandRevenueChart');
  if (!brandCtx) return;

  const brandTotals = { Nike: 0, Joma: 0, Mizuno: 0, Desporte: 0, Munich: 0, Pan: 0 };
  let totalRevenue = 0;
  let totalPairs = 0;
  let icPairs = 0;
  let tfPairs = 0;

  shoes.forEach((s) => {
    const rev = s.price * s.sold;
    if (brandTotals[s.brand] !== undefined) brandTotals[s.brand] += rev;
    totalRevenue += rev;
    totalPairs += s.sold;
    if (s.outsole === 'IC') icPairs += s.sold;
    else tfPairs += s.sold;
  });

  orders.forEach((o) => {
    totalRevenue += o.total;
    totalPairs += o.qty;
    const matched = shoes.find((s) => s.id === o.shoeId);
    if (matched && brandTotals[matched.brand] !== undefined) {
      brandTotals[matched.brand] += o.total;
      if (matched.outsole === 'IC') icPairs += o.qty;
      else tfPairs += o.qty;
    }
  });

  const lowStockCount = shoes.filter((s) => s.stock <= 5).length;
  const avgPrice = totalPairs > 0 ? Math.round(totalRevenue / totalPairs) : 0;

  if (document.getElementById('kpiRevenue')) document.getElementById('kpiRevenue').textContent = `RM ${totalRevenue.toLocaleString()}`;
  if (document.getElementById('kpiPairs')) document.getElementById('kpiPairs').textContent = `${totalPairs} Pairs`;
  if (document.getElementById('kpiAvgPrice')) document.getElementById('kpiAvgPrice').textContent = `Avg. RM ${avgPrice} / pair`;
  if (document.getElementById('kpiLowStock')) document.getElementById('kpiLowStock').textContent = `${lowStockCount} Models`;
  if (document.getElementById('chartTotalBadge')) document.getElementById('chartTotalBadge').textContent = `Total: RM ${totalRevenue.toLocaleString()}`;

  renderCharts(brandTotals, icPairs, tfPairs);
}

function renderCharts(brandTotals, icPairs, tfPairs) {
  const brandCtx = document.getElementById('brandRevenueChart');
  const outsoleCtx = document.getElementById('outsoleDemandChart');
  if (!brandCtx || !outsoleCtx || typeof Chart === 'undefined') return;

  if (brandChartInstance) brandChartInstance.destroy();
  if (outsoleChartInstance) outsoleChartInstance.destroy();

  brandChartInstance = new Chart(brandCtx, {
    type: 'bar',
    data: {
      labels: Object.keys(brandTotals),
      datasets: [{
        label: 'Revenue (RM)',
        data: Object.values(brandTotals),
        backgroundColor: ['#a3e635', '#10b981', '#1d4ed8', '#eab308', '#f97316', '#ef4444'],
        borderRadius: 10,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { weight: '600' } } },
        y: { grid: { color: 'rgba(148, 163, 184, 0.12)' }, ticks: { color: '#94a3b8' } }
      }
    }
  });

  const totalOutsole = icPairs + tfPairs || 1;
  const icPct = Math.round((icPairs / totalOutsole) * 100);
  const tfPct = 100 - icPct;

  outsoleChartInstance = new Chart(outsoleCtx, {
    type: 'doughnut',
    data: {
      labels: [`Indoor Court (${icPct}%)`, `Turf Outsole (${tfPct}%)`],
      datasets: [{
        data: [icPct, tfPct],
        backgroundColor: ['#a3e635', '#22d3ee'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      plugins: { legend: { display: false } }
    }
  });
}

function openAnalyticsReport() {
  const modal = document.getElementById('analyticsModal');
  const tbody = document.getElementById('reportBrandTable');
  if (!modal || !tbody) return;

  const brands = ['Nike', 'Joma', 'Mizuno', 'Desporte', 'Munich', 'Pan'];
  tbody.innerHTML = brands.map((b) => {
    const brandShoes = shoes.filter((s) => s.brand === b);
    const pairs = brandShoes.reduce((acc, s) => acc + s.sold, 0) +
      orders.filter((o) => brandShoes.some((bs) => bs.id === o.shoeId)).reduce((acc, o) => acc + o.qty, 0);
    const rev = brandShoes.reduce((acc, s) => acc + (s.price * s.sold), 0) +
      orders.filter((o) => brandShoes.some((bs) => bs.id === o.shoeId)).reduce((acc, o) => acc + o.total, 0);
    const stock = brandShoes.reduce((acc, s) => acc + s.stock, 0);

    return `
      <tr>
        <td class="py-2 font-bold text-slate-900">${b}</td>
        <td class="py-2 text-right text-slate-700">${pairs} pairs</td>
        <td class="py-2 text-right font-semibold text-slate-900">RM ${rev.toLocaleString()}</td>
        <td class="py-2 text-right text-slate-600">${stock} left</td>
      </tr>
    `;
  }).join('');

  const totalRev = document.getElementById('kpiRevenue')?.textContent || 'RM 0';
  const totalPairs = document.getElementById('kpiPairs')?.textContent || '0 Pairs';
  const lowStock = document.getElementById('kpiLowStock')?.textContent || '0 Models';

  if (document.getElementById('reportTotalRev')) document.getElementById('reportTotalRev').textContent = totalRev;
  if (document.getElementById('reportTotalPairs')) document.getElementById('reportTotalPairs').textContent = totalPairs;
  if (document.getElementById('reportLowStock')) document.getElementById('reportLowStock').textContent = lowStock;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeAnalyticsReport() {
  const modal = document.getElementById('analyticsModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}