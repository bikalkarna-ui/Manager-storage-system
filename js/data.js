// ===== STOREOS DATA STORE =====
const DB = {
  store: { name: 'Sunrise C-Store', address: '1240 Main St, Dallas TX' },

  users: [
    { username: 'owner',   password: '1234', role: 'owner',   name: 'Alex Johnson',  color: '#7c6ff7' },
    { username: 'manager', password: '1234', role: 'manager', name: 'Maria Garcia',  color: '#34c77b' },
    { username: 'vendor',  password: '1234', role: 'vendor',  name: 'Tom Williams',  color: '#4a9eff' },
  ],

  inventory: [
    { id:'SKU001', name:"Lay's Classic 1oz",    cat:'Snacks',    cost:0.75, price:1.25, stock:142, minStock:30,  vendor:'SnackCo',         barcode:'012345678901' },
    { id:'SKU002', name:'Red Bull 8.4oz',        cat:'Beverages', cost:1.10, price:2.49, stock:8,   minStock:24,  vendor:'RedBull Dist',    barcode:'012345678902' },
    { id:'SKU003', name:'Marlboro Red King',      cat:'Tobacco',   cost:7.20, price:10.99,stock:45,  minStock:20,  vendor:'Philip Morris',   barcode:'012345678903' },
    { id:'SKU004', name:'5-Hour Energy 1.93oz',  cat:'Beverages', cost:1.40, price:3.49, stock:6,   minStock:12,  vendor:'Living Essentials',barcode:'012345678904' },
    { id:'SKU005', name:'Snickers 1.86oz',       cat:'Candy',     cost:0.55, price:1.29, stock:89,  minStock:40,  vendor:'Mars Inc',        barcode:'012345678905' },
    { id:'SKU006', name:'Gatorade Fruit Punch 32oz',cat:'Beverages',cost:0.90,price:2.19,stock:52,  minStock:30,  vendor:'PepsiCo',         barcode:'012345678906' },
    { id:'SKU007', name:'Bic Classic Lighter',   cat:'Misc',      cost:0.40, price:1.49, stock:33,  minStock:20,  vendor:'Bic Corp',        barcode:'012345678907' },
    { id:'SKU008', name:'Newport 100s Box',       cat:'Tobacco',   cost:7.50, price:11.49,stock:3,   minStock:20,  vendor:'Reynolds',        barcode:'012345678908' },
    { id:'SKU009', name:'Cheetos Crunchy 1oz',   cat:'Snacks',    cost:0.70, price:1.19, stock:98,  minStock:30,  vendor:'SnackCo',         barcode:'012345678909' },
    { id:'SKU010', name:'Monster Energy 16oz',   cat:'Beverages', cost:1.50, price:3.29, stock:28,  minStock:24,  vendor:'Monster Beverage',barcode:'012345678910' },
    { id:'SKU011', name:'Pepsi 20oz Bottle',     cat:'Beverages', cost:0.60, price:1.89, stock:64,  minStock:36,  vendor:'PepsiCo',         barcode:'012345678911' },
    { id:'SKU012', name:'Kit Kat 1.5oz',         cat:'Candy',     cost:0.60, price:1.39, stock:55,  minStock:30,  vendor:'Nestle',          barcode:'012345678912' },
    { id:'SKU013', name:'Camel Blue King',       cat:'Tobacco',   cost:7.00, price:10.49,stock:18,  minStock:20,  vendor:'Reynolds',        barcode:'012345678913' },
    { id:'SKU014', name:'Doritos Nacho 1oz',     cat:'Snacks',    cost:0.72, price:1.25, stock:110, minStock:30,  vendor:'SnackCo',         barcode:'012345678914' },
    { id:'SKU015', name:'Aquafina 16.9oz',       cat:'Beverages', cost:0.30, price:0.99, stock:200, minStock:48,  vendor:'PepsiCo',         barcode:'012345678915' },
    { id:'SKU016', name:'Tylenol Extra Strength 24ct',cat:'OTC',  cost:3.20, price:6.99, stock:12,  minStock:10,  vendor:'J&J',             barcode:'012345678916' },
    { id:'SKU017', name:'Rolling Papers 1¼',     cat:'Misc',      cost:0.50, price:1.99, stock:40,  minStock:15,  vendor:'OCB',             barcode:'012345678917' },
    { id:'SKU018', name:'Redbull Sugar Free 8.4oz',cat:'Beverages',cost:1.10,price:2.49,stock:14,  minStock:24,  vendor:'RedBull Dist',    barcode:'012345678918' },
  ],

  invoices: [
    { id:'INV-2026-001', vendor:'SnackCo',          date:'2026-06-08', due:'2026-06-22', items:['SKU001','SKU009','SKU014'], qty:[144,96,96], total:340.50,  status:'paid',    notes:'' },
    { id:'INV-2026-002', vendor:'PepsiCo',           date:'2026-06-07', due:'2026-06-21', items:['SKU006','SKU011','SKU015'],qty:[48,72,200],  total:214.00,  status:'pending', notes:'Net 14 terms' },
    { id:'INV-2026-003', vendor:'RedBull Dist',      date:'2026-06-06', due:'2026-06-20', items:['SKU002','SKU018'],          qty:[24,24],     total:132.00,  status:'paid',    notes:'' },
    { id:'INV-2026-004', vendor:'Reynolds',          date:'2026-05-25', due:'2026-06-08', items:['SKU008','SKU013'],          qty:[25,25],     total:450.00,  status:'overdue', notes:'PAST DUE' },
    { id:'INV-2026-005', vendor:'Mars Inc',          date:'2026-06-04', due:'2026-06-18', items:['SKU005','SKU012'],          qty:[100,60],    total:165.00,  status:'paid',    notes:'' },
    { id:'INV-2026-006', vendor:'Monster Beverage',  date:'2026-06-03', due:'2026-06-17', items:['SKU010'],                  qty:[48],        total:72.00,   status:'pending', notes:'' },
    { id:'INV-2026-007', vendor:'Philip Morris',     date:'2026-06-01', due:'2026-06-15', items:['SKU003'],                  qty:[50],        total:360.00,  status:'overdue', notes:'2nd notice sent' },
  ],

  deliveries: [
    { vendor:'SnackCo',          item:"Lay's Classic 1oz",    skuId:'SKU001', brought:50, sold:32, date:'2026-06-08' },
    { vendor:'PepsiCo',          item:'Gatorade Fruit Punch', skuId:'SKU006', brought:48, sold:15, date:'2026-06-07' },
    { vendor:'RedBull Dist',     item:'Red Bull 8.4oz',        skuId:'SKU002', brought:24, sold:16, date:'2026-06-06' },
    { vendor:'Mars Inc',         item:'Snickers 1.86oz',       skuId:'SKU005', brought:100,sold:42, date:'2026-06-04' },
    { vendor:'Reynolds',         item:'Newport 100s Box',      skuId:'SKU008', brought:25, sold:22, date:'2026-05-25' },
    { vendor:'Monster Beverage', item:'Monster Energy 16oz',   skuId:'SKU010', brought:48, sold:20, date:'2026-06-03' },
    { vendor:'SnackCo',          item:'Cheetos Crunchy 1oz',   skuId:'SKU009', brought:96, sold:30, date:'2026-06-08' },
  ],

  sales: [
    { id:'TX001', time:'08:12', date:'2026-06-10', items:[{sku:'SKU001',name:"Lay's Classic 1oz",   qty:3,price:1.25,cost:0.75}], cashier:'Maria Garcia',  method:'cash' },
    { id:'TX002', time:'08:45', date:'2026-06-10', items:[{sku:'SKU002',name:'Red Bull 8.4oz',       qty:2,price:2.49,cost:1.10}], cashier:'Maria Garcia',  method:'card' },
    { id:'TX003', time:'09:10', date:'2026-06-10', items:[{sku:'SKU003',name:'Marlboro Red King',    qty:1,price:10.99,cost:7.20},{sku:'SKU007',name:'Bic Classic Lighter',qty:1,price:1.49,cost:0.40}], cashier:'Maria Garcia', method:'cash' },
    { id:'TX004', time:'09:34', date:'2026-06-10', items:[{sku:'SKU005',name:'Snickers 1.86oz',      qty:4,price:1.29,cost:0.55}], cashier:'Maria Garcia',  method:'cash' },
    { id:'TX005', time:'10:02', date:'2026-06-10', items:[{sku:'SKU006',name:'Gatorade Fruit Punch', qty:3,price:2.19,cost:0.90}], cashier:'Alex Johnson',  method:'card' },
    { id:'TX006', time:'10:30', date:'2026-06-10', items:[{sku:'SKU004',name:'5-Hour Energy 1.93oz', qty:2,price:3.49,cost:1.40}], cashier:'Alex Johnson',  method:'card' },
    { id:'TX007', time:'11:15', date:'2026-06-10', items:[{sku:'SKU001',name:"Lay's Classic 1oz",    qty:5,price:1.25,cost:0.75},{sku:'SKU015',name:'Aquafina 16.9oz',qty:2,price:0.99,cost:0.30}], cashier:'Maria Garcia', method:'cash' },
    { id:'TX008', time:'11:48', date:'2026-06-10', items:[{sku:'SKU003',name:'Marlboro Red King',    qty:2,price:10.99,cost:7.20}], cashier:'Maria Garcia', method:'cash' },
    { id:'TX009', time:'12:20', date:'2026-06-10', items:[{sku:'SKU010',name:'Monster Energy 16oz',  qty:1,price:3.29,cost:1.50},{sku:'SKU014',name:'Doritos Nacho 1oz',qty:2,price:1.25,cost:0.72}], cashier:'Alex Johnson', method:'card' },
    { id:'TX010', time:'13:05', date:'2026-06-10', items:[{sku:'SKU011',name:'Pepsi 20oz Bottle',    qty:3,price:1.89,cost:0.60}], cashier:'Maria Garcia',  method:'cash' },
  ],

  fuel: {
    unleaded: { label:'Regular 87',  price:3.45, gallons:8420,  capacity:10000, deliveries:[{date:'2026-06-05',gallons:5000,cost:16250}] },
    premium:  { label:'Premium 93',  price:3.89, gallons:5100,  capacity:8000,  deliveries:[{date:'2026-06-03',gallons:4000,cost:14560}] },
    diesel:   { label:'Diesel',      price:3.79, gallons:1800,  capacity:6000,  deliveries:[{date:'2026-05-28',gallons:3000,cost:10560}] },
  },

  recommendations: [
    { name:'Prime Hydration Drink', cat:'Beverages', estMargin:42, reason:'Trending in C-stores nationwide. Strong Gen Z demand. Fast reorder velocity.', priority:'high' },
    { name:'Celsius Energy 12oz',   cat:'Beverages', estMargin:40, reason:'Outselling Red Bull in many markets. Low competition in your area.', priority:'high' },
    { name:'Quest Protein Bar',     cat:'Snacks',    estMargin:45, reason:'Health-conscious segment growing. Margin 45%+. Long shelf life.', priority:'medium' },
    { name:'Takis Fuego 4oz',       cat:'Snacks',    estMargin:38, reason:"You're selling Lay's well — add spicy option to capture more snack sales.", priority:'medium' },
    { name:'Bodyarmor Sport 28oz',  cat:'Beverages', estMargin:38, reason:'Gatorade alternative popular in summer. Good margins and shelf stability.', priority:'medium' },
    { name:'Juul Pods 4-pack',      cat:'Tobacco',   estMargin:35, reason:'High demand, fast turnover. Keep near register.', priority:'low' },
  ],

  // Computed helpers
  get lowStockItems() {
    return this.inventory.filter(i => i.stock <= i.minStock);
  },

  get todaySalesTotals() {
    let revenue = 0, profit = 0, units = 0;
    this.sales.forEach(tx => {
      tx.items.forEach(it => {
        revenue += it.price * it.qty;
        profit  += (it.price - it.cost) * it.qty;
        units   += it.qty;
      });
    });
    return { revenue, profit, units, txCount: this.sales.length };
  },

  get topSellingItems() {
    const map = {};
    this.sales.forEach(tx => {
      tx.items.forEach(it => {
        if (!map[it.name]) map[it.name] = { qty:0, revenue:0, profit:0 };
        map[it.name].qty     += it.qty;
        map[it.name].revenue += it.price * it.qty;
        map[it.name].profit  += (it.price - it.cost) * it.qty;
      });
    });
    return Object.entries(map).map(([name,v])=>({name,...v})).sort((a,b)=>b.qty-a.qty);
  },

  addSale(txn) {
    this.sales.push(txn);
    txn.items.forEach(it => {
      const inv = this.inventory.find(i=>i.id===it.sku);
      if (inv) inv.stock = Math.max(0, inv.stock - it.qty);
    });
  },

  addInventoryItem(item) { this.inventory.push(item); },
  updateInventoryItem(id, changes) {
    const idx = this.inventory.findIndex(i=>i.id===id);
    if (idx>=0) Object.assign(this.inventory[idx], changes);
  },
  deleteInventoryItem(id) {
    const idx = this.inventory.findIndex(i=>i.id===id);
    if (idx>=0) this.inventory.splice(idx,1);
  },

  addInvoice(inv) { this.invoices.push(inv); },
  markInvoicePaid(id) {
    const inv = this.invoices.find(i=>i.id===id);
    if (inv) inv.status='paid';
  },

  logDelivery(d) {
    this.deliveries.push(d);
    const inv = this.inventory.find(i=>i.id===d.skuId);
    if (inv) inv.stock += d.brought;
  },
};

// Persist to localStorage
function saveDB() {
  try { localStorage.setItem('storeos_db', JSON.stringify({
    inventory: DB.inventory,
    invoices: DB.invoices,
    deliveries: DB.deliveries,
    sales: DB.sales,
    fuel: DB.fuel,
  })); } catch(e) {}
}

function loadDB() {
  try {
    const raw = localStorage.getItem('storeos_db');
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.inventory) DB.inventory = saved.inventory;
    if (saved.invoices)  DB.invoices  = saved.invoices;
    if (saved.deliveries)DB.deliveries= saved.deliveries;
    if (saved.sales)     DB.sales     = saved.sales;
    if (saved.fuel)      DB.fuel      = saved.fuel;
  } catch(e) {}
}

loadDB();
