/* ===== THE VELVET BEAN – staff dashboard =====
   Two modes, chosen in config.js:
   - Sample mode (USE_SAMPLE_DATA: true): demo orders, no login, nothing is sent anywhere.
   - Live mode (USE_SAMPLE_DATA: false): staff sign in with Supabase Auth. Only users listed in the
     staff_members table get in. Orders arrive in real time. The DATABASE enforces who may read or
     change anything; hiding a button here is only a convenience. */

const STATUSES = ["Pending", "New", "Preparing", "Ready", "Served", "Rejected"];
const STATUS_KEYS = ["pending", "new", "preparing", "ready", "served", "rejected"];   // database values, in the same order
const isActiveOrder = o => o.status !== 0 && o.status !== 5;   // excludes pending and rejected
const $ = id => document.getElementById(id);
const money = n => "₹" + n.toLocaleString("en-IN");
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tableLabel = t => t === "Takeaway" ? "Takeaway" : "Table " + t;

/* ---------- Supabase connection (live mode) ---------- */
const LIVE = !CONFIG.USE_SAMPLE_DATA;
/* supabase-js adds /rest/v1 itself, so it must get only the bare Project URL. */
const PROJECT_URL = String(CONFIG.SUPABASE_URL).trim().replace(/\/+$/, "").replace(/\/(rest|auth|realtime|storage|functions)\/v1.*$/i, "");
let sb = null;
function configProblem(){
  if (typeof supabase === "undefined") return "The Supabase library did not load. Check your internet connection.";
  if (/YOUR/i.test(PROJECT_URL + CONFIG.SUPABASE_PUBLISHABLE_KEY)) return "config.js still has placeholder values. Add your Supabase URL and publishable key.";
  if (!/^https:\/\//.test(PROJECT_URL)) return "The Supabase URL in config.js should start with https://";
  return "";
}
/* Unlike the customer site, staff keep a login session so they stay signed in. */
if (LIVE && !configProblem()) sb = supabase.createClient(PROJECT_URL, CONFIG.SUPABASE_PUBLISHABLE_KEY);

/* Only these columns are requested. The private customer tracking token is never read. */
const ORDER_SELECT = "id,order_no,customer_name,customer_phone,table_label,notes,status,payment_status,bill_requested_at,created_at,order_items(item_name,unit_price,quantity)";

/* ---------- Sample data (sample mode only) ---------- */
const T0 = Date.now();
const mk = (id, name, table, items, minsAgo, status, paid = false, billRequested = false, note = "") =>
  ({key: id, id, name, phone: "9000000" + id.slice(-3), table, note, items, time: T0 - minsAgo * 60000, status, paid, billRequested});
const SAMPLE_ORDERS = [
  mk("VB-222", "Ananya", "05", [["Velvet Cappuccino",180,1], ["Cinnamon Churros",170,1]], 1, 0),
  mk("VB-214", "Aarav",  "04", [["Velvet Cappuccino",180,2], ["Paneer Tikka Sandwich",210,1]], 3, 1, false, false, "Less sugar please"),
  mk("VB-215", "Meera",  "11", [["Margherita",290,1], ["Lemon Iced Tea",130,2]], 9, 2),
  mk("VB-216", "Rohan",  "Takeaway", [["Smoky Chicken Burger",280,1], ["Masala French Fries",150,1], ["Cold Coffee Float",190,1]], 14, 2),
  mk("VB-217", "Sneha",  "02", [["Masala Chai",90,2], ["Vada Pav Sliders",130,1]], 22, 3),
  mk("VB-221", "Nisha",  "01", [["Gulab Jamun Cheesecake",240,1], ["Darjeeling First Flush",140,1]], 28, 3),
  mk("VB-218", "Karan",  "07", [["Pepperoni Feast",390,1], ["Fresh Lime Soda",100,2]], 41, 4, false, true),
  mk("VB-219", "Ishita", "15", [["Filter Kaapi",120,2], ["Warm Brownie & Ice Cream",220,1], ["Cinnamon Churros",170,1]], 55, 4, false, true),
  mk("VB-220", "Dev",    "09", [["Classic Veg Burger",200,1], ["Caramel Latte",210,1]], 70, 4, true)
];

/* ---------- State ---------- */
let orders = [];
let filter = "All";
let me = null;                    // {name, role} once a staff member is verified
let channel = null, refreshTimer = null, loadingNow = false, subscribedOnce = false, sessionGen = 0;
let soundOn = false, audioCtx = null;
const pending = new Set();        // orders with an update in progress (their buttons are disabled)
const isManager = () => !!me && me.role === "manager";

/* ---------- Helpers ---------- */
const total = o => o.items.reduce((s, [, p, q]) => s + p * q, 0);
const clock = t => new Date(t).toLocaleTimeString("en-IN", {hour: "numeric", minute: "2-digit"});
function ago(t){
  const m = Math.max(0, Math.round((Date.now() - t) / 60000));
  return m < 1 ? "just now" : m < 60 ? m + " min ago" : Math.floor(m / 60) + " hr " + (m % 60) + " min ago";
}
function toast(msg, ms = 1800){
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), ms);
}
const find = key => orders.find(o => o.key === key);
const fromRow = r => ({
  key: r.id, id: r.order_no, name: r.customer_name, phone: r.customer_phone, table: r.table_label, note: r.notes || "",
  items: (r.order_items || []).map(i => [i.item_name, Number(i.unit_price), i.quantity]),
  time: new Date(r.created_at).getTime(),
  status: Math.max(0, STATUS_KEYS.indexOf(r.status)),
  paid: r.payment_status === "paid",
  billRequested: !!r.bill_requested_at
});

/* ---------- Sound (muted by default, never remembered, so staff switch it on themselves) ---------- */
function chime(){
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t = audioCtx.currentTime;
    [[880, 0], [1175, 0.18]].forEach(([freq, d]) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.25, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.45);
      o.connect(g); g.connect(audioCtx.destination); o.start(t + d); o.stop(t + d + 0.5);
    });
  } catch {}
}
function toggleSound(){
  soundOn = !soundOn;
  const b = $("soundBtn");
  b.textContent = soundOn ? "🔔 Sound on" : "🔇 Sound off";
  b.setAttribute("aria-pressed", String(soundOn));
  if (soundOn) chime();   // a short test tone, and the click lets the browser allow sound
}

/* ---------- Render (same cards and layout as before) ---------- */
function renderStats(){
  const n = s => orders.filter(o => o.status === s).length;
  const unpaid = orders.filter(o => !o.paid && isActiveOrder(o)).reduce((s, o) => s + total(o), 0);
  const bills = orders.filter(o => o.billRequested && !o.paid && isActiveOrder(o)).length;
  $("stats").innerHTML = [
    [n(0), "Pending"], [n(2), "Preparing"], [n(3), "Ready"], [bills, "Bills requested"], [money(unpaid), "Unpaid total"]
  ].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
}
function renderTabs(){
  const hasLegacyNew = orders.some(o => o.status === 1);
  if (filter === "New" && !hasLegacyNew) filter = "All";
  const tabList = ["All", "Pending", ...(hasLegacyNew ? ["New"] : []), "Preparing", "Ready", "Served", "Rejected"];
  const count = f => f === "All" ? orders.length : orders.filter(o => STATUSES[o.status] === f).length;
  $("tabs").innerHTML = tabList.map(f =>
    `<button class="tab ${f === filter ? "active" : ""}" data-filter="${f}">${f} (${count(f)})</button>`).join("");
}
function orderCard(o){
  const dis = pending.has(o.key) ? "disabled" : "";
  const isPending = o.status === 0;
  const isRejected = o.status === 5;
  const stepIndices = o.status === 1 ? [1, 2, 3, 4] : [2, 3, 4];
  const actionBlock = isPending
    ? `<div class="confirm-row">
         <button ${dis} class="btn accept" data-accept="${esc(o.key)}">Accept</button>
         <button ${dis} class="btn reject" data-reject="${esc(o.key)}">Reject</button>
       </div>
       <div class="pay-row"><span class="pay pending">Pending confirmation</span></div>`
    : isRejected
      ? `<div class="pay-row"><span class="pay rejected">Rejected</span></div>`
      : `<div class="seg" role="group" aria-label="Order status">
           ${stepIndices.map(i => `<button ${dis} data-set="${esc(o.key)}:${i}" aria-pressed="${o.status === i}">${STATUSES[i]}</button>`).join("")}
         </div>
         <div class="pay-row">
           <span class="pay ${o.paid ? "paid" : "unpaid"}">${o.paid ? "✓ Paid" : "Unpaid"}</span>
           ${o.paid ? (isManager() ? `<button ${dis} class="link" data-unpay="${esc(o.key)}">Undo payment</button>` : "")
                    : `<button ${dis} class="btn" data-pay="${esc(o.key)}">Mark as paid</button>`}
         </div>
         ${!LIVE && !o.paid && !o.billRequested ? `<button class="link" data-bill="${esc(o.key)}">Demo: customer asks for the bill</button>` : ""}`;
  return `<article class="order${o.fresh ? " fresh" : ""}" data-s="${o.status}">
    <div class="o-head"><span class="o-id">${esc(o.id)}</span>
      <span class="o-time">${clock(o.time)}<br><i>${ago(o.time)}</i></span></div>
    <div class="o-who"><div><b>${esc(o.name)}</b><br>${o.phone ? `<a class="o-phone" href="tel:${esc(o.phone)}">${esc(o.phone)}</a>` : ""}</div>
      <span class="o-table">${esc(tableLabel(o.table))}</span></div>
    <ul class="o-items">${o.items.map(([n, , q]) => `<li><b>${q}×</b><span>${esc(n)}</span></li>`).join("")}</ul>
    ${o.note ? `<div class="o-note">Note: ${esc(o.note)}</div>` : ""}
    <div class="o-total"><span>Total bill</span><span>${money(total(o))}</span></div>
    ${actionBlock}
  </article>`;
}
function renderOrders(){
  /* Newest orders first (by created_at descending) */
  const list = orders.filter(o => filter === "All" || STATUSES[o.status] === filter)
    .sort((a, b) => b.time - a.time);
  $("orders").innerHTML = list.length ? list.map(orderCard).join("")
    : `<p class="empty-note">No ${filter.toLowerCase()} orders right now.</p>`;
}
function renderBills(){
  const list = orders.filter(o => o.billRequested && !o.paid && isActiveOrder(o));
  $("bills").innerHTML = list.length ? list.map(o => `
    <div class="bill">
      <div class="row"><b>${esc(tableLabel(o.table))}</b><b>${money(total(o))}</b></div>
      <div>${esc(o.name)} · ${esc(o.id)}</div>
      <div><span class="bill-flag">Bill requested</span></div>
      <button class="btn" ${pending.has(o.key) ? "disabled" : ""} data-pay="${esc(o.key)}">Mark as paid</button>
    </div>`).join("") : `<p class="empty-note">No bills requested.<br>Tables will appear here when they ask to pay.</p>`;
}
function render(){ renderStats(); renderTabs(); renderOrders(); renderBills(); }

/* ---------- Loading orders (live) ---------- */
function markFresh(o){
  const key = o.key;
  o.fresh = true;
  setTimeout(() => {
    const cur = find(key);
    if (cur && cur.fresh){
      cur.fresh = false;
      if (!$("app").hidden) renderOrders();
    }
  }, 8000);
}
function setLive(state){
  const el = $("live");
  el.className = "live " + (state === "ok" ? "ok" : "bad");
  el.textContent = state === "ok" ? "Live" : state === "loading" ? "Connecting…" : "Reconnecting…";
}
function dbError(err){
  /* Log only the error code and message, never order data or phone numbers. */
  console.error("Dashboard error:", err && (err.code || err.status || ""), err && err.message);
  const msg = String((err && err.message) || "");
  if (err && err.code === "42501")
    toast(/manager/i.test(msg) ? "Only a manager can undo a payment." : "You don't have permission to do that.", 3500);
  else if (err && err.code === "22023")
    toast(msg || "That action isn't allowed for this order.", 3500);
  else if (err && err.code === "NOROW"){ toast(err.customMsg || "That order couldn't be updated. Refreshing…", 3500); loadOrders(true); }
  else if (err && (err.status === 401 || err.code === "PGRST301" || /jwt/i.test(msg))) endSession("Your session ended. Please sign in again.");
  else toast("Couldn't reach the server. Check your connection and try again.", 3500);
}
function applyOrders(list, announce){
  const old = new Map(orders.map(o => [o.key, o]));
  const seen = new Set();
  const added = [];
  orders = list.filter(o => {
    if (seen.has(o.key)) return false;
    seen.add(o.key);
    return true;
  }).map(o => {
    const prev = old.get(o.key);
    if (prev) o.fresh = prev.fresh;
    else if (announce && Date.now() - o.time < 10 * 60000) added.push(o);
    return o;
  });
  added.forEach(markFresh);
  if (added.length){ toast(added.length === 1 ? "New order from " + added[0].name : added.length + " new orders", 3500); chime(); }
  render();
}
async function loadOrders(announce){
  if (!LIVE || !sb || !me || loadingNow) return;
  const gen = sessionGen;
  loadingNow = true;
  try {
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    /* Fetch all unpaid orders separately so high paid volume never hides an unpaid order */
    const [unpaidRes, paidRes] = await Promise.all([
      sb.from("orders").select(ORDER_SELECT)
        .eq("payment_status", "unpaid")
        .order("created_at", {ascending: false}).limit(500),
      sb.from("orders").select(ORDER_SELECT)
        .eq("payment_status", "paid")
        .gte("created_at", since)
        .order("created_at", {ascending: false}).limit(300)
    ]);
    if (gen !== sessionGen || !me) return;
    if (unpaidRes.error || paidRes.error) throw unpaidRes.error || paidRes.error;
    const merged = new Map();
    [...(unpaidRes.data || []), ...(paidRes.data || [])].forEach(r => merged.set(r.id, fromRow(r)));
    applyOrders([...merged.values()], announce);
  } catch (err){
    if (gen !== sessionGen || !me) return;
    dbError(err); setLive("bad");
  } finally { if (gen === sessionGen) loadingNow = false; }
}
async function fetchOne(id, announce){
  if (!LIVE || !sb || !me) return;
  const gen = sessionGen;
  try {
    const { data, error } = await sb.from("orders").select(ORDER_SELECT).eq("id", id).maybeSingle();
    if (gen !== sessionGen || !me) return;
    if (error) throw error;
    if (!data || find(id)) return;
    const o = fromRow(data); orders.push(o);
    if (announce){ markFresh(o); toast("New order from " + o.name, 3500); chime(); }
    render();
  } catch (err){
    if (gen !== sessionGen || !me) return;
    dbError(err);
  }
}

/* ---------- Real time ---------- */
function subscribe(){
  unsubscribe();
  setLive("loading");
  channel = sb.channel("orders-feed")
    .on("postgres_changes", {event: "INSERT", schema: "public", table: "orders"}, p => fetchOne(p.new.id, true))
    .on("postgres_changes", {event: "UPDATE", schema: "public", table: "orders"}, p => {
      const row = p.new, o = find(row.id);
      if (!o) return fetchOne(row.id, false);
      const wasBilled = o.billRequested;
      o.status = Math.max(0, STATUS_KEYS.indexOf(row.status));
      o.paid = row.payment_status === "paid";
      o.billRequested = !!row.bill_requested_at;
      if (!wasBilled && o.billRequested && !o.paid){ toast(tableLabel(o.table) + " asked for the bill", 3500); chime(); }
      render();
    })
    .subscribe(status => {
      if (status === "SUBSCRIBED"){
        setLive("ok");
        if (subscribedOnce) loadOrders(true);   // reconnected: catch up on anything missed
        subscribedOnce = true;
      } else setLive("bad");
    });
}
function unsubscribe(){
  if (channel && sb){ sb.removeChannel(channel); }
  channel = null; subscribedOnce = false;
}

/* ---------- Actions (confirm, status, payment) ---------- */
async function updateOrder(o, fields, apply, okMsg, expectedStatus, noRowMsg){
  if (pending.has(o.key)) return;
  pending.add(o.key); renderOrders(); renderBills();
  try {
    if (LIVE){
      let q = sb.from("orders").update(fields).eq("id", o.key);
      if (expectedStatus) q = q.eq("status", expectedStatus);
      const { data, error } = await q.select("id").maybeSingle();
      if (error) throw error;
      if (!data) throw Object.assign(new Error("No row updated"), {code: "NOROW", customMsg: noRowMsg});   // blocked, stale, or not visible
    }
    apply(o); toast(okMsg);
  } catch (err){ dbError(err); }
  finally { pending.delete(o.key); if (me) render(); }
}
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-filter],[data-accept],[data-reject],[data-set],[data-pay],[data-unpay],[data-bill]");
  if (!b || !me) return;
  if (b.dataset.filter){ filter = b.dataset.filter; render(); }
  else if (b.dataset.accept){
    const o = find(b.dataset.accept); if (!o || o.status !== 0) return;
    await updateOrder(o, {status: "preparing"}, x => { x.status = 2; }, `${o.id} accepted — now Preparing`, "pending", "This order was already handled by another staff member.");
  } else if (b.dataset.reject){
    const o = find(b.dataset.reject); if (!o || o.status !== 0) return;
    if (!confirm(`Reject order ${o.id}?`)) return;
    await updateOrder(o, {status: "rejected"}, x => { x.status = 5; }, `${o.id} rejected`, "pending", "This order was already handled by another staff member.");
  } else if (b.dataset.set){
    const [key, s] = b.dataset.set.split(":"), o = find(key); if (!o || !isActiveOrder(o)) return;
    const idx = +s; if (idx < 1 || idx > 4) return;
    await updateOrder(o, {status: STATUS_KEYS[idx]}, x => { x.status = idx; }, `${o.id} is now ${STATUSES[idx]}`);
  } else if (b.dataset.pay){
    const o = find(b.dataset.pay); if (!o || !isActiveOrder(o)) return;
    await updateOrder(o, {payment_status: "paid"}, x => { x.paid = true; }, `${o.id} marked as paid`);
  } else if (b.dataset.unpay){
    const o = find(b.dataset.unpay); if (!o || !isActiveOrder(o)) return;
    if (!isManager()) return toast("Only a manager can undo a payment.", 3500);
    if (!confirm(`Undo payment for ${o.id}?`)) return;
    await updateOrder(o, {payment_status: "unpaid"}, x => { x.paid = false; }, `${o.id} marked as unpaid`);
  } else if (b.dataset.bill && !LIVE){    // demo only: real requests come from customers
    const o = find(b.dataset.bill); if (!o || !isActiveOrder(o)) return;
    o.billRequested = true; toast(`${tableLabel(o.table)} asked for the bill`); render();
  }
});

/* ---------- Sign in / sign out ---------- */
function setHeader(signedIn){
  $("who").hidden = !signedIn;
  $("live").hidden = !(signedIn && LIVE);
  $("soundBtn").hidden = !(signedIn && LIVE);
  $("signOutBtn").hidden = !(signedIn && LIVE);
}
function showLogin(hint, err){
  $("app").hidden = true; $("login").hidden = false; setHeader(false);
  $("loginHint").textContent = hint || "Sign in with your staff account.";
  $("loginErr").textContent = err || ""; $("loginErr").hidden = !err;
  $("loginBtn").disabled = !!configProblem() && LIVE;
}
function showDashboard(){
  $("login").hidden = true; $("app").hidden = false; setHeader(true);
  $("who").textContent = me.name + " · " + me.role;
  $("subtitle").textContent = LIVE ? "Staff desk" : "Staff desk (demo)";
  window.menuAccess?.(isManager());   // Menu screen (staff-menu.js)
  render();
  if (LIVE){
    loadOrders(false); subscribe();
    clearInterval(refreshTimer);
    refreshTimer = setInterval(() => loadOrders(true), 60000);   // backup in case a live update is missed
  }
}
/* Clears everything (including phone numbers) from the page and returns to the login screen */
function leave(msg){
  sessionGen++; loadingNow = false;
  clearInterval(refreshTimer); if (sb) unsubscribe();
  me = null; orders = []; pending.clear(); filter = "All";
  window.menuAccess?.(false);
  ["stats", "tabs", "orders", "bills"].forEach(id => { $(id).innerHTML = ""; });
  $("email").value = ""; $("password").value = "";
  showLogin(msg || "");
}
async function endSession(msg){
  try { if (sb) await sb.auth.signOut(); } catch {}
  leave(msg);
}
/* After a successful password check: is this person actually staff? */
async function enter(user){
  const { data, error } = await sb.from("staff_members").select("display_name,role").eq("user_id", user.id).maybeSingle();
  if (error){
    console.error("Staff check failed:", error.code || "", error.message);
    try { await sb.auth.signOut(); } catch {}   // access could not be verified, so end this session
    showLogin("Sign in with your staff account.", "We couldn't verify your access. Check your connection and try again.");
    return;
  }
  if (!data){
    try { await sb.auth.signOut(); } catch {}
    showLogin("Sign in with your staff account.", "This account isn't set up for staff access. Please ask the owner.");
    return;
  }
  me = {name: data.display_name, role: data.role};
  showDashboard();
}
$("loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (!sb) return;
  const email = $("email").value.trim(), password = $("password").value;
  if (!email || !password){ showLogin("", "Please enter your email and password."); return; }
  $("loginBtn").disabled = true; $("loginErr").hidden = true; $("loginHint").textContent = "Signing in…";
  try {
    const { data, error } = await sb.auth.signInWithPassword({email, password});
    $("password").value = "";
    if (error){
      const net = /fetch|network/i.test(error.message || "") || error.name === "AuthRetryableFetchError";
      showLogin("Sign in with your staff account.",
        error.status === 429 ? "Too many attempts. Please wait a minute and try again."
        : net ? "We couldn't reach the server. Check your connection and try again."
        : "Email or password is incorrect.");
      $("loginBtn").disabled = false;
      return;
    }
    await enter(data.user);
  } catch (err){
    showLogin("Sign in with your staff account.", "Something went wrong. Please try again.");
  }
  $("loginBtn").disabled = !!configProblem();
});
$("signOutBtn").addEventListener("click", () => endSession("You have been signed out."));
$("soundBtn").addEventListener("click", toggleSound);
document.addEventListener("visibilitychange", () => { if (!document.hidden && LIVE && me) loadOrders(true); });

/* ---------- Start ---------- */
function tick(){ $("clock").textContent = clock(Date.now()); }
setInterval(() => { tick(); if (me) renderOrders(); }, 30000);   // keeps "x min ago" fresh
tick();

(async function boot(){
  if (!LIVE){                                   // sample mode: demo orders, no login
    me = {name: "Demo", role: "manager"}; orders = SAMPLE_ORDERS; showDashboard(); return;
  }
  const problem = configProblem();
  if (problem){ showLogin(problem); return; }
  /* If a sign-out happens elsewhere (another tab, expired session), return to the login screen */
  sb.auth.onAuthStateChange(event => { if (event === "SIGNED_OUT" && me) leave("You have been signed out."); });
  try {
    const { data: { session } } = await sb.auth.getSession();
    if (session) await enter(session.user);
    else showLogin("Sign in with your staff account.");
  } catch (err){
    showLogin("Sign in with your staff account.", "We couldn't check your sign-in. Check your connection and refresh the page.");
  }
})();
