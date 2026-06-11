// ===== STOREOS APP CORE =====
let currentUser = null;
let currentPage = '';
const cart = [];
let scanInterval = null;
let toastTimer = null;
let clockTimer = null;

// ===== AUTH =====
function doLogin() {
  const u = document.getElementById('login-user').value.trim().toLowerCase();
  const p = document.getElementById('login-pass').value;
  const user = DB.users.find(x => x.username === u && x.password === p);
  if (!user) {
    document.getElementById('login-error').style.display = 'block';
    return;
  }
  currentUser = user;
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  document.getElementById('store-name-label').textContent = DB.store.name;
  buildNav();
  updateUserPill();
  startClock();
  updateAlertBadge();
  const defaultPage = { owner:'dashboard', manager:'dashboard', vendor:'vendor-deliveries' };
  showPage(defaultPage[user.role] || 'dashboard');
}

function doLogout() {
  saveDB();
  currentUser = null;
  cart.length = 0;
  clearInterval(clockTimer);
  document.getElementById('app').style.display = 'none';
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
  document.getElementById('login-error').style.display = 'none';
}

// ===== NAV CONFIG =====
const navConfig = {
  owner: [
    { section: 'Overview' },
    { id:'dashboard',        icon:'ti-dashboard',      label:'Dashboard' },
    { id:'reports',          icon:'ti-chart-bar',       label:'Daily Reports' },
    { section: 'Operations' },
    { id:'inventory',        icon:'ti-package',         label:'Inventory' },
    { id:'pos',              icon:'ti-scan',            label:'POS / Register' },
    { id:'pricing',          icon:'ti-tag',             label:'Pricing' },
    { section: 'Finance' },
    { id:'invoices',         icon:'ti-file-invoice',    label:'Invoices' },
    { id:'fuel',             icon:'ti-gas-station',     label:'Fuel Tracking' },
    { section: 'Intelligence' },
    { id:'vendor-deliveries',icon:'ti-truck',           label:'Vendors' },
    { id:'alerts',           icon:'ti-bell',            label:'Alerts' },
    { id:'recommendations',  icon:'ti-bulb',            label:'Recommendations' },
  ],
  manager: [
    { section: 'Overview' },
    { id:'dashboard',        icon:'ti-dashboard',      label:'Dashboard' },
    { id:'reports',          icon:'ti-chart-bar',       label:'Daily Reports' },
    { section: 'Operations' },
    { id:'inventory',        icon:'ti-package',         label:'Inventory' },
    { id:'pos',              icon:'ti-scan',            label:'POS / Register' },
    { id:'pricing',          icon:'ti-tag',             label:'Pricing' },
    { section: 'Finance' },
    { id:'invoices',         icon:'ti-file-invoice',    label:'Invoices' },
    { id:'fuel',             icon:'ti-gas-station',     label:'Fuel Tracking' },
    { section: 'Alerts' },
    { id:'alerts',           icon:'ti-bell',            label:'Alerts' },
  ],
  vendor: [
    { section: 'My Work' },
    { id:'vendor-deliveries',icon:'ti-truck',           label:'My Deliveries' },
    { id:'inventory',        icon:'ti-package',         label:'Inventory View' },
    { section: 'Tools' },
    { id:'alerts',           icon:'ti-bell',            label:'Low Stock Alerts' },
    { id:'recommendations',  icon:'ti-bulb',            label:'Order Suggestions' },
  ],
};

function buildNav() {
  const items = navConfig[currentUser.role] || [];
  const nav = document.getElementById('nav-links');
  nav.innerHTML = items.map(item => {
    if (item.section) return `<div class="nav-section">${item.section}</div>`;
    return `<button class="nav-item" id="nav-${item.id}" onclick="showPage('${item.id}')"><i class="ti ${item.icon}" aria-hidden="true"></i>${item.label}</button>`;
  }).join('');
}

function showPage(id) {
  currentPage = id;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navEl = document.getElementById('nav-${id}');
  const nb = document.getElementById('nav-' + id);
  if (nb) nb.classList.add('active');

  const nav = navConfig[currentUser.role] || [];
  const navItem = nav.find(n => n.id === id);
  document.getElementById('topbar-title').textContent = navItem ? navItem.label : id;

  const fn = pageRenderers[id];
  const main = document.getElementById('main-content');
  main.innerHTML = fn ? fn() : `<div class="empty-state"><i class="ti ti-lock"></i><p>Access not available for your role.</p></div>`;

  // Close sidebar on mobile
  document.getElementById('sidebar').classList.remove('open');

  // Post-render hooks
  if (id === 'pos') initPOS();
}

// ===== UI HELPERS =====
function updateUserPill() {
  const roleColors = { owner:'#7c6ff7', manager:'#34c77b', vendor:'#4a9eff' };
  const roleLabels = { owner:'Owner', manager:'Manager', vendor:'Vendor' };
  document.getElementById('user-pill').innerHTML = `
    <div class="user-avatar" style="background:${roleColors[currentUser.role]}22;color:${roleColors[currentUser.role]}">
      ${currentUser.name.split(' ').map(w=>w[0]).join('')}
    </div>
    <div><div style="font-size:12px;font-weight:600;color:var(--text)">${currentUser.name}</div>
    <div style="font-size:10px;color:var(--text3)">${roleLabels[currentUser.role]}</div></div>`;
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function startClock() {
  const el = document.getElementById('live-clock');
  function tick() {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('en-US', {hour:'2-digit',minute:'2-digit',second:'2-digit'});
  }
  tick();
  clockTimer = setInterval(tick, 1000);
}

function toast(msg, type='success') {
  const el = document.getElementById('toast');
  const icons = { success:'ti-check', error:'ti-x', info:'ti-info-circle' };
  const colors = { success:'var(--green)', error:'var(--red)', info:'var(--blue)' };
  el.style.borderColor = colors[type];
  el.style.color = type === 'success' ? 'var(--green-light)' : type === 'error' ? 'var(--red-light)' : 'var(--blue-light)';
  el.innerHTML = `<i class="ti ${icons[type]}"></i><span>${msg}</span>`;
  el.style.display = 'flex';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.style.display = 'none', 3000);
}

function updateAlertBadge() {
  const badge = document.getElementById('alert-badge');
  if (badge) badge.style.display = DB.lowStockItems.length > 0 ? 'block' : 'none';
}

function openModal(html) {
  document.getElementById('modal-box').innerHTML = html;
  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal(e) {
  if (!e || e.target === document.getElementById('modal-overlay')) {
    document.getElementById('modal-overlay').classList.remove('open');
  }
}

function switchTab(tabId, groupClass) {
  const group = groupClass || 'tab-group-default';
  document.querySelectorAll(`.${group}-pane`).forEach(p => p.classList.remove('active'));
  document.querySelectorAll(`.${group}-btn`).forEach(b => b.classList.remove('active'));
  document.getElementById(`tab-pane-${tabId}`).classList.add('active');
  document.getElementById(`tab-btn-${tabId}`).classList.add('active');
}

function fmtMoney(n) { return '$' + Number(n).toFixed(2); }
function fmtPct(n)   { return Math.round(n) + '%'; }
function margin(price, cost) { return price > 0 ? ((price - cost) / price * 100) : 0; }
function profit(price, cost) { return price - cost; }
function stockPct(item) { return Math.min(100, Math.round(item.stock / (item.minStock * 3) * 100)); }
function stockColor(item) {
  const pct = item.stock / item.minStock;
  if (pct <= 0.5) return 'var(--red)';
  if (pct <= 1)   return 'var(--amber)';
  return 'var(--green)';
}

function badgeStatus(status) {
  const map = { paid:'badge-green', pending:'badge-amber', overdue:'badge-red' };
  return `<span class="badge ${map[status]||'badge-gray'}">${status}</span>`;
}

function openSettings() {
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-settings"></i> Settings</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-group"><label>Store Name</label><input id="set-name" value="${DB.store.name}"/></div>
    <div class="form-group"><label>Store Address</label><input id="set-addr" value="${DB.store.address}"/></div>
    <div class="form-group"><label>Your Password</label><input type="password" id="set-pass" placeholder="New password (leave blank to keep)"/></div>
    <div class="info-banner purple"><i class="ti ti-info-circle"></i> Data is saved automatically in your browser storage.</div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveSettings()"><i class="ti ti-check"></i> Save Settings</button>
    </div>`);
}

function saveSettings() {
  DB.store.name    = document.getElementById('set-name').value;
  DB.store.address = document.getElementById('set-addr').value;
  const np = document.getElementById('set-pass').value;
  if (np) {
    const u = DB.users.find(x=>x.username===currentUser.username);
    if (u) { u.password = np; currentUser = u; }
  }
  document.getElementById('store-name-label').textContent = DB.store.name;
  saveDB();
  closeModal();
  toast('Settings saved!');
}

// Enter key on login
document.addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && document.getElementById('login-screen').style.display !== 'none') doLogin();
});
