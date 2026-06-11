# StoreOS — Store Management System

A complete offline-capable store management system for convenience stores, gas stations, and small retail.

---

## How to Deploy

### Option 1 — Open directly (simplest)
Unzip the folder and double-click `index.html` to open in your browser.
Works offline with no server needed.

### Option 2 — Serve from a web server (recommended for team use)
Upload the entire `storeos/` folder to any web host (Apache, Nginx, Netlify, Vercel, etc.)
and open the URL. No backend or database required — all data saves to the browser's local storage.

### Option 3 — Local network sharing
Run a simple server on any computer:
```
cd storeos
npx serve .        # Node.js
# OR
python -m http.server 8080   # Python
```
Then anyone on the same WiFi can open `http://YOUR-IP:8080`

---

## Login Accounts (change passwords in Settings after first login)

| Username | Password | Role       |
|----------|----------|------------|
| owner    | 1234     | Owner      |
| manager  | 1234     | Manager    |
| vendor   | 1234     | Vendor     |

---

## Features by Role

### Owner (full access)
- Dashboard with live sales, profit, low stock, fuel levels
- Daily reports — live transactions, top sellers, closing report, by cashier
- Full inventory management — add, edit, delete, adjust stock
- POS / Register with barcode scan simulation, cart, cash/card payment, change calculator
- Pricing — margin calculator, auto-push approved prices to POS
- Invoice tracking — add, view, mark paid, export CSV
- Fuel tracking — log deliveries, update pump prices, level monitoring
- Vendor delivery tracker — what came in, sold, in storage
- Smart order suggestions — what to order, what to skip
- Low stock & overdue alerts with one-click reorder
- New item recommendations with estimated margins
- Settings — store name, address, password change

### Manager (no delete, no owner-only reports)
- All of the above except delete inventory and recommendations

### Vendor (read + log deliveries)
- View inventory levels (storage view without visiting warehouse)
- Log their own deliveries
- See low stock alerts for their items
- Order suggestions — what's selling vs what's sitting

---

## Data Storage
All data is stored in your browser's localStorage (no internet required, no account needed).
Data persists between sessions on the same browser.

To back up: open browser DevTools → Application → Local Storage → copy `storeos_db`
To restore: paste back into the same key.

---

## Files
```
storeos/
├── index.html        Main app entry point
├── css/
│   └── style.css     All styles (dark theme, responsive)
└── js/
    ├── data.js       Data store + localStorage persistence
    ├── app.js        Auth, routing, navigation, utilities
    ├── pages.js      All page renderers + POS logic
    └── modals.js     All modal dialogs (add/edit/delete items, invoices, fuel, etc.)
```
