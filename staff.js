/* ===== Staff dashboard (frontend demo) =====
   Sample orders only. Changes live in this tab and reset on refresh.
   LATER STAGE: load orders from the server and send each update back. */

const STATUSES = ["New", "Preparing", "Ready", "Served"];
const $ = id => document.getElementById(id);
const money = n => "₹" + n.toLocaleString("en-IN");
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tableLabel = t => t === "Takeaway" ? "Takeaway" : "Table " + t;

/* ---------- Sample data ---------- */
const T0 = Date.now();
const mk = (id, name, table, items, minsAgo, status, paid = false, billRequested = false) =>
  ({id, name, table, items, time: T0 - minsAgo * 60000, status, paid, billRequested});

let orders = [
  mk("VB-214", "Aarav",  "04", [["Velvet Cappuccino",180,2], ["Paneer Tikka Sandwich",210,1]], 3, 0),
  mk("VB-215", "Meera",  "11", [["Margherita",290,1], ["Lemon Iced Tea",130,2]], 9, 1),
  mk("VB-216", "Rohan",  "Takeaway", [["Smoky Chicken Burger",280,1], ["Masala French Fries",150,1], ["Cold Coffee Float",190,1]], 14, 1),
  mk("VB-217", "Sneha",  "02", [["Masala Chai",90,2], ["Vada Pav Sliders",130,1]], 22, 2),
  mk("VB-221", "Nisha",  "01", [["Gulab Jamun Cheesecake",240,1], ["Darjeeling First Flush",140,1]], 28, 2),
  mk("VB-218", "Karan",  "07", [["Pepperoni Feast",390,1], ["Fresh Lime Soda",100,2]], 41, 3, false, true),
  mk("VB-219", "Ishita", "15", [["Filter Kaapi",120,2], ["Warm Brownie & Ice Cream",220,1], ["Cinnamon Churros",170,1]], 55, 3, false, true),
  mk("VB-220", "Dev",    "09", [["Classic Veg Burger",200,1], ["Caramel Latte",210,1]], 70, 3, true)
];
let filter = "All";

/* ---------- Helpers ---------- */
const total = o => o.items.reduce((s, [, p, q]) => s + p * q, 0);
const clock = t => new Date(t).toLocaleTimeString("en-IN", {hour: "numeric", minute: "2-digit"});
function ago(t){
  const m = Math.max(0, Math.round((Date.now() - t) / 60000));
  return m < 1 ? "just now" : m < 60 ? m + " min ago" : Math.floor(m / 60) + " hr " + (m % 60) + " min ago";
}
function toast(msg){
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1800);
}
const find = id => orders.find(o => o.id === id);

/* ---------- Render ---------- */
function renderStats(){
  const n = s => orders.filter(o => o.status === s).length;
  const unpaid = orders.filter(o => !o.paid).reduce((s, o) => s + total(o), 0);
  const bills = orders.filter(o => o.billRequested && !o.paid).length;
  $("stats").innerHTML = [
    [n(0), "New"], [n(1), "Preparing"], [n(2), "Ready"], [bills, "Bills requested"], [money(unpaid), "Unpaid total"]
  ].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
}
function renderTabs(){
  const count = f => f === "All" ? orders.length : orders.filter(o => STATUSES[o.status] === f).length;
  $("tabs").innerHTML = ["All", ...STATUSES].map(f =>
    `<button class="tab ${f === filter ? "active" : ""}" data-filter="${f}">${f} (${count(f)})</button>`).join("");
}
function orderCard(o){
  return `<article class="order" data-s="${o.status}">
    <div class="o-head"><span class="o-id">${esc(o.id)}</span>
      <span class="o-time">${clock(o.time)}<br><i>${ago(o.time)}</i></span></div>
    <div class="o-who"><b>${esc(o.name)}</b><span class="o-table">${esc(tableLabel(o.table))}</span></div>
    <ul class="o-items">${o.items.map(([n, , q]) => `<li><b>${q}×</b><span>${esc(n)}</span></li>`).join("")}</ul>
    <div class="o-total"><span>Total bill</span><span>${money(total(o))}</span></div>
    <div class="seg" role="group" aria-label="Order status">
      ${STATUSES.map((s, i) => `<button data-set="${o.id}:${i}" aria-pressed="${o.status === i}">${s}</button>`).join("")}
    </div>
    <div class="pay-row">
      <span class="pay ${o.paid ? "paid" : "unpaid"}">${o.paid ? "✓ Paid" : "Unpaid"}</span>
      ${o.paid ? `<button class="link" data-unpay="${o.id}">Undo payment</button>`
               : `<button class="btn" data-pay="${o.id}">Mark as paid</button>`}
    </div>
    ${!o.paid && !o.billRequested ? `<button class="link" data-bill="${o.id}">Demo: customer asks for the bill</button>` : ""}
  </article>`;
}
function renderOrders(){
  /* Waiting orders first (oldest on top), served orders at the end */
  const list = orders.filter(o => filter === "All" || STATUSES[o.status] === filter)
    .sort((a, b) => (a.status === 3) - (b.status === 3) || a.time - b.time);
  $("orders").innerHTML = list.length ? list.map(orderCard).join("")
    : `<p class="empty-note">No ${filter.toLowerCase()} orders right now.</p>`;
}
function renderBills(){
  const list = orders.filter(o => o.billRequested && !o.paid);
  $("bills").innerHTML = list.length ? list.map(o => `
    <div class="bill">
      <div class="row"><b>${esc(tableLabel(o.table))}</b><b>${money(total(o))}</b></div>
      <div>${esc(o.name)} · ${esc(o.id)}</div>
      <div><span class="bill-flag">Bill requested</span></div>
      <button class="btn" data-pay="${o.id}">Mark as paid</button>
    </div>`).join("") : `<p class="empty-note">No bills requested.<br>Tables will appear here when they ask to pay.</p>`;
}
function render(){ renderStats(); renderTabs(); renderOrders(); renderBills(); }

/* ---------- Actions ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-filter],[data-set],[data-pay],[data-unpay],[data-bill]");
  if (!b) return;
  if (b.dataset.filter){ filter = b.dataset.filter; }
  else if (b.dataset.set){
    const [id, s] = b.dataset.set.split(":"), o = find(id);
    o.status = +s; toast(`${id} is now ${STATUSES[o.status]}`);
  } else if (b.dataset.pay){
    const o = find(b.dataset.pay); o.paid = true; o.billRequested = false; toast(`${o.id} marked as paid`);
  } else if (b.dataset.unpay){
    const o = find(b.dataset.unpay); o.paid = false; toast(`${o.id} marked as unpaid`);
  } else if (b.dataset.bill){
    const o = find(b.dataset.bill); o.billRequested = true; toast(`${tableLabel(o.table)} asked for the bill`);
  }
  render();
});

/* Keep the clock and "x min ago" fresh */
function tick(){ $("clock").textContent = clock(Date.now()); }
setInterval(() => { tick(); renderOrders(); }, 30000);
tick(); render();
