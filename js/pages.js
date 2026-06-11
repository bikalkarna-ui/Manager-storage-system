// ===== PAGE RENDERERS =====
const pageRenderers = {

  // ===== DASHBOARD =====
  dashboard() {
    const t = DB.todaySalesTotals;
    const low = DB.lowStockItems;
    const top = DB.topSellingItems;
    const pending = DB.invoices.filter(i=>i.status!=='paid');
    const overdue = DB.invoices.filter(i=>i.status==='overdue');
    const fuelLow  = Object.entries(DB.fuel).filter(([,f])=>f.gallons/f.capacity<0.25);
    return `
    <div class="page-header">
      <h2>Dashboard</h2>
      <span style="font-size:13px;color:var(--text3)"><i class="ti ti-calendar"></i> ${new Date().toDateString()}</span>
    </div>

    <div class="stats-grid">
      <div class="stat-card green"><div class="stat-label">Today's Revenue</div><div class="stat-value">${fmtMoney(t.revenue)}</div><div class="stat-sub">${t.txCount} transactions · ${t.units} units</div></div>
      <div class="stat-card green"><div class="stat-label">Today's Profit</div><div class="stat-value">${fmtMoney(t.profit)}</div><div class="stat-sub">Avg margin ${fmtPct(t.revenue>0?t.profit/t.revenue*100:0)}</div></div>
      <div class="stat-card ${low.length>0?'red':''}"><div class="stat-label">Low Stock Alerts</div><div class="stat-value">${low.length}</div><div class="stat-sub">${low.length>0?'Action needed':'All items stocked'}</div></div>
      <div class="stat-card ${overdue.length>0?'amber':''}"><div class="stat-label">Overdue Invoices</div><div class="stat-value">${overdue.length}</div><div class="stat-sub">${fmtMoney(overdue.reduce((s,i)=>s+i.total,0))} past due</div></div>
    </div>

    <div class="panel-grid panel-grid-2">
      <div class="panel">
        <div class="panel-header"><div class="panel-title"><i class="ti ti-trophy" style="color:var(--amber)"></i> Top Selling Today</div></div>
        <table>
          <thead><tr><th>#</th><th>Item</th><th>Units</th><th>Revenue</th></tr></thead>
          <tbody>${top.slice(0,6).map((item,i)=>`<tr>
            <td><span class="badge badge-purple">${i+1}</span></td>
            <td style="font-weight:500">${item.name}</td>
            <td>${item.qty}</td>
            <td class="text-green">${fmtMoney(item.revenue)}</td>
          </tr>`).join('')}</tbody>
        </table>
      </div>
      <div class="panel">
        <div class="panel-header"><div class="panel-title"><i class="ti ti-gas-station" style="color:var(--blue)"></i> Fuel Levels</div><button class="btn btn-sm" onclick="showPage('fuel')">View All</button></div>
        ${Object.entries(DB.fuel).map(([,f])=>{
          const pct = Math.round(f.gallons/f.capacity*100);
          const color = pct<25?'var(--red)':pct<50?'var(--amber)':'var(--green)';
          return `<div class="fuel-tank">
            <div class="fuel-tank-header">
              <span class="fuel-tank-name">${f.label}</span>
              <span class="fuel-tank-info">${f.gallons.toLocaleString()} / ${f.capacity.toLocaleString()} gal · ${fmtMoney(f.price)}/gal</span>
            </div>
            <div class="progress progress-md"><div class="progress-bar" style="width:${pct}%;background:${color}"></div></div>
            ${pct<25?`<div style="font-size:11px;color:var(--red);margin-top:4px"><i class="ti ti-alert-triangle"></i> Low — schedule refill</div>`:''}
          </div>`;
        }).join('')}
      </div>
    </div>

    ${low.length>0?`<div class="panel" style="border-color:#3d1a1a">
      <div class="panel-header"><div class="panel-title" style="color:var(--red)"><i class="ti ti-alert-triangle"></i> Items Needing Immediate Reorder</div><button class="btn btn-sm" onclick="showPage('alerts')">All Alerts</button></div>
      <table><thead><tr><th>Item</th><th>In Stock</th><th>Min</th><th>Vendor</th><th>Action</th></tr></thead>
      <tbody>${low.map(item=>`<tr>
        <td style="font-weight:500;color:var(--red-light)">${item.name}</td>
        <td><span class="badge badge-red">${item.stock}</span></td>
        <td>${item.minStock}</td>
        <td style="color:var(--text3)">${item.vendor}</td>
        <td><button class="btn btn-sm btn-danger" onclick="openReorderModal('${item.id}')"><i class="ti ti-truck"></i> Reorder</button></td>
      </tr>`).join('')}</tbody>
      </table></div>`:''}

    <div class="panel">
      <div class="panel-header"><div class="panel-title"><i class="ti ti-clock" style="color:var(--purple-light)"></i> Recent Transactions</div><button class="btn btn-sm" onclick="showPage('reports')">Full Report</button></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Time</th><th>Items</th><th>Total</th><th>Profit</th><th>Cashier</th><th>Method</th></tr></thead>
        <tbody>${[...DB.sales].reverse().slice(0,6).map(tx=>{
          const rev = tx.items.reduce((s,i)=>s+i.price*i.qty,0);
          const prf = tx.items.reduce((s,i)=>s+(i.price-i.cost)*i.qty,0);
          return `<tr>
            <td style="color:var(--text3)">${tx.time}</td>
            <td>${tx.items.map(i=>`${i.name} x${i.qty}`).join(', ')}</td>
            <td style="font-weight:600">${fmtMoney(rev)}</td>
            <td class="text-green">${fmtMoney(prf)}</td>
            <td style="color:var(--text3)">${tx.cashier}</td>
            <td><span class="badge ${tx.method==='card'?'badge-blue':'badge-gray'}">${tx.method}</span></td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>
    </div>`;
  },

  // ===== REPORTS =====
  reports() {
    const t = DB.todaySalesTotals;
    const top = DB.topSellingItems;
    return `
    <div class="page-header"><h2>Daily Reports</h2>
      <div class="actions">
        <button class="btn" onclick="printReport()"><i class="ti ti-printer"></i> Print</button>
        <button class="btn btn-primary" onclick="exportCSV()"><i class="ti ti-download"></i> Export CSV</button>
      </div>
    </div>
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-label">Opening Float</div><div class="stat-value">$200.00</div></div>
      <div class="stat-card green"><div class="stat-label">Total Revenue</div><div class="stat-value">${fmtMoney(t.revenue)}</div></div>
      <div class="stat-card green"><div class="stat-label">Gross Profit</div><div class="stat-value">${fmtMoney(t.profit)}</div><div class="stat-sub">${fmtPct(t.revenue>0?t.profit/t.revenue*100:0)} margin</div></div>
      <div class="stat-card"><div class="stat-label">Units Sold</div><div class="stat-value">${t.units}</div><div class="stat-sub">${t.txCount} transactions</div></div>
    </div>

    <div class="tabs">
      <button class="tab-btn rep-btn active" id="tab-btn-live"   onclick="switchTab('live','rep')">Live Sales</button>
      <button class="tab-btn rep-btn"         id="tab-btn-top"    onclick="switchTab('top','rep')">Top Items</button>
      <button class="tab-btn rep-btn"         id="tab-btn-close"  onclick="switchTab('close','rep')">Closing Report</button>
      <button class="tab-btn rep-btn"         id="tab-btn-cashier"onclick="switchTab('cashier','rep')">By Cashier</button>
    </div>

    <div class="tab-pane rep-pane active" id="tab-pane-live">
      <div class="panel"><div class="panel-header"><div class="panel-title">All Transactions Today</div><span class="badge badge-green"><i class="ti ti-circle-filled" style="font-size:8px"></i> Live</span></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Time</th><th>Transaction ID</th><th>Items</th><th>Revenue</th><th>Profit</th><th>Cashier</th><th>Method</th></tr></thead>
        <tbody>${[...DB.sales].reverse().map(tx=>{
          const rev = tx.items.reduce((s,i)=>s+i.price*i.qty,0);
          const prf = tx.items.reduce((s,i)=>s+(i.price-i.cost)*i.qty,0);
          return `<tr>
            <td style="color:var(--text3)">${tx.time}</td>
            <td style="color:var(--purple-light);font-family:monospace">${tx.id}</td>
            <td><div style="max-width:260px">${tx.items.map(i=>`<span class="badge badge-gray" style="margin:1px">${i.name} ×${i.qty}</span>`).join('')}</div></td>
            <td style="font-weight:600">${fmtMoney(rev)}</td>
            <td class="text-green">${fmtMoney(prf)}</td>
            <td>${tx.cashier}</td>
            <td><span class="badge ${tx.method==='card'?'badge-blue':'badge-gray'}">${tx.method}</span></td>
          </tr>`;
        }).join('')}</tbody>
      </table></div></div>
    </div>

    <div class="tab-pane rep-pane" id="tab-pane-top">
      <div class="panel"><div class="panel-header"><div class="panel-title">Best Selling Items</div></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Rank</th><th>Item</th><th>Units Sold</th><th>Revenue</th><th>Profit</th><th>Margin</th></tr></thead>
        <tbody>${top.map((item,i)=>`<tr>
          <td><span class="badge badge-purple">#${i+1}</span></td>
          <td style="font-weight:600">${item.name}</td>
          <td>${item.qty}</td>
          <td>${fmtMoney(item.revenue)}</td>
          <td class="text-green">${fmtMoney(item.profit)}</td>
          <td><span class="badge ${item.revenue>0&&item.profit/item.revenue>=.35?'badge-green':'badge-amber'}">${fmtPct(item.revenue>0?item.profit/item.revenue*100:0)}</span></td>
        </tr>`).join('')}</tbody>
      </table></div></div>
    </div>

    <div class="tab-pane rep-pane" id="tab-pane-close">
      <div class="panel"><div class="panel-header"><div class="panel-title">End of Day Closing Summary</div>
      ${currentUser.role==='manager'?`<button class="btn btn-primary" onclick="toast('Closing report sent to owner!')"><i class="ti ti-send"></i> Send to Owner</button>`:''}
      </div>
      <div class="price-summary">
        <div class="price-row"><span>Opening float</span><span>$200.00</span></div>
        <div class="price-row"><span>Cash sales (est. 60%)</span><span>${fmtMoney(t.revenue*.6)}</span></div>
        <div class="price-row"><span>Card sales (est. 40%)</span><span>${fmtMoney(t.revenue*.4)}</span></div>
        <div class="price-row"><span>Total transactions</span><span>${t.txCount}</span></div>
        <div class="price-row total"><span>Expected closing cash</span><span>${fmtMoney(200+t.revenue*.6)}</span></div>
        <div class="price-row"><span style="color:var(--green)">Gross profit</span><span style="color:var(--green)">${fmtMoney(t.profit)}</span></div>
        <div class="price-row"><span style="color:var(--text3)">Margin</span><span style="color:var(--text3)">${fmtPct(t.revenue>0?t.profit/t.revenue*100:0)}</span></div>
      </div>
      <div class="mt-12"><button class="btn" onclick="printReport()"><i class="ti ti-printer"></i> Print Closing Report</button></div>
      </div>
    </div>

    <div class="tab-pane rep-pane" id="tab-pane-cashier">
      <div class="panel"><div class="panel-header"><div class="panel-title">Sales by Cashier</div></div>
      ${(()=>{
        const byC = {};
        DB.sales.forEach(tx=>{
          if(!byC[tx.cashier]) byC[tx.cashier]={txns:0,rev:0,prof:0,units:0};
          const c=byC[tx.cashier];
          c.txns++;
          tx.items.forEach(i=>{c.rev+=i.price*i.qty;c.prof+=(i.price-i.cost)*i.qty;c.units+=i.qty;});
        });
        return `<table><thead><tr><th>Cashier</th><th>Transactions</th><th>Units</th><th>Revenue</th><th>Profit</th></tr></thead><tbody>
          ${Object.entries(byC).map(([name,d])=>`<tr>
            <td style="font-weight:500">${name}</td>
            <td>${d.txns}</td><td>${d.units}</td>
            <td>${fmtMoney(d.rev)}</td>
            <td class="text-green">${fmtMoney(d.prof)}</td>
          </tr>`).join('')}</tbody></table>`;
      })()}
      </div>
    </div>`;
  },

  // ===== INVENTORY =====
  inventory() {
    const canEdit = currentUser.role !== 'vendor';
    const cats = [...new Set(DB.inventory.map(i=>i.cat))];
    return `
    <div class="page-header"><h2>Inventory</h2>
      <div class="actions">
        ${canEdit?`<button class="btn btn-primary" onclick="openAddItemModal()"><i class="ti ti-plus"></i> Add Item</button>`:''}
        <button class="btn" onclick="exportInventoryCSV()"><i class="ti ti-download"></i> Export</button>
      </div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">
      <div class="search-bar" style="flex:1;min-width:200px"><i class="ti ti-search"></i><input id="inv-search" placeholder="Search items, SKU, vendor..." oninput="filterInventory()"/></div>
      <select id="inv-cat" onchange="filterInventory()" style="width:160px">
        <option value="">All categories</option>
        ${cats.map(c=>`<option>${c}</option>`).join('')}
      </select>
      <select id="inv-status" onchange="filterInventory()" style="width:140px">
        <option value="">All status</option>
        <option value="low">Low stock</option>
        <option value="ok">In stock</option>
      </select>
    </div>
    <div class="panel" style="padding:0">
    <div class="table-wrap"><table id="inv-table">
      <thead><tr><th>SKU</th><th>Item</th><th>Category</th><th>Cost</th><th>Sell Price</th><th>Margin</th><th>Stock</th><th>Vendor</th><th>Status</th>${canEdit?'<th>Actions</th>':''}</tr></thead>
      <tbody id="inv-tbody">
      ${DB.inventory.map(item=>`<tr data-sku="${item.id}" data-name="${item.name.toLowerCase()}" data-cat="${item.cat}" data-status="${item.stock<=item.minStock?'low':'ok'}">
        <td style="font-family:monospace;color:var(--text3);font-size:12px">${item.id}</td>
        <td style="font-weight:600">${item.name}</td>
        <td><span class="badge badge-gray">${item.cat}</span></td>
        <td>${fmtMoney(item.cost)}</td>
        <td style="color:var(--purple-light);font-weight:600">${fmtMoney(item.price)}</td>
        <td><span class="badge ${margin(item.price,item.cost)>=35?'badge-green':'badge-amber'}">${fmtPct(margin(item.price,item.cost))}</span></td>
        <td>
          <span style="font-weight:700;color:${stockColor(item)}">${item.stock}</span>
          <div class="progress progress-sm" style="width:70px;margin-top:4px"><div class="progress-bar" style="width:${stockPct(item)}%;background:${stockColor(item)}"></div></div>
          <span style="font-size:10px;color:var(--text3)">min: ${item.minStock}</span>
        </td>
        <td style="font-size:12px;color:var(--text3)">${item.vendor}</td>
        <td>${item.stock<=item.minStock?'<span class="badge badge-red"><i class="ti ti-alert-triangle"></i> Low</span>':'<span class="badge badge-green">OK</span>'}</td>
        ${canEdit?`<td><div class="table-actions">
          <button class="btn btn-sm btn-icon" onclick="openEditItemModal('${item.id}')" title="Edit"><i class="ti ti-edit"></i></button>
          <button class="btn btn-sm btn-icon" onclick="openAdjStockModal('${item.id}')" title="Adjust stock"><i class="ti ti-adjustments"></i></button>
          <button class="btn btn-sm btn-icon" style="color:var(--red)" onclick="confirmDeleteItem('${item.id}')" title="Delete"><i class="ti ti-trash"></i></button>
        </div></td>`:''}
      </tr>`).join('')}
      </tbody>
    </table></div>
    </div>`;
  },

  // ===== POS =====
  pos() {
    return `
    <div class="page-header"><h2>POS / Register</h2><span class="badge badge-green" style="font-size:13px;padding:6px 12px"><i class="ti ti-circle-filled" style="font-size:8px"></i> Live</span></div>
    <div style="display:grid;grid-template-columns:1fr 380px;gap:16px">
      <div>
        <div class="scan-zone" id="scan-zone" onclick="simulateScan()">
          <i class="ti ti-scan"></i>
          <div style="font-size:14px;font-weight:600;margin-bottom:4px">Click to Scan Barcode</div>
          <div style="font-size:12px;color:var(--text3)">Price auto-loads from approved pricing list</div>
        </div>
        <div id="scan-result-panel"></div>

        <div class="panel">
          <div class="panel-header"><div class="panel-title">Quick Add</div><div class="search-bar" style="width:200px"><i class="ti ti-search"></i><input id="quick-search" placeholder="Search..." oninput="filterQuickAdd(this.value)"/></div></div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px" id="quick-grid">
            ${DB.inventory.map(item=>`<button class="btn" style="justify-content:space-between;text-align:left" data-name="${item.name.toLowerCase()}" onclick="addToCart('${item.id}','${item.name.replace(/'/g,"\\'")}',${item.price},${item.cost})">
              <span style="font-size:12px">${item.name.length>20?item.name.slice(0,20)+'…':item.name}</span>
              <span style="color:var(--purple-light);font-weight:700">${fmtMoney(item.price)}</span>
            </button>`).join('')}
          </div>
        </div>
      </div>

      <div>
        <div class="panel" style="position:sticky;top:0">
          <div class="panel-header">
            <div class="panel-title"><i class="ti ti-shopping-cart"></i> Cart</div>
            <span class="badge badge-purple" id="cart-count">0 items</span>
          </div>
          <div id="cart-body" style="min-height:120px;max-height:320px;overflow-y:auto">
            <div class="empty-state" style="padding:24px 0" id="cart-empty"><i class="ti ti-shopping-cart" style="font-size:28px"></i><p style="font-size:13px">Cart is empty</p></div>
          </div>
          <hr class="divider"/>
          <div style="margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--text3);margin-bottom:4px"><span>Subtotal</span><span id="cart-sub">$0.00</span></div>
            <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--text3);margin-bottom:8px"><span>Tax (8.25%)</span><span id="cart-tax">$0.00</span></div>
            <div style="display:flex;justify-content:space-between;font-size:20px;font-weight:700"><span>Total</span><span id="cart-total">$0.00</span></div>
          </div>
          <div style="display:flex;gap:8px;margin-bottom:8px">
            <button class="btn" style="flex:1" onclick="setPayMethod('cash')" id="pay-cash"><i class="ti ti-cash"></i> Cash</button>
            <button class="btn" style="flex:1" onclick="setPayMethod('card')" id="pay-card"><i class="ti ti-credit-card"></i> Card</button>
          </div>
          <div id="cash-calc" style="display:none;margin-bottom:8px">
            <div class="form-group"><label>Cash Tendered</label><input type="number" id="cash-tendered" placeholder="0.00" oninput="calcChange()"/></div>
            <div style="display:flex;justify-content:space-between;font-size:14px;font-weight:600;color:var(--green)"><span>Change</span><span id="change-due">$0.00</span></div>
          </div>
          <button class="btn btn-primary btn-success" style="width:100%;font-size:15px;padding:12px" onclick="checkout()"><i class="ti ti-receipt"></i> Complete Sale</button>
          <button class="btn" style="width:100%;margin-top:6px" onclick="clearCart()"><i class="ti ti-x"></i> Clear Cart</button>
        </div>
      </div>
    </div>`;
  },

  // ===== PRICING =====
  pricing() {
    const canApprove = currentUser.role !== 'vendor';
    return `
    <div class="page-header"><h2>Pricing</h2>
      ${canApprove?`<button class="btn btn-primary" onclick="openPricingModal()"><i class="ti ti-calculator"></i> Price Calculator</button>`:''}
    </div>
    ${!canApprove?'<div class="info-banner amber"><i class="ti ti-lock"></i> Pricing is set by management. Contact your manager to request price changes.</div>':''}
    <div class="info-banner purple"><i class="ti ti-info-circle"></i> All prices approved by management are automatically pushed to the POS scanner. Scan any item to get the approved sell price.</div>
    <div class="panel" style="padding:0"><div class="table-wrap"><table>
      <thead><tr><th>SKU</th><th>Item</th><th>Category</th><th>Cost Price</th><th>Sell Price</th><th>Margin %</th><th>Profit/Unit</th><th>Profit/Case (24)</th><th>Approved By</th>${canApprove?'<th>Edit</th>':''}</tr></thead>
      <tbody>${DB.inventory.map(item=>{
        const m = margin(item.price, item.cost);
        const p = profit(item.price, item.cost);
        return `<tr>
          <td style="font-family:monospace;font-size:12px;color:var(--text3)">${item.id}</td>
          <td style="font-weight:600">${item.name}</td>
          <td><span class="badge badge-gray">${item.cat}</span></td>
          <td>${fmtMoney(item.cost)}</td>
          <td style="color:var(--purple-light);font-weight:700">${fmtMoney(item.price)}</td>
          <td><span class="badge ${m>=40?'badge-green':m>=30?'badge-amber':'badge-red'}">${fmtPct(m)}</span></td>
          <td class="text-green">${fmtMoney(p)}</td>
          <td class="text-green">${fmtMoney(p*24)}</td>
          <td><span class="badge badge-purple">Manager</span></td>
          ${canApprove?`<td><button class="btn btn-sm" onclick="openEditPriceModal('${item.id}')"><i class="ti ti-edit"></i></button></td>`:''}
        </tr>`;
      }).join('')}</tbody>
    </table></div></div>`;
  },

  // ===== INVOICES =====
  invoices() {
    const paid    = DB.invoices.filter(i=>i.status==='paid');
    const pending = DB.invoices.filter(i=>i.status==='pending');
    const overdue = DB.invoices.filter(i=>i.status==='overdue');
    return `
    <div class="page-header"><h2>Invoice Tracking</h2>
      <div class="actions">
        <button class="btn btn-primary" onclick="openNewInvoiceModal()"><i class="ti ti-plus"></i> New Invoice</button>
        <button class="btn" onclick="exportInvoicesCSV()"><i class="ti ti-download"></i> Export</button>
      </div>
    </div>
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-label">Total Invoices</div><div class="stat-value">${DB.invoices.length}</div></div>
      <div class="stat-card green"><div class="stat-label">Paid</div><div class="stat-value">${paid.length}</div><div class="stat-sub">${fmtMoney(paid.reduce((s,i)=>s+i.total,0))}</div></div>
      <div class="stat-card amber"><div class="stat-label">Pending</div><div class="stat-value">${pending.length}</div><div class="stat-sub">${fmtMoney(pending.reduce((s,i)=>s+i.total,0))}</div></div>
      <div class="stat-card red"><div class="stat-label">Overdue</div><div class="stat-value">${overdue.length}</div><div class="stat-sub">${fmtMoney(overdue.reduce((s,i)=>s+i.total,0))}</div></div>
    </div>
    <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">
      <select id="inv-filter-status" onchange="filterInvoices()" style="width:160px">
        <option value="">All status</option>
        <option value="paid">Paid</option>
        <option value="pending">Pending</option>
        <option value="overdue">Overdue</option>
      </select>
      <div class="search-bar" style="flex:1;min-width:160px"><i class="ti ti-search"></i><input id="inv-filter-search" placeholder="Search vendor or invoice #..." oninput="filterInvoices()"/></div>
    </div>
    <div class="panel" style="padding:0"><div class="table-wrap"><table id="invoices-table">
      <thead><tr><th>Invoice #</th><th>Vendor</th><th>Date</th><th>Due Date</th><th>Amount</th><th>Status</th><th>Notes</th><th>Actions</th></tr></thead>
      <tbody id="invoices-tbody">
      ${DB.invoices.map(inv=>`<tr data-status="${inv.status}" data-search="${inv.id.toLowerCase()} ${inv.vendor.toLowerCase()}">
        <td style="font-family:monospace;color:var(--purple-light)">${inv.id}</td>
        <td style="font-weight:600">${inv.vendor}</td>
        <td style="color:var(--text3)">${inv.date}</td>
        <td style="color:${inv.status==='overdue'?'var(--red)':'var(--text3)'}">${inv.due}</td>
        <td style="font-weight:700">${fmtMoney(inv.total)}</td>
        <td>${badgeStatus(inv.status)}</td>
        <td style="font-size:12px;color:var(--text3)">${inv.notes||'—'}</td>
        <td><div class="table-actions">
          ${inv.status!=='paid'?`<button class="btn btn-sm btn-success" onclick="markInvoicePaid('${inv.id}')"><i class="ti ti-check"></i> Mark Paid</button>`:''}
          <button class="btn btn-sm btn-icon" onclick="viewInvoiceDetail('${inv.id}')"><i class="ti ti-eye"></i></button>
        </div></td>
      </tr>`).join('')}
      </tbody>
    </table></div></div>`;
  },

  // ===== FUEL =====
  fuel() {
    return `
    <div class="page-header"><h2>Fuel Tracking</h2>
      <button class="btn btn-primary" onclick="openFuelDeliveryModal()"><i class="ti ti-plus"></i> Log Delivery</button>
    </div>
    <div class="stats-grid">
      ${Object.entries(DB.fuel).map(([key,f])=>{
        const pct = Math.round(f.gallons/f.capacity*100);
        const type = pct<25?'red':pct<50?'amber':'green';
        return `<div class="stat-card ${type}"><div class="stat-label">${f.label}</div><div class="stat-value">${fmtMoney(f.price)}<span style="font-size:14px;font-weight:400">/gal</span></div>
        <div class="stat-sub">${f.gallons.toLocaleString()} gal remaining · ${pct}% full</div></div>`;
      }).join('')}
    </div>
    ${Object.entries(DB.fuel).map(([key,f])=>{
      const pct = Math.round(f.gallons/f.capacity*100);
      const color = pct<25?'var(--red)':pct<50?'var(--amber)':'var(--green)';
      const revenue = f.gallons * f.price;
      return `<div class="panel">
        <div class="panel-header">
          <div><div class="panel-title">${f.label} — Tank ${pct}% Full</div>
          <div class="panel-sub">${f.gallons.toLocaleString()} / ${f.capacity.toLocaleString()} gallons · Est. inventory value: ${fmtMoney(revenue)}</div></div>
          <div class="table-actions">
            <button class="btn btn-sm" onclick="openUpdateFuelPrice('${key}')"><i class="ti ti-tag"></i> Update Price</button>
            <button class="btn btn-sm btn-primary" onclick="openFuelDeliveryModal('${key}')"><i class="ti ti-plus"></i> Log Fill</button>
          </div>
        </div>
        <div class="progress progress-lg" style="margin-bottom:8px"><div class="progress-bar" style="width:${pct}%;background:${color}"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3);margin-bottom:10px">
          <span>Empty</span><span>${(f.capacity/4).toLocaleString()}</span><span>${(f.capacity/2).toLocaleString()}</span><span>${(f.capacity*3/4).toLocaleString()}</span><span>${f.capacity.toLocaleString()} gal</span>
        </div>
        ${pct<25?`<div class="alert-item critical"><i class="ti ti-alert-triangle"></i><div><b>Critical — schedule refill immediately</b><div style="font-size:12px">Below 25% threshold. Estimated to run out soon.</div></div></div>`:''}
        ${f.deliveries&&f.deliveries.length?`<div class="panel-sub mt-8">Last delivery: ${f.deliveries[f.deliveries.length-1].date} — ${f.deliveries[f.deliveries.length-1].gallons.toLocaleString()} gal at ${fmtMoney(f.deliveries[f.deliveries.length-1].cost/f.deliveries[f.deliveries.length-1].gallons)}/gal</div>`:''}
      </div>`;
    }).join('')}`;
  },

  // ===== VENDOR DELIVERIES =====
  'vendor-deliveries'() {
    const canAdd = currentUser.role !== 'vendor' || true; // vendors can log deliveries
    return `
    <div class="page-header"><h2>${currentUser.role==='vendor'?'My Deliveries & Storage View':'Vendor Management'}</h2>
      <button class="btn btn-primary" onclick="openLogDeliveryModal()"><i class="ti ti-truck"></i> Log Delivery</button>
    </div>
    <div class="info-banner purple"><i class="ti ti-eye"></i> <b>Live storage view</b> — See exactly what's in storage without physically checking. Tracks what was brought, sold, and remaining.</div>

    <div class="panel">
      <div class="panel-header"><div class="panel-title">Delivery Tracker — What Came In / What Sold / What's Left</div></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Vendor</th><th>Item</th><th>Brought In</th><th>Sold</th><th>In Storage</th><th>Sell-Through</th><th>Reorder?</th><th>Date</th></tr></thead>
        <tbody>${DB.deliveries.map(d=>{
          const inv = DB.inventory.find(i=>i.id===d.skuId);
          const inStorage = d.brought - d.sold;
          const sellThru = Math.round(d.sold/d.brought*100);
          const needsReorder = inv && inv.stock <= inv.minStock;
          return `<tr>
            <td style="font-size:12px;color:var(--text3)">${d.vendor}</td>
            <td style="font-weight:600">${d.item}</td>
            <td>${d.brought}</td>
            <td style="color:var(--green);font-weight:600">${d.sold} <span style="font-size:11px;color:var(--text3)">sold</span></td>
            <td><span style="font-weight:700;color:${inStorage<5?'var(--red)':inStorage<10?'var(--amber)':'var(--text)'}">${inStorage}</span> <span style="font-size:11px;color:var(--text3)">left</span>
              <div class="progress progress-sm" style="width:60px;margin-top:3px"><div class="progress-bar" style="width:${Math.round(inStorage/d.brought*100)}%;background:${inStorage<5?'var(--red)':'var(--green)'}"></div></div>
            </td>
            <td><span class="badge ${sellThru>=70?'badge-green':sellThru>=40?'badge-amber':'badge-gray'}">${sellThru}%</span></td>
            <td>${needsReorder
              ?`<span class="badge badge-red"><i class="ti ti-arrow-up"></i> Order more</span>`
              :`<span class="badge badge-green">Well stocked</span>`}
            </td>
            <td style="font-size:12px;color:var(--text3)">${d.date}</td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>
    </div>

    <div class="panel-grid panel-grid-2">
      <div class="panel">
        <div class="panel-header"><div class="panel-title" style="color:var(--red-light)"><i class="ti ti-arrow-bar-up"></i> Order These</div></div>
        ${DB.deliveries.filter(d=>{ const inv=DB.inventory.find(i=>i.id===d.skuId); return inv&&inv.stock<=inv.minStock; }).map(d=>`
          <div class="vendor-card">
            <div class="vendor-card-header"><span style="font-weight:600">${d.item}</span><button class="btn btn-sm btn-danger" onclick="toast('Order placed with ${d.vendor}!')"><i class="ti ti-truck"></i> Place Order</button></div>
            <div style="font-size:12px;color:var(--text3)">${d.sold} of ${d.brought} sold — running low. Vendor: ${d.vendor}</div>
          </div>`).join('') || '<div style="color:var(--text3);font-size:13px">No urgent reorders needed.</div>'}
      </div>
      <div class="panel">
        <div class="panel-header"><div class="panel-title" style="color:var(--green-light)"><i class="ti ti-circle-check"></i> Skip These (Already Stocked)</div></div>
        ${DB.deliveries.filter(d=>{ const inv=DB.inventory.find(i=>i.id===d.skuId); return !inv||inv.stock>inv.minStock; }).map(d=>`
          <div class="vendor-card">
            <div class="vendor-card-header"><span style="font-weight:600">${d.item}</span><span class="badge badge-green">Stocked</span></div>
            <div style="font-size:12px;color:var(--text3)">${d.brought-d.sold} units remaining in storage. Don't bring more yet.</div>
          </div>`).join('') || '<div style="color:var(--text3);font-size:13px">All items need reorder.</div>'}
      </div>
    </div>`;
  },

  // ===== ALERTS =====
  alerts() {
    const low = DB.lowStockItems;
    const overdue = DB.invoices.filter(i=>i.status==='overdue');
    const fuelLow = Object.entries(DB.fuel).filter(([,f])=>f.gallons/f.capacity<0.3);
    return `
    <div class="page-header"><h2>Alerts</h2></div>

    ${low.length>0?`<div class="panel" style="border-color:#3d1a1a">
      <div class="panel-header"><div class="panel-title" style="color:var(--red-light)"><i class="ti ti-alert-triangle"></i> Low Stock — Order Immediately (${low.length} items)</div></div>
      ${low.map(item=>`<div class="alert-item critical">
        <i class="ti ti-package"></i>
        <div style="flex:1"><div style="font-weight:600">${item.name}</div>
        <div style="font-size:12px;margin-top:2px">Only <b style="color:var(--red-light)">${item.stock} units</b> left — minimum is ${item.minStock}. Vendor: ${item.vendor}</div></div>
        <button class="btn btn-sm btn-danger" onclick="openReorderModal('${item.id}')"><i class="ti ti-truck"></i> Reorder</button>
      </div>`).join('')}
    </div>`:'<div class="alert-item info" style="margin-bottom:16px"><i class="ti ti-check"></i><span>All inventory items are sufficiently stocked.</span></div>'}

    ${overdue.length>0?`<div class="panel" style="border-color:#3d2a00">
      <div class="panel-header"><div class="panel-title" style="color:var(--amber-light)"><i class="ti ti-file-invoice"></i> Overdue Invoices (${overdue.length})</div></div>
      ${overdue.map(inv=>`<div class="alert-item warning">
        <i class="ti ti-clock"></i>
        <div style="flex:1"><div style="font-weight:600">${inv.id} — ${inv.vendor}</div>
        <div style="font-size:12px;margin-top:2px">${fmtMoney(inv.total)} overdue since ${inv.due}. ${inv.notes}</div></div>
        <button class="btn btn-sm" onclick="markInvoicePaid('${inv.id}');showPage('alerts')"><i class="ti ti-check"></i> Mark Paid</button>
      </div>`).join('')}
    </div>`:'' }

    ${fuelLow.length>0?`<div class="panel" style="border-color:#0a2040">
      <div class="panel-header"><div class="panel-title" style="color:var(--blue-light)"><i class="ti ti-gas-station"></i> Fuel Levels Low</div></div>
      ${fuelLow.map(([key,f])=>`<div class="alert-item info">
        <i class="ti ti-droplet"></i>
        <div style="flex:1"><div style="font-weight:600">${f.label}</div>
        <div style="font-size:12px;margin-top:2px">${f.gallons.toLocaleString()} gal remaining (${Math.round(f.gallons/f.capacity*100)}% full) — schedule refill</div></div>
        <button class="btn btn-sm" onclick="openFuelDeliveryModal('${key}')"><i class="ti ti-plus"></i> Log Fill</button>
      </div>`).join('')}
    </div>`:'' }`;
  },

  // ===== RECOMMENDATIONS =====
  recommendations() {
    const reorderNeeded = DB.deliveries.filter(d=>{ const inv=DB.inventory.find(i=>i.id===d.skuId); return inv&&inv.stock<=inv.minStock; });
    return `
    <div class="page-header"><h2>Recommendations</h2></div>
    <div class="info-banner purple"><i class="ti ti-sparkles"></i> Suggestions based on sales velocity, margin analysis, and market trends.</div>

    <div class="panel">
      <div class="panel-header"><div class="panel-title"><i class="ti ti-shopping-bag" style="color:var(--amber)"></i> Reorder Now — Running Low</div></div>
      ${reorderNeeded.length?reorderNeeded.map(d=>`<div class="rec-card">
        <div class="rec-icon" style="background:var(--red-bg);color:var(--red)"><i class="ti ti-arrow-bar-up"></i></div>
        <div style="flex:1"><div style="font-weight:600">${d.item}</div><div style="font-size:12px;color:var(--text3)">${d.sold} of ${d.brought} sold — in storage: ${d.brought-d.sold}. Vendor: ${d.vendor}</div></div>
        <div class="rec-actions"><button class="btn btn-sm btn-danger" onclick="toast('Reorder sent to ${d.vendor}!')"><i class="ti ti-truck"></i> Order</button></div>
      </div>`).join(''):'<div style="color:var(--text3);font-size:13px">All stocked items are at healthy levels.</div>'}
    </div>

    <div class="panel">
      <div class="panel-header"><div class="panel-title"><i class="ti ti-star" style="color:var(--amber)"></i> New Items to Consider Adding</div></div>
      ${DB.recommendations.map(rec=>`<div class="rec-card">
        <div class="rec-icon" style="background:var(--purple-bg);color:var(--purple-light)"><i class="ti ti-sparkles"></i></div>
        <div style="flex:1">
          <div style="font-weight:600">${rec.name} <span class="badge badge-gray">${rec.cat}</span></div>
          <div style="font-size:12px;color:var(--text3);margin-top:3px">${rec.reason}</div>
          <div style="font-size:12px;color:var(--green);margin-top:3px">Est. margin: ~${rec.estMargin}%</div>
        </div>
        <div class="rec-actions">
          <span class="badge ${rec.priority==='high'?'badge-red':rec.priority==='medium'?'badge-amber':'badge-gray'}">${rec.priority}</span>
          <button class="btn btn-sm btn-primary" onclick="toast('${rec.name} added to request list!')"><i class="ti ti-plus"></i> Request</button>
        </div>
      </div>`).join('')}
    </div>`;
  },
};

// ===== INVENTORY FILTER =====
function filterInventory() {
  const q   = (document.getElementById('inv-search')?.value||'').toLowerCase();
  const cat = document.getElementById('inv-cat')?.value||'';
  const sts = document.getElementById('inv-status')?.value||'';
  document.querySelectorAll('#inv-tbody tr').forEach(row=>{
    const nm = row.dataset.name||'';
    const rc = row.dataset.cat||'';
    const rs = row.dataset.status||'';
    const show = (!q||nm.includes(q)||row.textContent.toLowerCase().includes(q))&&(!cat||rc===cat)&&(!sts||rs===sts);
    row.style.display = show?'':'none';
  });
}

function filterInvoices() {
  const q   = (document.getElementById('inv-filter-search')?.value||'').toLowerCase();
  const sts = document.getElementById('inv-filter-status')?.value||'';
  document.querySelectorAll('#invoices-tbody tr').forEach(row=>{
    const rs = row.dataset.status||'';
    const sr = row.dataset.search||'';
    row.style.display = ((!sts||rs===sts)&&(!q||sr.includes(q)))?'':'none';
  });
}

function filterQuickAdd(q) {
  document.querySelectorAll('#quick-grid button').forEach(b=>{
    b.style.display = b.dataset.name.includes(q.toLowerCase())?'':'none';
  });
}

// ===== POS LOGIC =====
let payMethod = 'cash';
let cartItems = [];

function initPOS() {
  cartItems = [];
  payMethod = 'cash';
  renderCart();
}

function setPayMethod(m) {
  payMethod = m;
  document.getElementById('pay-cash')?.classList.toggle('btn-primary', m==='cash');
  document.getElementById('pay-card')?.classList.toggle('btn-primary', m==='card');
  const cc = document.getElementById('cash-calc');
  if(cc) cc.style.display = m==='cash'?'block':'none';
}

function addToCart(sku, name, price, cost) {
  const existing = cartItems.find(i=>i.sku===sku);
  if (existing) { existing.qty++; }
  else { cartItems.push({sku,name,price,cost,qty:1}); }
  renderCart();
  toast(`${name} added`, 'info');
}

function removeFromCart(sku) {
  cartItems = cartItems.filter(i=>i.sku!==sku);
  renderCart();
}

function changeQty(sku, delta) {
  const item = cartItems.find(i=>i.sku===sku);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cartItems = cartItems.filter(i=>i.sku!==sku);
  renderCart();
}

function renderCart() {
  const body  = document.getElementById('cart-body');
  const count = document.getElementById('cart-count');
  const sub   = document.getElementById('cart-sub');
  const tax   = document.getElementById('cart-tax');
  const total = document.getElementById('cart-total');
  const empty = document.getElementById('cart-empty');
  if (!body) return;
  const subtotal = cartItems.reduce((s,i)=>s+i.price*i.qty,0);
  const taxAmt   = subtotal * 0.0825;
  const totalAmt = subtotal + taxAmt;
  if(count) count.textContent = cartItems.reduce((s,i)=>s+i.qty,0)+' items';
  if(sub)   sub.textContent   = fmtMoney(subtotal);
  if(tax)   tax.textContent   = fmtMoney(taxAmt);
  if(total) total.textContent = fmtMoney(totalAmt);
  if(empty) empty.style.display = cartItems.length?'none':'block';
  const rows = cartItems.map(item=>`
    <div class="cart-item">
      <div style="flex:1"><div style="font-size:13px;font-weight:500">${item.name}</div>
      <div style="font-size:12px;color:var(--text3)">${fmtMoney(item.price)} each</div></div>
      <div style="display:flex;align-items:center;gap:4px">
        <button class="btn btn-sm btn-icon" onclick="changeQty('${item.sku}',-1)"><i class="ti ti-minus"></i></button>
        <span style="min-width:20px;text-align:center;font-weight:700">${item.qty}</span>
        <button class="btn btn-sm btn-icon" onclick="changeQty('${item.sku}',1)"><i class="ti ti-plus"></i></button>
        <span style="min-width:48px;text-align:right;font-weight:600">${fmtMoney(item.price*item.qty)}</span>
        <button class="btn btn-sm btn-icon" style="color:var(--red)" onclick="removeFromCart('${item.sku}')"><i class="ti ti-x"></i></button>
      </div>
    </div>`).join('');
  if(body) body.innerHTML = (empty?.outerHTML||'') + rows;
  if(empty) {const e2=body.querySelector('#cart-empty');if(e2)e2.style.display=cartItems.length?'none':'block';}
}

function calcChange() {
  const subtotal = cartItems.reduce((s,i)=>s+i.price*i.qty,0);
  const total = subtotal * 1.0825;
  const tendered = parseFloat(document.getElementById('cash-tendered')?.value)||0;
  const changeEl = document.getElementById('change-due');
  if(changeEl) changeEl.textContent = fmtMoney(Math.max(0,tendered-total));
}

function clearCart() { cartItems=[]; renderCart(); }

function checkout() {
  if(!cartItems.length){ toast('Cart is empty','error'); return; }
  const subtotal = cartItems.reduce((s,i)=>s+i.price*i.qty,0);
  const txn = {
    id:`TX${String(DB.sales.length+1).padStart('003','0')}`,
    time: new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}),
    date: '2026-06-10',
    items: cartItems.map(i=>({sku:i.sku,name:i.name,qty:i.qty,price:i.price,cost:i.cost})),
    cashier: currentUser.name,
    method: payMethod,
  };
  DB.addSale(txn);
  saveDB();
  updateAlertBadge();
  toast(`Sale complete! Total: ${fmtMoney(subtotal*1.0825)}`);
  cartItems = [];
  renderCart();
}

let scanIdx = 0;
function simulateScan() {
  const zone = document.getElementById('scan-zone');
  if(zone) zone.classList.add('scanning');
  setTimeout(()=>{
    if(zone) zone.classList.remove('scanning');
    const item = DB.inventory[scanIdx % DB.inventory.length];
    scanIdx++;
    const panel = document.getElementById('scan-result-panel');
    if(!panel) return;
    panel.innerHTML = `<div class="panel" style="border-color:var(--green)">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
        <div><div style="font-weight:700;font-size:15px">${item.name}</div>
        <div style="font-size:12px;color:var(--text3)">SKU: ${item.id} | Barcode: ${item.barcode} | Stock: ${item.stock}</div></div>
        <div style="text-align:right"><div style="font-size:28px;font-weight:700;color:var(--purple-light)">${fmtMoney(item.price)}</div>
        <div style="font-size:12px;color:var(--green)">Auto-price · ${fmtPct(margin(item.price,item.cost))} margin approved</div></div>
      </div>
      <button class="btn btn-primary" style="width:100%" onclick="addToCart('${item.id}','${item.name.replace(/'/g,"\\'")}',${item.price},${item.cost})"><i class="ti ti-shopping-cart-plus"></i> Add to Cart</button>
    </div>`;
  }, 600);
}

// ===== EXPORT HELPERS =====
function exportCSV() {
  const rows = [['Time','Item','Qty','Price','Profit','Cashier','Method']];
  DB.sales.forEach(tx=>tx.items.forEach(it=>rows.push([tx.time,it.name,it.qty,it.price.toFixed(2),(it.price-it.cost).toFixed(2),tx.cashier,tx.method])));
  downloadCSV(rows,'sales-report.csv');
}

function exportInventoryCSV() {
  const rows = [['SKU','Name','Category','Cost','Price','Margin%','Stock','Min Stock','Vendor']];
  DB.inventory.forEach(i=>rows.push([i.id,i.name,i.cat,i.cost.toFixed(2),i.price.toFixed(2),margin(i.price,i.cost).toFixed(1),i.stock,i.minStock,i.vendor]));
  downloadCSV(rows,'inventory.csv');
}

function exportInvoicesCSV() {
  const rows = [['Invoice#','Vendor','Date','Due','Total','Status']];
  DB.invoices.forEach(i=>rows.push([i.id,i.vendor,i.date,i.due,i.total.toFixed(2),i.status]));
  downloadCSV(rows,'invoices.csv');
}

function downloadCSV(rows, filename) {
  const csv = rows.map(r=>r.map(c=>`"${c}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv,' + encodeURIComponent(csv);
  a.download = filename;
  a.click();
  toast(`${filename} downloaded!`);
}

function printReport() { window.print(); }

// Mark invoice paid from alerts/invoices
function markInvoicePaid(id) {
  DB.markInvoicePaid(id);
  saveDB();
  toast(`${id} marked as paid!`);
  showPage(currentPage);
}
