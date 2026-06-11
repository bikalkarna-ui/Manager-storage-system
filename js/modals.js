// ===== ALL MODAL DIALOGS =====

// ===== ADD INVENTORY ITEM =====
function openAddItemModal() {
  const skuNum = String(DB.inventory.length + 1).padStart(3, '0');
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-plus"></i> Add New Item</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-row">
      <div class="form-group"><label>SKU ID</label><input id="ai-sku" value="SKU${skuNum}"/></div>
      <div class="form-group"><label>Barcode</label><input id="ai-barcode" placeholder="012345678900"/></div>
    </div>
    <div class="form-group"><label>Item Name</label><input id="ai-name" placeholder="e.g. Lay's Classic 1oz"/></div>
    <div class="form-row">
      <div class="form-group"><label>Category</label>
        <select id="ai-cat"><option>Snacks</option><option>Beverages</option><option>Candy</option><option>Tobacco</option><option>Misc</option><option>OTC</option><option>Dairy</option><option>Frozen</option></select>
      </div>
      <div class="form-group"><label>Vendor</label><input id="ai-vendor" placeholder="Vendor name"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Cost Price ($)</label><input id="ai-cost" type="number" step="0.01" value="1.00" oninput="calcAddMargin()"/></div>
      <div class="form-group"><label>Margin %</label><input id="ai-margin" type="number" value="40" oninput="calcAddMargin()"/></div>
    </div>
    <div class="price-summary" id="ai-calc">
      <div class="price-row"><span>Cost</span><span id="ai-c">$1.00</span></div>
      <div class="price-row"><span>Sell Price (auto)</span><span id="ai-p" style="color:var(--purple-light);font-weight:700">$1.67</span></div>
      <div class="price-row"><span>Profit / unit</span><span id="ai-pr" style="color:var(--green)">$0.67</span></div>
    </div>
    <div class="form-row mt-12">
      <div class="form-group"><label>Initial Stock</label><input id="ai-stock" type="number" value="0"/></div>
      <div class="form-group"><label>Min Stock (reorder point)</label><input id="ai-min" type="number" value="20"/></div>
    </div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveNewItem()"><i class="ti ti-check"></i> Add Item</button>
    </div>`);
  calcAddMargin();
}

function calcAddMargin() {
  const cost   = parseFloat(document.getElementById('ai-cost')?.value)||0;
  const mPct   = parseFloat(document.getElementById('ai-margin')?.value)||0;
  const sell   = mPct >= 100 ? cost * 2 : cost / (1 - mPct/100);
  const prf    = sell - cost;
  const cEl=document.getElementById('ai-c'), pEl=document.getElementById('ai-p'), prEl=document.getElementById('ai-pr');
  if(cEl)  cEl.textContent  = fmtMoney(cost);
  if(pEl)  pEl.textContent  = fmtMoney(sell);
  if(prEl) prEl.textContent = fmtMoney(prf);
}

function saveNewItem() {
  const name = document.getElementById('ai-name')?.value?.trim();
  if(!name){ toast('Item name required','error'); return; }
  const cost   = parseFloat(document.getElementById('ai-cost')?.value)||0;
  const mPct   = parseFloat(document.getElementById('ai-margin')?.value)||40;
  const sell   = mPct >= 100 ? cost * 2 : cost / (1 - mPct/100);
  DB.addInventoryItem({
    id:       document.getElementById('ai-sku')?.value?.trim()||'SKU999',
    barcode:  document.getElementById('ai-barcode')?.value?.trim()||'',
    name,
    cat:      document.getElementById('ai-cat')?.value||'Misc',
    vendor:   document.getElementById('ai-vendor')?.value?.trim()||'',
    cost,
    price:    Math.round(sell*100)/100,
    stock:    parseInt(document.getElementById('ai-stock')?.value)||0,
    minStock: parseInt(document.getElementById('ai-min')?.value)||20,
  });
  saveDB();
  closeModal();
  toast('Item added successfully!');
  showPage('inventory');
}

// ===== EDIT INVENTORY ITEM =====
function openEditItemModal(id) {
  const item = DB.inventory.find(i=>i.id===id);
  if(!item) return;
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-edit"></i> Edit Item</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-group"><label>Item Name</label><input id="ei-name" value="${item.name}"/></div>
    <div class="form-row">
      <div class="form-group"><label>Category</label>
        <select id="ei-cat"><option ${item.cat==='Snacks'?'selected':''}>Snacks</option><option ${item.cat==='Beverages'?'selected':''}>Beverages</option><option ${item.cat==='Candy'?'selected':''}>Candy</option><option ${item.cat==='Tobacco'?'selected':''}>Tobacco</option><option ${item.cat==='Misc'?'selected':''}>Misc</option><option ${item.cat==='OTC'?'selected':''}>OTC</option></select>
      </div>
      <div class="form-group"><label>Vendor</label><input id="ei-vendor" value="${item.vendor}"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Cost Price ($)</label><input id="ei-cost" type="number" step="0.01" value="${item.cost}"/></div>
      <div class="form-group"><label>Sell Price ($)</label><input id="ei-price" type="number" step="0.01" value="${item.price}"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Current Stock</label><input id="ei-stock" type="number" value="${item.stock}"/></div>
      <div class="form-group"><label>Min Stock</label><input id="ei-min" type="number" value="${item.minStock}"/></div>
    </div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveEditItem('${id}')"><i class="ti ti-check"></i> Save Changes</button>
    </div>`);
}

function saveEditItem(id) {
  DB.updateInventoryItem(id, {
    name:     document.getElementById('ei-name')?.value?.trim(),
    cat:      document.getElementById('ei-cat')?.value,
    vendor:   document.getElementById('ei-vendor')?.value?.trim(),
    cost:     parseFloat(document.getElementById('ei-cost')?.value)||0,
    price:    parseFloat(document.getElementById('ei-price')?.value)||0,
    stock:    parseInt(document.getElementById('ei-stock')?.value)||0,
    minStock: parseInt(document.getElementById('ei-min')?.value)||0,
  });
  saveDB();
  closeModal();
  toast('Item updated!');
  showPage('inventory');
}

function openAdjStockModal(id) {
  const item = DB.inventory.find(i=>i.id===id);
  if(!item) return;
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-adjustments"></i> Adjust Stock — ${item.name}</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="info-banner purple"><i class="ti ti-info-circle"></i> Current stock: <b>${item.stock}</b> units</div>
    <div class="form-group"><label>Adjustment Type</label>
      <select id="adj-type"><option value="set">Set exact count</option><option value="add">Add units (+)</option><option value="remove">Remove units (-)</option></select>
    </div>
    <div class="form-group"><label>Quantity</label><input id="adj-qty" type="number" value="${item.stock}" min="0"/></div>
    <div class="form-group"><label>Reason (optional)</label><input id="adj-reason" placeholder="e.g. physical count, damage, theft..."/></div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveStockAdj('${id}')"><i class="ti ti-check"></i> Apply Adjustment</button>
    </div>`);
}

function saveStockAdj(id) {
  const item = DB.inventory.find(i=>i.id===id);
  if(!item) return;
  const type = document.getElementById('adj-type')?.value;
  const qty  = parseInt(document.getElementById('adj-qty')?.value)||0;
  if (type==='set')    item.stock = qty;
  if (type==='add')    item.stock += qty;
  if (type==='remove') item.stock = Math.max(0, item.stock - qty);
  saveDB();
  updateAlertBadge();
  closeModal();
  toast('Stock adjusted!');
  showPage('inventory');
}

function confirmDeleteItem(id) {
  const item = DB.inventory.find(i=>i.id===id);
  if(!item) return;
  openModal(`
    <div class="modal-title"><h3 style="color:var(--red)"><i class="ti ti-trash"></i> Delete Item</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <p style="margin-bottom:16px">Are you sure you want to delete <b>${item.name}</b>? This cannot be undone.</p>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-danger" onclick="doDeleteItem('${id}')"><i class="ti ti-trash"></i> Delete Item</button>
    </div>`);
}

function doDeleteItem(id) {
  DB.deleteInventoryItem(id);
  saveDB();
  closeModal();
  toast('Item deleted');
  showPage('inventory');
}

// ===== PRICING MODAL =====
function openPricingModal() {
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-calculator"></i> Price & Margin Calculator</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-row">
      <div class="form-group"><label>Item (select or type)</label>
        <select id="pm-item" onchange="loadItemPrice()">
          <option value="">Custom item</option>
          ${DB.inventory.map(i=>`<option value="${i.id}" data-cost="${i.cost}">${i.name}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Approved By</label>
        <select id="pm-approver"><option>Store Manager</option><option>Owner</option></select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Cost Price ($)</label><input id="pm-cost" type="number" step="0.01" value="1.00" oninput="calcPM()"/></div>
      <div class="form-group"><label>Target Margin %</label><input id="pm-margin" type="number" value="40" oninput="calcPM()"/></div>
    </div>
    <div class="price-summary">
      <div class="price-row"><span>Cost price</span><span id="pm-c">$1.00</span></div>
      <div class="price-row"><span>Margin amount</span><span id="pm-ma" style="color:var(--green)">+$0.67</span></div>
      <div class="price-row total"><span>Sell price (auto scan)</span><span id="pm-sell" style="color:var(--purple-light)">$1.67</span></div>
      <div class="price-row"><span>Profit per unit</span><span id="pm-pu" style="color:var(--green)">$0.67</span></div>
      <div class="price-row"><span>Profit per case (24)</span><span id="pm-pc" style="color:var(--green)">$16.00</span></div>
      <div class="price-row"><span>Profit per case (12)</span><span id="pm-p12" style="color:var(--green)">$8.00</span></div>
    </div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="approvePriceAndPush()"><i class="ti ti-check"></i> Approve & Push to POS</button>
    </div>`);
  calcPM();
}

function loadItemPrice() {
  const sel = document.getElementById('pm-item');
  const opt = sel.options[sel.selectedIndex];
  const cost = opt.dataset.cost;
  if(cost) { const el=document.getElementById('pm-cost'); if(el) el.value=cost; calcPM(); }
}

function calcPM() {
  const cost = parseFloat(document.getElementById('pm-cost')?.value)||0;
  const mPct = parseFloat(document.getElementById('pm-margin')?.value)||0;
  const sell = mPct>=100 ? cost*2 : cost/(1-mPct/100);
  const prf  = sell - cost;
  const set = (id,val) => { const e=document.getElementById(id); if(e) e.textContent=val; };
  set('pm-c',   fmtMoney(cost));
  set('pm-ma',  '+'+fmtMoney(prf));
  set('pm-sell',fmtMoney(sell));
  set('pm-pu',  fmtMoney(prf));
  set('pm-pc',  fmtMoney(prf*24));
  set('pm-p12', fmtMoney(prf*12));
}

function approvePriceAndPush() {
  const itemId = document.getElementById('pm-item')?.value;
  const sell   = parseFloat(document.getElementById('pm-sell')?.textContent?.replace('$',''))||0;
  const cost   = parseFloat(document.getElementById('pm-cost')?.value)||0;
  if(itemId) { DB.updateInventoryItem(itemId, {price:sell, cost}); saveDB(); }
  closeModal();
  toast('Price approved and pushed to POS!');
  if(currentPage==='pricing') showPage('pricing');
}

function openEditPriceModal(id) {
  const item = DB.inventory.find(i=>i.id===id);
  if(!item) return;
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-tag"></i> Update Price — ${item.name}</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-row">
      <div class="form-group"><label>Cost Price ($)</label><input id="ep-cost" type="number" step="0.01" value="${item.cost}" oninput="calcEP()"/></div>
      <div class="form-group"><label>Target Margin %</label><input id="ep-margin" type="number" value="${Math.round(margin(item.price,item.cost))}" oninput="calcEP()"/></div>
    </div>
    <div class="price-summary">
      <div class="price-row total"><span>New sell price</span><span id="ep-sell" style="color:var(--purple-light)">${fmtMoney(item.price)}</span></div>
      <div class="price-row"><span>Profit/unit</span><span id="ep-prof" style="color:var(--green)">${fmtMoney(profit(item.price,item.cost))}</span></div>
    </div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveEditPrice('${id}')"><i class="ti ti-check"></i> Approve & Push to POS</button>
    </div>`);
}

function calcEP() {
  const cost = parseFloat(document.getElementById('ep-cost')?.value)||0;
  const mPct = parseFloat(document.getElementById('ep-margin')?.value)||0;
  const sell = mPct>=100?cost*2:cost/(1-mPct/100);
  const s=document.getElementById('ep-sell'), p=document.getElementById('ep-prof');
  if(s) s.textContent=fmtMoney(sell);
  if(p) p.textContent=fmtMoney(sell-cost);
}

function saveEditPrice(id) {
  const cost = parseFloat(document.getElementById('ep-cost')?.value)||0;
  const mPct = parseFloat(document.getElementById('ep-margin')?.value)||0;
  const sell = mPct>=100?cost*2:cost/(1-mPct/100);
  DB.updateInventoryItem(id,{cost, price:Math.round(sell*100)/100});
  saveDB();
  closeModal();
  toast('Price updated and pushed to POS!');
  showPage('pricing');
}

// ===== INVOICE MODALS =====
function openNewInvoiceModal() {
  const vendors = [...new Set(DB.inventory.map(i=>i.vendor))].sort();
  const id = `INV-2026-${String(DB.invoices.length+1).padStart(3,'0')}`;
  const today = '2026-06-10';
  const due14 = '2026-06-24';
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-file-invoice"></i> New Invoice</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-row">
      <div class="form-group"><label>Invoice #</label><input id="ni-id" value="${id}"/></div>
      <div class="form-group"><label>Vendor</label>
        <select id="ni-vendor"><option value="">Select vendor...</option>${vendors.map(v=>`<option>${v}</option>`).join('')}</select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Invoice Date</label><input id="ni-date" type="date" value="${today}"/></div>
      <div class="form-group"><label>Due Date</label><input id="ni-due" type="date" value="${due14}"/></div>
    </div>
    <div class="form-group"><label>Total Amount ($)</label><input id="ni-total" type="number" step="0.01" placeholder="0.00"/></div>
    <div class="form-group"><label>Notes</label><input id="ni-notes" placeholder="Payment terms, special notes..."/></div>
    <div class="form-group"><label>Status</label>
      <select id="ni-status"><option value="pending">Pending</option><option value="paid">Paid</option><option value="overdue">Overdue</option></select>
    </div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveNewInvoice()"><i class="ti ti-check"></i> Add Invoice</button>
    </div>`);
}

function saveNewInvoice() {
  const vendor = document.getElementById('ni-vendor')?.value;
  const total  = parseFloat(document.getElementById('ni-total')?.value)||0;
  if(!vendor){ toast('Select a vendor','error'); return; }
  if(!total) { toast('Enter invoice total','error'); return; }
  DB.addInvoice({
    id:     document.getElementById('ni-id')?.value||'INV-NEW',
    vendor,
    date:   document.getElementById('ni-date')?.value||'2026-06-10',
    due:    document.getElementById('ni-due')?.value||'2026-06-24',
    items:[], qty:[], total,
    status: document.getElementById('ni-status')?.value||'pending',
    notes:  document.getElementById('ni-notes')?.value||'',
  });
  saveDB();
  closeModal();
  toast('Invoice added!');
  showPage('invoices');
}

function viewInvoiceDetail(id) {
  const inv = DB.invoices.find(i=>i.id===id);
  if(!inv) return;
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-file-invoice"></i> ${inv.id}</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="price-summary" style="margin-bottom:14px">
      <div class="price-row"><span>Vendor</span><span style="font-weight:600">${inv.vendor}</span></div>
      <div class="price-row"><span>Invoice Date</span><span>${inv.date}</span></div>
      <div class="price-row"><span>Due Date</span><span style="color:${inv.status==='overdue'?'var(--red)':'var(--text)'}">${inv.due}</span></div>
      <div class="price-row total"><span>Total</span><span>${fmtMoney(inv.total)}</span></div>
      <div class="price-row"><span>Status</span><span>${badgeStatus(inv.status)}</span></div>
      ${inv.notes?`<div class="price-row"><span>Notes</span><span>${inv.notes}</span></div>`:''}
    </div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Close</button>
      ${inv.status!=='paid'?`<button class="btn btn-primary" onclick="markInvoicePaid('${inv.id}');closeModal()"><i class="ti ti-check"></i> Mark Paid</button>`:''}
    </div>`);
}

// ===== FUEL MODALS =====
function openFuelDeliveryModal(preKey) {
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-gas-station"></i> Log Fuel Delivery</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-group"><label>Fuel Type</label>
      <select id="fd-type">
        <option value="unleaded" ${preKey==='unleaded'?'selected':''}>Regular 87</option>
        <option value="premium"  ${preKey==='premium' ?'selected':''}>Premium 93</option>
        <option value="diesel"   ${preKey==='diesel'  ?'selected':''}>Diesel</option>
      </select>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Gallons Delivered</label><input id="fd-gallons" type="number" placeholder="e.g. 5000"/></div>
      <div class="form-group"><label>Cost per Gallon ($)</label><input id="fd-cpg" type="number" step="0.001" placeholder="e.g. 2.850"/></div>
    </div>
    <div class="form-group"><label>Supplier / Truck #</label><input id="fd-supplier" placeholder="Fuel supplier name"/></div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveFuelDelivery()"><i class="ti ti-check"></i> Log Delivery</button>
    </div>`);
}

function saveFuelDelivery() {
  const key     = document.getElementById('fd-type')?.value;
  const gallons = parseInt(document.getElementById('fd-gallons')?.value)||0;
  const cpg     = parseFloat(document.getElementById('fd-cpg')?.value)||0;
  if(!gallons){ toast('Enter gallons','error'); return; }
  const fuel = DB.fuel[key];
  fuel.gallons = Math.min(fuel.capacity, fuel.gallons + gallons);
  fuel.deliveries = fuel.deliveries||[];
  fuel.deliveries.push({date:'2026-06-10', gallons, cost:gallons*cpg});
  saveDB();
  closeModal();
  toast(`${gallons.toLocaleString()} gallons logged!`);
  showPage('fuel');
}

function openUpdateFuelPrice(key) {
  const fuel = DB.fuel[key];
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-tag"></i> Update Price — ${fuel.label}</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-group"><label>New Price per Gallon ($)</label><input id="fp-price" type="number" step="0.001" value="${fuel.price}"/></div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveFuelPrice('${key}')"><i class="ti ti-check"></i> Update Price</button>
    </div>`);
}

function saveFuelPrice(key) {
  const p = parseFloat(document.getElementById('fp-price')?.value)||0;
  if(!p){ toast('Enter valid price','error'); return; }
  DB.fuel[key].price = p;
  saveDB();
  closeModal();
  toast('Fuel price updated!');
  showPage('fuel');
}

// ===== LOG DELIVERY =====
function openLogDeliveryModal() {
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-truck"></i> Log Vendor Delivery</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="form-group"><label>Item</label>
      <select id="ld-sku" onchange="loadDeliveryItem()">
        <option value="">Select item...</option>
        ${DB.inventory.map(i=>`<option value="${i.id}" data-vendor="${i.vendor}" data-name="${i.name}">${i.name}</option>`).join('')}
      </select>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Vendor</label><input id="ld-vendor" placeholder="Vendor name"/></div>
      <div class="form-group"><label>Units Brought</label><input id="ld-qty" type="number" placeholder="e.g. 48"/></div>
    </div>
    <div class="info-banner green" style="margin-top:4px"><i class="ti ti-info-circle"></i> Stock count will be updated automatically when you log this delivery.</div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveDelivery()"><i class="ti ti-check"></i> Log Delivery</button>
    </div>`);
}

function loadDeliveryItem() {
  const sel = document.getElementById('ld-sku');
  const opt = sel.options[sel.selectedIndex];
  const vEl = document.getElementById('ld-vendor');
  if(vEl && opt.dataset.vendor) vEl.value = opt.dataset.vendor;
}

function saveDelivery() {
  const skuId   = document.getElementById('ld-sku')?.value;
  const brought = parseInt(document.getElementById('ld-qty')?.value)||0;
  const vendor  = document.getElementById('ld-vendor')?.value?.trim();
  if(!skuId){ toast('Select an item','error'); return; }
  if(!brought){ toast('Enter quantity','error'); return; }
  const item = DB.inventory.find(i=>i.id===skuId);
  DB.logDelivery({ vendor, item:item?.name||'', skuId, brought, sold:0, date:'2026-06-10' });
  saveDB();
  updateAlertBadge();
  closeModal();
  toast(`Delivery logged! +${brought} units added to stock.`);
  showPage('vendor-deliveries');
}

// ===== REORDER MODAL =====
function openReorderModal(id) {
  const item = DB.inventory.find(i=>i.id===id);
  if(!item) return;
  const suggestQty = item.minStock * 3;
  openModal(`
    <div class="modal-title"><h3><i class="ti ti-truck"></i> Reorder — ${item.name}</h3><button class="btn btn-sm btn-icon" onclick="closeModal()"><i class="ti ti-x"></i></button></div>
    <div class="price-summary" style="margin-bottom:14px">
      <div class="price-row"><span>Current stock</span><span style="color:var(--red);font-weight:700">${item.stock} units</span></div>
      <div class="price-row"><span>Minimum stock</span><span>${item.minStock} units</span></div>
      <div class="price-row"><span>Suggested reorder qty</span><span style="color:var(--green);font-weight:700">${suggestQty} units</span></div>
      <div class="price-row"><span>Vendor</span><span>${item.vendor}</span></div>
      <div class="price-row total"><span>Est. reorder cost</span><span>${fmtMoney(suggestQty*item.cost)}</span></div>
    </div>
    <div class="form-group"><label>Quantity to Order</label><input id="ro-qty" type="number" value="${suggestQty}"/></div>
    <div class="modal-footer">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="placeReorder('${id}')"><i class="ti ti-send"></i> Send Reorder to ${item.vendor}</button>
    </div>`);
}

function placeReorder(id) {
  const item = DB.inventory.find(i=>i.id===id);
  const qty  = parseInt(document.getElementById('ro-qty')?.value)||0;
  closeModal();
  toast(`Reorder sent to ${item.vendor} for ${qty} units of ${item.name}!`);
}
