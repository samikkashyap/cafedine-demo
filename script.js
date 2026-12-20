/* ===== THE VELVET BEAN – ordering app (frontend only) =====
   Nothing here talks to a real cafe. Orders live in this browser tab.
   Search for "LATER STAGE" to see where the backend will plug in. */

/* ---------- 1. MENU DATA ----------
   To use real food photos, add  img: "photos/latte.jpg"  to an item.
   Without img, a retro illustration (emoji on a coloured tile) is shown. */
const CATEGORIES = ["All","Coffee","Tea","Cold Drinks","Snacks","Burgers","Pizza","Desserts"];
const MENU = [
  {id:1, cat:"Coffee", name:"Velvet Cappuccino", price:180, veg:true, icon:"☕", color:"#C66B3D", desc:"Double espresso, silky steamed milk and a thick cap of foam.", long:"Our signature pour: a double shot of slow-roasted Coorg beans, steamed milk and a cocoa-dusted foam cap. Served in a thick-walled cup, the way it used to be."},
  {id:2, cat:"Coffee", name:"Filter Kaapi", price:120, veg:true, icon:"🫖", color:"#702C35", desc:"South Indian decoction with frothy milk, served in a steel tumbler.", long:"Strong chicory-blend decoction, hot frothy milk and a good pull between tumbler and dabarah. Sweet, bold and proper."},
  {id:3, cat:"Coffee", name:"Caramel Latte", price:210, veg:true, icon:"🥛", color:"#D5A64A", desc:"Smooth latte with house-made salted caramel.", long:"Espresso, steamed milk and a ribbon of salted caramel cooked in our kitchen each morning."},
  {id:4, cat:"Tea", name:"Masala Chai", price:90, veg:true, icon:"🍵", color:"#702C35", desc:"Ginger, cardamom and tea leaves simmered with milk.", long:"Crushed ginger, green cardamom and strong Assam leaves simmered slowly with full-cream milk."},
  {id:5, cat:"Tea", name:"Darjeeling First Flush", price:140, veg:true, icon:"🫖", color:"#D5A64A", desc:"Light, floral Darjeeling brewed by the pot.", long:"A delicate pot of Darjeeling with muscatel notes. Serves two cups. Ask for honey on the side."},
  {id:6, cat:"Tea", name:"Lemon Iced Tea", price:130, veg:true, icon:"🍋", color:"#C66B3D", desc:"Black tea, fresh lemon and mint over ice.", long:"Cold-brewed black tea with muddled lemon, fresh mint and a hint of jaggery syrup."},
  {id:7, cat:"Cold Drinks", name:"Cold Coffee Float", price:190, veg:true, icon:"🥤", color:"#38251E", desc:"Iced coffee topped with a scoop of vanilla ice cream.", long:"Chilled coffee blended thick, finished with a scoop of vanilla ice cream and chocolate shavings."},
  {id:8, cat:"Cold Drinks", name:"Rose Milk Soda", price:110, veg:true, icon:"🌹", color:"#702C35", desc:"Rose syrup, chilled milk and a splash of soda.", long:"A nostalgic fizzy-sweet cooler of rose syrup, cold milk and soda, topped with basil seeds."},
  {id:9, cat:"Cold Drinks", name:"Fresh Lime Soda", price:100, veg:true, icon:"🍹", color:"#D5A64A", desc:"Sweet, salted or mixed. Made fizzy to order.", long:"Fresh-pressed lime, soda and your choice of sweet, salted or half-and-half. Mention it in the notes."},
  {id:10, cat:"Snacks", name:"Masala French Fries", price:150, veg:true, icon:"🍟", color:"#D5A64A", desc:"Crisp fries tossed in chaat masala, with tangy dip.", long:"Hand-cut potatoes fried twice and tossed in house chaat masala. Served with tamarind-mint dip."},
  {id:11, cat:"Snacks", name:"Paneer Tikka Sandwich", price:210, veg:true, icon:"🥪", color:"#C66B3D", desc:"Grilled paneer, onion and mint chutney on toasted bread.", long:"Tandoor-style paneer, caramelised onions and green chutney pressed in buttered sourdough."},
  {id:12, cat:"Snacks", name:"Chicken Club Sandwich", price:260, veg:false, icon:"🥙", color:"#702C35", desc:"Triple-decker with grilled chicken, egg and lettuce.", long:"Three slices of toast stacked with grilled chicken, fried egg, tomato, lettuce and mayo."},
  {id:13, cat:"Snacks", name:"Vada Pav Sliders", price:130, veg:true, icon:"🥔", color:"#38251E", desc:"Three mini Mumbai-style potato fritter buns.", long:"Spiced potato fritters in soft pav with garlic chutney and a green chilli on the side."},
  {id:14, cat:"Burgers", name:"Classic Veg Burger", price:200, veg:true, icon:"🍔", color:"#C66B3D", desc:"Crispy veg patty, cheddar, lettuce and house sauce.", long:"Potato-and-pea patty with a crunchy crust, melted cheddar, pickles, lettuce and our smoky house sauce."},
  {id:15, cat:"Burgers", name:"Smoky Chicken Burger", price:280, veg:false, icon:"🍔", color:"#702C35", desc:"Grilled chicken, smoked cheese and caramelised onions.", long:"Juicy grilled chicken thigh, smoked cheese, caramelised onions and chipotle mayo in a toasted brioche bun."},
  {id:16, cat:"Burgers", name:"Paneer Crunch Burger", price:230, veg:true, icon:"🍔", color:"#D5A64A", desc:"Crumb-fried paneer slab with spicy mayo.", long:"A thick slab of paneer in a golden crumb crust, with jalapeño, slaw and spicy mayo."},
  {id:17, cat:"Pizza", name:"Margherita", price:290, veg:true, icon:"🍕", color:"#C66B3D", desc:"Tomato, fresh mozzarella and basil on thin crust.", long:"Hand-stretched 9-inch base, San Marzano-style tomato sauce, fresh mozzarella and basil from our window box."},
  {id:18, cat:"Pizza", name:"Farmhouse Veggie", price:340, veg:true, icon:"🍕", color:"#702C35", desc:"Peppers, olives, mushrooms, corn and onion.", long:"Loaded with capsicum, black olives, mushrooms, sweet corn and red onion over a double layer of cheese."},
  {id:19, cat:"Pizza", name:"Pepperoni Feast", price:390, veg:false, icon:"🍕", color:"#38251E", desc:"Double pepperoni, mozzarella and chilli oil.", long:"Crisp-edged pepperoni, stretchy mozzarella and a finish of hot chilli oil."},
  {id:20, cat:"Desserts", name:"Warm Brownie & Ice Cream", price:220, veg:true, icon:"🍫", color:"#38251E", desc:"Fudgy walnut brownie, vanilla scoop, hot chocolate sauce.", long:"A warm walnut brownie topped with vanilla ice cream and poured-at-the-table chocolate sauce."},
  {id:21, cat:"Desserts", name:"Gulab Jamun Cheesecake", price:240, veg:true, icon:"🍰", color:"#C66B3D", desc:"Baked cheesecake with a cardamom-syrup jamun on top.", long:"Creamy baked cheesecake on a biscuit base, crowned with a saffron gulab jamun."},
  {id:22, cat:"Desserts", name:"Cinnamon Churros", price:170, veg:true, icon:"🥖", color:"#D5A64A", desc:"Crisp churros with dark chocolate dip.", long:"Freshly fried, rolled in cinnamon sugar and served with a cup of warm dark chocolate."}
];
const STATUSES = ["Order received","Being prepared","Ready to serve","Served"];
const TAKEAWAY_STATUSES = ["Order received","Being prepared","Ready to collect","Collected"];
const statusList = o => o.table === TAKEAWAY ? TAKEAWAY_STATUSES : STATUSES;

/* ---------- 2. STATE ---------- */
let activeCat = "All";
let cart = {};           // { itemId: quantity }
let currentOrder = null; // the last order placed
let trackTimer = null;

/* One shared QR code for the whole cafe, so customers pick their own table at checkout. */
const TABLE_COUNT = 20;
const TAKEAWAY = "Takeaway";
const TABLES = [TAKEAWAY, ...Array.from({length: TABLE_COUNT}, (_, i) => String(i + 1).padStart(2, "0"))]; // Takeaway, "01" … "20"
const tableLabel = t => t === TAKEAWAY ? "Takeaway" : "Table " + t;
let selectedTable = "";

/* ---------- 3. SMALL HELPERS ---------- */
const $ = id => document.getElementById(id);
const money = n => "₹" + n.toLocaleString("en-IN");
const byId = id => MENU.find(m => m.id === id);
const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const cartTotal = () => Object.entries(cart).reduce((s, [id, q]) => s + byId(+id).price * q, 0);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function toast(msg){
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1800);
}
function picHTML(item, cls = ""){
  return `<div class="pic ${cls}" style="--c:${item.color}">
    <i class="veg ${item.veg ? "" : "non"}" title="${item.veg ? "Vegetarian" : "Non-vegetarian"}"></i>
    <span>${item.icon}</span>${item.img ? `<img src="${esc(item.img)}" alt="${esc(item.name)}" onerror="this.remove()">` : ""}</div>`;
}

/* ---------- 4. MENU ---------- */
function renderTabs(){
  $("tabs").innerHTML = CATEGORIES.map(c =>
    `<button class="tab ${c === activeCat ? "active" : ""}" data-cat="${c}">${c}</button>`).join("");
}
function renderMenu(){
  const items = activeCat === "All" ? MENU : MENU.filter(m => m.cat === activeCat);
  $("catTitle").textContent = activeCat === "All" ? "Today's Menu" : activeCat;
  $("menu").innerHTML = items.map((m, i) => `
    <article class="card" style="animation-delay:${i * 35}ms">
      <div data-open="${m.id}">${picHTML(m)}</div>
      <div class="info">
        <h3 data-open="${m.id}">${esc(m.name)}</h3>
        <p>${esc(m.desc)}</p>
        <div class="buy"><span class="price">${money(m.price)}</span>
          <button class="add" data-add="${m.id}">Add</button></div>
      </div>
    </article>`).join("");
}

/* ---------- 5. PANELS (open / close) ---------- */
function openPanel(id){
  document.querySelectorAll(".panel.open").forEach(p => p.classList.remove("open"));
  $(id).classList.add("open"); $("overlay").classList.add("show");
}
function closePanels(){
  document.querySelectorAll(".panel.open").forEach(p => p.classList.remove("open"));
  $("overlay").classList.remove("show");
}

/* ---------- 6. ITEM DETAILS ---------- */
function openItem(id){
  const m = byId(id); let qty = 1;
  const p = $("itemPanel");
  p.innerHTML = `
    <div class="panel-head"><h3>${esc(m.cat)}</h3><button class="close" data-close aria-label="Close">×</button></div>
    <div class="panel-body detail">
      ${picHTML(m, "detail-pic")}
      <h4>${esc(m.name)}</h4>
      <p>${esc(m.long)}</p>
      <div class="row"><span class="price" style="font-size:1.8rem">${money(m.price)}</span>
        <div class="qty"><button data-q="-1" aria-label="Less">−</button><span id="dQty">1</span><button data-q="1" aria-label="More">+</button></div></div>
      <button class="primary" id="dAdd">Add to cart · ${money(m.price)}</button>
    </div>`;
  const upd = () => { $("dQty").textContent = qty; $("dAdd").textContent = `Add to cart · ${money(m.price * qty)}`; };
  p.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { qty = Math.min(20, Math.max(1, qty + +b.dataset.q)); upd(); });
  $("dAdd").onclick = () => { addToCart(m.id, qty); closePanels(); };
  openPanel("itemPanel");
}

/* ---------- 7. CART ---------- */
function addToCart(id, qty = 1){
  cart[id] = Math.min(20, (cart[id] || 0) + qty);
  updateBadge(); renderCart(); toast(`${byId(id).name} added`);
}
function changeQty(id, delta){
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  updateBadge(); renderCart();
}
function updateBadge(){
  $("cartCount").textContent = cartCount();
  const b = $("cartBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
}
function renderCart(){
  const ids = Object.keys(cart);
  if (!ids.length){
    $("cartBody").innerHTML = `<div class="empty"><div class="big">🍽️</div><p>Your tray is empty.<br>Add something tasty from the menu.</p></div>`;
    $("cartFoot").innerHTML = `<button class="primary" data-close>Browse the menu</button>`;
    return;
  }
  $("cartBody").innerHTML = ids.map(id => { const m = byId(+id), q = cart[id]; return `
    <div class="line">
      <div class="mini" style="--c:${m.color}">${m.icon}</div>
      <div><b>${esc(m.name)}</b><small>${money(m.price)} each · ${money(m.price * q)}</small><br>
        <button class="remove" data-remove="${id}">Remove</button></div>
      <div class="qty"><button data-dec="${id}" aria-label="Less">−</button><span>${q}</span><button data-inc="${id}" aria-label="More">+</button></div>
    </div>`; }).join("");
  const sub = cartTotal();
  $("cartFoot").innerHTML = `
    <div class="sum"><span>Subtotal (${cartCount()} items)</span><span>${money(sub)}</span></div>
    <div class="sum total"><span>Total to pay later</span><span>${money(sub)}</span></div>
    <button class="primary" id="toCheckout" style="margin-top:.7rem">Proceed to order</button>
    <button class="secondary" data-close>Continue browsing</button>`;
}

/* ---------- 8. CHECKOUT (customer details) ---------- */
function openCheckout(){
  $("custTable").value = selectedTable;   // keep their choice if they reopen checkout
  $("nameErr").hidden = true;
  $("tableErr").hidden = true;
  $("custTable").classList.remove("invalid");
  openPanel("checkoutPanel");
  setTimeout(() => $("custName").focus(), 300);
}
function placeOrder(e){
  e.preventDefault();
  const name = $("custName").value.trim();
  const table = $("custTable").value;
  $("nameErr").hidden = !!name;
  $("tableErr").hidden = !!table;
  $("custTable").classList.toggle("invalid", !table);
  if (!name){ $("custName").focus(); return; }
  if (!table){ $("custTable").focus(); return; }   // checkout is blocked until a table is chosen
  closePanels(); $("loader").hidden = false;
  /* LATER STAGE: replace this setTimeout with fetch("/api/orders", {method:"POST", ...}) */
  setTimeout(() => {
    currentOrder = {
      no: "VB-" + (100 + Math.floor(Math.random() * 900)),
      name, table, note: $("custNote").value.trim(),
      items: Object.entries(cart).map(([id, q]) => ({...byId(+id), qty: q})),
      total: cartTotal(), status: 0
    };
    cart = {}; updateBadge(); renderCart();
    $("checkoutForm").reset();
    $("custTable").value = selectedTable;   // reset() clears the dropdown, so restore it
    $("loader").hidden = true;
    $("orderBtn").hidden = false;
    showOrder(); startTracking();
  }, 1400);
}

/* ---------- 9. CONFIRMATION + TRACKING ---------- */
function showOrder(){
  const o = currentOrder; if (!o) return;
  $("orderPanel").innerHTML = `
    <div class="panel-head"><h3>Order placed</h3><button class="close" data-close aria-label="Close">×</button></div>
    <div class="panel-body">
      <div class="order-no">${o.no}</div>
      <p style="text-align:center">Thanks, ${esc(o.name)}! ${esc(tableLabel(o.table))}</p>
      <ul class="steps">${statusList(o).map((s, i) =>
        `<li class="${i < o.status ? "done" : i === o.status ? "now" : ""}"><i>${i < o.status ? "✓" : ""}</i>${s}</li>`).join("")}</ul>
      <div>${o.items.map(i => `<div class="sum"><span>${i.qty} × ${esc(i.name)}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}
        <div class="sum total"><span>Total</span><span>${money(o.total)}</span></div></div>
      ${o.note ? `<p><b>Your note:</b> ${esc(o.note)}</p>` : ""}
      <p class="hint">${o.table === TAKEAWAY ? "Pay at the counter when you collect your order." : "Pay at the table after you eat."} No payment is taken here.</p>
      <p class="demo">Demo mode: this order was not sent to a real cafe. The status moves on its own to show how tracking will look.</p>
      <button class="secondary" data-close>Back to menu</button>
    </div>`;
  openPanel("orderPanel");
}
function startTracking(){
  clearInterval(trackTimer);
  trackTimer = setInterval(() => {
    if (!currentOrder || currentOrder.status >= statusList(currentOrder).length - 1) return clearInterval(trackTimer);
    currentOrder.status++;
    if ($("orderPanel").classList.contains("open")) showOrder();
    else toast("Order update: " + statusList(currentOrder)[currentOrder.status]);
  }, 7000); /* LATER STAGE: poll or subscribe to the server instead */
}

/* ---------- 10. EVENTS ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-cat],[data-open],[data-add],[data-close],[data-inc],[data-dec],[data-remove],#toCheckout");
  if (!t) return;
  if (t.dataset.cat){ activeCat = t.dataset.cat; renderTabs(); renderMenu(); }
  else if (t.dataset.open) openItem(+t.dataset.open);
  else if (t.dataset.add) addToCart(+t.dataset.add);
  else if (t.hasAttribute("data-close")) closePanels();
  else if (t.dataset.inc) changeQty(+t.dataset.inc, 1);
  else if (t.dataset.dec) changeQty(+t.dataset.dec, -1);
  else if (t.dataset.remove) changeQty(+t.dataset.remove, -cart[t.dataset.remove]);
  else if (t.id === "toCheckout") openCheckout();
});
$("overlay").onclick = closePanels;
document.addEventListener("keydown", e => { if (e.key === "Escape") closePanels(); });
$("cartBtn").onclick = () => { renderCart(); openPanel("cartPanel"); };
$("orderBtn").onclick = showOrder;
$("checkoutForm").addEventListener("submit", placeOrder);

/* Header chip + payment note change with the table / takeaway choice */
function updateTableUI(){
  $("tableChip").innerHTML = selectedTable === TAKEAWAY ? "<b>Takeaway</b>" : `Table <b>${selectedTable || "--"}</b>`;
  $("payHint").textContent = selectedTable === TAKEAWAY
    ? "No payment now. Pay at the counter when you collect your order."
    : "No payment now. You pay at the table after you eat.";
}

/* ---------- 11. START ---------- */
$("custTable").insertAdjacentHTML("beforeend", TABLES.map(t => `<option value="${t}">${tableLabel(t)}</option>`).join(""));
$("custTable").addEventListener("change", e => {
  selectedTable = e.target.value;
  updateTableUI();   // header chip and payment note follow the choice
  $("tableErr").hidden = !!selectedTable;
  e.target.classList.toggle("invalid", !selectedTable);
});
renderTabs(); renderMenu(); renderCart();
