/* Foody Buddy - MVP concept prototype (vanilla JS, no build step).
   Scope follows the spec's MVP: onboarding, campus deals, live group orders,
   individual payment (mocked), order tracking (simulated), basic rewards, privacy controls. */

const STORE_KEY = "foodybuddy.v1";
const $ = (sel, root = document) => root.querySelector(sel);
const rupee = n => "₹" + Math.round(n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function load() {
  try { const s = JSON.parse(localStorage.getItem(STORE_KEY)); if (s) return s; } catch (e) {}
  return null;
}
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }

const fresh = () => ({
  user: null,            // { name, email, college, block, verified }
  credits: 0,
  history: [],           // wallet entries
  carts: {},             // roomId -> { itemId: qty }
  joined: {},            // roomId -> true
  orders: [],            // placed orders
  settings: { groupAlerts: true, budgetAlerts: true, showInitials: true },
  budget: null,          // monthly budget in rupees
  customRooms: []
});
let state = Object.assign(fresh(), load() || {});
state.settings = Object.assign(fresh().settings, state.settings);
let view = { tab: "home", screen: null, param: null, onboard: 1, filter: "All" };

// rooms get an absolute deadline once per page load
const rooms = ROOMS.map(r => ({ ...r, endsAt: Date.now() + r.minutesLeft * 60000 }));
const allRooms = () => [...state.customRooms.map(r => ({ ...r, endsAt: r.endsAt })), ...rooms];
const getRoom = id => allRooms().find(r => r.id === id);

/* ---------- pricing helpers ---------- */
function myItemsTotal(roomId) {
  const room = getRoom(roomId); const cart = state.carts[roomId] || {};
  return Object.entries(cart).reduce((s, [id, q]) => s + RESTAURANTS[room.rest].menu.find(m => m.id === id).price * q, 0);
}
function participants(room) { return room.others + (state.joined[room.id] ? 1 : 0); }
function groupTotal(room) { return room.othersTotal + myItemsTotal(room.id); }
function bill(room) {
  const items = myItemsTotal(room.id);
  const deliveryShare = RESTAURANTS[room.rest].delivery / Math.max(1, participants(room) || 1);
  const tax = items * 0.05;
  return { items, deliveryShare, tax, total: items + deliveryShare + tax };
}
function fmtTime(ms) {
  if (ms <= 0) return "Closed";
  const s = Math.floor(ms / 1000);
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}
// budget is stored as { amt, period } where period is "week" or "month"; an old plain number means monthly
function budgetInfo() {
  const b = state.budget;
  if (!b) return null;
  return typeof b === "number" ? { amt: b, period: "month" } : b;
}
function periodStart(period) {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  if (period === "week") d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // week starts Monday
  else d.setDate(1);
  return d.getTime();
}
function periodSpent(period) {
  const from = periodStart(period);
  return state.orders.reduce((s, o) => (o.at || Number(String(o.id).slice(1))) >= from ? s + o.total : s, 0);
}
// open (or create) a group room for a restaurant in the user's block
function roomForRestaurant(rest) {
  let room = allRooms().find(r => r.rest === rest && r.block === state.user.block && r.endsAt > Date.now());
  if (!room) {
    room = { id: "c" + Date.now(), rest, block: state.user.block, others: 0, othersTotal: 0, min: 300, endsAt: Date.now() + 20 * 60000, dropPoint: "Block gate (default)" };
    state.customRooms.push(room); save();
  }
  return room;
}
function initials(i) { return ["A.K.", "R.S.", "M.P.", "S.G.", "T.N.", "V.D."][i % 6]; }

/* ---------- UI helpers ---------- */
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2200);
}
function openSheet(html) { $("#sheet").innerHTML = html; $("#sheet").hidden = false; $("#backdrop").hidden = false; }
function closeSheet() { $("#sheet").hidden = true; $("#backdrop").hidden = true; }
$("#backdrop").addEventListener("click", closeSheet);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });

function go(tab, screen = null, param = null) { view.tab = tab; view.screen = screen; view.param = param; render(); $("#screen").scrollTop = 0; }

/* ---------- screens ---------- */
function renderTop(title, back) {
  $("#topbar").innerHTML = back
    ? `<button class="back" data-act="back" aria-label="Back">←</button><h1>${esc(title)}</h1>`
    : `<h1><span class="brand">Foody Buddy</span></h1>${state.user ? `<span class="pill">${esc(state.user.block)}</span>` : ""}`;
}

function renderTabs() {
  const tabs = [["home", "🏠", "Home"], ["orders", "🧾", "Orders"], ["wallet", "🪙", "Wallet"], ["profile", "👤", "Profile"]];
  $("#tabbar").innerHTML = tabs.map(([k, ic, l]) =>
    `<button data-tab="${k}" ${view.tab === k && !view.screen ? 'aria-current="page"' : ""}><span class="ic" aria-hidden="true">${ic}</span>${l}</button>`).join("");
  $("#tabbar").hidden = !state.user;
}

function screenWelcome() {
  renderTop("", false); $("#topbar").innerHTML = "";
  const step = view.onboard;
  const bar = `<div class="steps">${[1, 2, 3].map(i => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</div>`;
  if (step === 1) return `
    <div class="hero"><h1>Good food. Great company. Smarter campus life.</h1>
      <p>Join a hostel-mate's order, split the delivery fee, pay only your share.</p></div>
    <h2>Create your student profile</h2>${bar}
    <div class="field"><label for="f-name">Your name</label><input id="f-name" autocomplete="name" placeholder="e.g. Aarav"></div>
    <div class="field"><label for="f-email">College email</label><input id="f-email" type="email" autocomplete="email" placeholder="you@college.edu"></div>
    <button class="btn" data-act="onboard-next">Continue</button>
    <p class="footer-note">Concept prototype. Not affiliated with, or an official product of, any food-delivery company.</p>`;
  if (step === 2) return `
    <h2>Your campus</h2>${bar}
    <div class="field"><label for="f-college">College</label><select id="f-college">${COLLEGES.map(c => `<option>${esc(c)}</option>`).join("")}</select></div>
    <div class="field"><label for="f-block">Hostel block / delivery point</label><select id="f-block">${BLOCKS.map(c => `<option>${esc(c)}</option>`).join("")}</select></div>
    <p class="sub">We only ask for a block or drop point, never your room number.</p><br>
    <button class="btn" data-act="onboard-next">Continue</button>`;
  return `
    <h2>Verify you're a student</h2>${bar}
    <div class="card"><h3>College email check</h3><p class="sub">In a real build we would send a one-time link to your college email. Here, tap below to simulate it.</p></div>
    <div class="notice">Verification documents would have restricted access and a defined retention period.</div>
    <button class="btn" data-act="verify">Simulate verification</button>`;
}

function roomCard(room) {
  const r = RESTAURANTS[room.rest]; const pct = Math.min(100, groupTotal(room) / room.min * 100);
  const left = room.endsAt - Date.now();
  return `<div class="card" data-act="open-room" data-id="${room.id}" role="button" tabindex="0">
    <div class="row"><div class="row" style="gap:12px"><div class="emoji" aria-hidden="true">${r.emoji}</div>
      <div><h3>${esc(r.name)}</h3><p class="sub">${esc(room.block)} · ${participants(room)} joined</p></div></div>
      <span class="tag"><span class="live-dot"></span><span data-count="${room.endsAt}">${fmtTime(left)}</span></span></div>
    <div class="progress" aria-hidden="true"><div style="width:${pct}%"></div></div>
    <p class="sub">${rupee(groupTotal(room))} of ${rupee(room.min)} minimum · delivery ${rupee(r.delivery)} shared by everyone who joins</p></div>`;
}

function screenHome() {
  renderTop("", false);
  const filters = ["All", "Budget", "Veg", "Cafe"];
  const deals = DEALS.filter(d => view.filter === "All" || d.cats.includes(view.filter));
  return `
    <div class="hero"><h1>Hey ${esc(state.user.name)} 👋</h1><p>${rooms.length + state.customRooms.length} group orders are open near ${esc(state.user.block)}.</p></div>
    <div class="row"><h2><span class="live-dot"></span>Live group orders</h2><button class="btn small secondary" data-act="new-room">+ Start one</button></div>
    ${allRooms().filter(r => r.block === state.user.block).map(roomCard).join("") || `<div class="empty">No open orders in your block yet. Start one!</div>`}
    ${allRooms().filter(r => r.block !== state.user.block).length ? `<h2>Other blocks nearby</h2>${allRooms().filter(r => r.block !== state.user.block).map(roomCard).join("")}` : ""}
    <h2>Campus deals</h2>
    <div class="chips" role="group" aria-label="Filter deals">${filters.map(f => `<button class="chip" data-act="filter" data-f="${f}" aria-pressed="${view.filter === f}">${f}</button>`).join("")}</div><br>
    ${deals.map(d => { const r = RESTAURANTS[d.rest]; return `<div class="card" data-act="open-deal" data-id="${d.id}" role="button" tabindex="0"><div class="row"><div class="row" style="gap:12px"><div class="emoji" aria-hidden="true">${r.emoji}</div>
      <div><h3>${esc(d.title)}</h3><p class="sub">${esc(r.name)} · ${r.dist} km</p></div></div>
      <div style="text-align:right"><strong>${rupee(d.price)}</strong><br><s class="muted">${rupee(d.was)}</s></div></div>
      <p class="sub" style="margin-top:8px">${esc(d.cond)} ${d.sponsored ? '<span class="tag sponsored">Sponsored</span>' : ""}</p>
      <p class="tap-hint">Tap for details and order ›</p></div>`; }).join("")}
    <p class="footer-note">Savings are estimates and depend on how many people join and the offer's conditions.</p>`;
}

function screenRoom(id) {
  const room = getRoom(id); const r = RESTAURANTS[room.rest]; const cart = state.carts[id] || {};
  const b = bill(room); const closed = room.endsAt - Date.now() <= 0;
  const alreadyOrdered = state.orders.some(o => o.roomId === id);
  renderTop(r.name, true);
  const n = participants(room);
  return `
    <div class="card"><div class="row"><div><h3>${esc(room.block)}</h3><p class="sub">Drop point: ${esc(room.dropPoint)}</p></div>
      <span class="tag"><span class="live-dot"></span><span data-count="${room.endsAt}">${fmtTime(room.endsAt - Date.now())}</span></span></div>
      <div class="progress"><div style="width:${Math.min(100, groupTotal(room) / room.min * 100)}%"></div></div>
      <p class="sub">${rupee(groupTotal(room))} / ${rupee(room.min)} minimum. If the minimum isn't met when the timer ends, the room is cancelled and nothing is charged.</p></div>
    <h2>Participants (${n}${state.joined[id] ? "" : " so far"})</h2>
    <div class="chips">${Array.from({ length: n }, (_, i) => `<span class="chip">${state.joined[id] && i === n - 1 ? "You" : (state.settings.showInitials ? initials(i) : "Member " + (i + 1))}</span>`).join("")}</div>
    <h2>Menu: add your own items</h2>
    ${r.menu.map(m => `<div class="card"><div class="row"><div><h3>${m.veg ? "🟢" : "🔴"} ${esc(m.name)}</h3><p class="sub">${rupee(m.price)}</p></div>
      <div class="qty"><button data-act="qty" data-id="${id}" data-item="${m.id}" data-d="-1" aria-label="Remove one ${esc(m.name)}">−</button><span>${cart[m.id] || 0}</span><button data-act="qty" data-id="${id}" data-item="${m.id}" data-d="1" aria-label="Add one ${esc(m.name)}" ${closed ? "disabled" : ""}>+</button></div></div></div>`).join("")}
    <h2>Your share</h2>
    <div class="card bill">
      <div><span>Your items</span><span>${rupee(b.items)}</span></div>
      <div><span>Delivery share (est., ${rupee(r.delivery)} ÷ ${Math.max(1, n || 1)})</span><span>${rupee(b.items ? b.deliveryShare : 0)}</span></div>
      <div><span>Taxes (est. 5%)</span><span>${rupee(b.tax)}</span></div>
      <div class="total"><span>You pay</span><span>${rupee(b.items ? b.total : 0)}</span></div></div>
    <p class="sub">Delivery share drops as more people join. Final amount is shown before you pay.</p><br>
    ${closed && !alreadyOrdered ? timeUpBlock(room, b) : `
    <button class="btn" data-act="checkout" data-id="${id}" ${(!b.items || alreadyOrdered) ? "disabled" : ""}>${alreadyOrdered ? "Already paid" : b.items ? "Pay my share" : "Add an item to pay"}</button>`}`;
}

// shown when a room's timer has ended and the user has not paid yet
function timeUpBlock(room, b) {
  const r = RESTAURANTS[room.rest];
  if (b.items > 0) return `<div class="notice"><strong>Time's up!</strong> The order window for ${esc(r.name)} has ended. Your items (${rupee(b.items)}) are still in your cart. You can continue and place your order, or cancel it. Nothing has been charged yet.</div>
    <button class="btn" data-act="checkout" data-id="${room.id}">Continue and place order</button><br><br>
    <button class="btn secondary" data-act="cancel-order" data-id="${room.id}">Cancel my order</button>`;
  return `<div class="notice">This room has closed. Start a fresh one for ${esc(r.name)} and invite your block.</div><button class="btn" data-act="fresh-room" data-rest="${room.rest}">Start a new room</button>`;
}
function timeUpSheet(room) {
  const r = RESTAURANTS[room.rest], b = bill(room);
  openSheet(`<h2 style="margin-top:0">⏰ Time's up</h2>
    <p class="sub">The order window for ${esc(r.name)} has ended. You have ${rupee(b.items)} of items in your cart and haven't paid yet.</p><br>
    <button class="btn" data-act="checkout" data-id="${room.id}">Continue and place order</button><br><br>
    <button class="btn secondary" data-act="cancel-order" data-id="${room.id}">Cancel my order</button>`);
}

function stepsFor(o) {
  return ["Share paid", "Group order closed", "Restaurant preparing", "Out for delivery", "Delivered at drop point"];
}
function screenOrders() {
  renderTop("", false);
  if (view.screen === "track") return screenTrack(view.param);
  return `<h2>Your orders</h2>` + (state.orders.length ? state.orders.slice().reverse().map(o => `
    <div class="card" data-act="track" data-oid="${o.id}" role="button" tabindex="0"><div class="row"><div><h3>${esc(o.restName)}</h3><p class="sub">${esc(o.block)} · ${rupee(o.total)}</p></div>
      <span class="tag">${o.stage >= 4 ? "Delivered" : "In progress"}</span></div></div>`).join("")
    : `<div class="empty">No orders yet.<br>Join a group order from Home.</div>`);
}
function screenTrack(oid) {
  const o = state.orders.find(x => x.id === oid); renderTop("Order status", true);
  return `<div class="card"><h3>${esc(o.restName)}</h3><p class="sub">${esc(o.items)}<br>Paid ${rupee(o.total)} · drop point: ${esc(o.dropPoint)}</p></div>
    <ul class="timeline">${stepsFor(o).map((s, i) => `<li class="${i <= o.stage ? "done" : ""}">${s}</li>`).join("")}</ul>
    <div class="notice">Demo only: status advances automatically every few seconds to simulate a real order.</div>`;
}

function screenWallet() {
  renderTop("", false);
  const saved = state.orders.reduce((s, o) => s + (o.estSaving || 0), 0);
  const bi = budgetInfo(), bud = bi && bi.amt, spent = bi ? periodSpent(bi.period) : 0, per = bi && bi.period === "week" ? "this week" : "this month";
  const pct = bud ? Math.min(100, spent / bud * 100) : 0;
  const budgetCard = bud
    ? `<div class="card"><div class="row"><h3>${rupee(spent)} of ${rupee(bud)} spent ${per}</h3><button class="btn small secondary" data-act="set-budget">Edit</button></div>
       <div class="progress" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><div style="width:${pct}%;${pct >= 100 ? "background:#d92d20" : pct >= 80 ? "background:#f59f00" : ""}"></div></div>
       <p class="sub">${spent > bud ? `You are ${rupee(spent - bud)} over budget.` : `${rupee(bud - spent)} left.`}${state.settings.budgetAlerts && pct >= 80 && spent <= bud ? " You have used over 80% of your budget." : ""} Only completed demo orders are counted.</p></div>`
    : `<div class="card"><h3>No budget set</h3><p class="sub">Set a weekly or monthly food budget and track it against your orders. Only you can see this.</p><br><button class="btn" data-act="set-budget">Set my budget</button></div>`;
  return `<div class="hero"><p>Buddy credits</p><h1>🪙 ${state.credits}</h1><p>1 credit = ₹1 on eligible orders (demo rule)</p></div>
    <h2>Budget Buddy</h2>${budgetCard}
    <h2>Estimated savings from group orders</h2>
    <div class="card"><h3>${rupee(saved)}</h3><p class="sub">Based on delivery fee shared vs ordering alone, for completed demo orders.</p></div>
    <h2>History</h2>${state.history.length ? state.history.slice().reverse().map(h => `<div class="card row"><div><h3>${esc(h.t)}</h3><p class="sub">${esc(h.d)}</p></div><strong style="color:var(--good)">+${h.c}</strong></div>`).join("") : `<div class="empty">Complete a group order to earn credits.</div>`}
    <p class="footer-note">Reward rules, expiry and abuse limits would be shown here in a real build.</p>`;
}

function screenProfile() {
  renderTop("", false); const s = state.settings;
  return `<div class="card"><div class="row"><div><h3>${esc(state.user.name)}</h3><p class="sub">${esc(state.user.email)}<br>${esc(state.user.college)} · ${esc(state.user.block)}</p></div><span class="tag">Verified student</span></div></div>
    <h2>Privacy & notifications</h2>
    <div class="card">
      <label class="switch">Notify me about nearby group orders<input type="checkbox" data-set="groupAlerts" ${s.groupAlerts ? "checked" : ""}></label>
      <label class="switch">Budget reminders<input type="checkbox" data-set="budgetAlerts" ${s.budgetAlerts ? "checked" : ""}></label>
      <label class="switch">Show my initials in group rooms<input type="checkbox" data-set="showInitials" ${s.showInitials ? "checked" : ""}></label></div>
    <div class="notice">Your room number, live location, order history and spending are never shown to other students.</div>
    <button class="btn secondary" data-act="reset">Reset demo data</button>`;
}

/* ---------- render ---------- */
function render() {
  let html;
  if (!state.user) html = screenWelcome();
  else if (view.screen === "room") html = screenRoom(view.param);
  else if (view.tab === "home") html = screenHome();
  else if (view.tab === "orders") html = screenOrders();
  else if (view.tab === "wallet") html = screenWallet();
  else html = screenProfile();
  if (view.tab === "orders" && view.screen !== "track" && state.user) renderTop("", false);
  const sc = $("#screen").scrollTop;      // keep scroll position so + / - taps don't jump to the top
  $("#screen").innerHTML = html;
  $("#screen").scrollTop = sc;
  renderTabs();
}

/* ---------- actions ---------- */
function checkout(id) {
  const room = getRoom(id), r = RESTAURANTS[room.rest], b = bill(room);
  openSheet(`<h2 style="margin-top:0">Confirm payment</h2>
    <div class="card bill"><div><span>Items</span><span>${rupee(b.items)}</span></div><div><span>Delivery share</span><span>${rupee(b.deliveryShare)}</span></div><div><span>Taxes (est.)</span><span>${rupee(b.tax)}</span></div><div class="total"><span>Total</span><span>${rupee(b.total)}</span></div></div>
    <label class="radio"><input type="radio" name="pay" checked> UPI (demo)</label>
    <label class="radio"><input type="radio" name="pay"> Card (demo)</label>
    <p class="sub">Refund rule: if the room is cancelled before it closes, your full amount is returned. No real payment happens in this prototype.</p><br>
    <button class="btn" data-act="pay" data-id="${id}">Pay ${rupee(b.total)}</button>`);
}
function pay(id) {
  const room = getRoom(id), r = RESTAURANTS[room.rest], b = bill(room);
  const cart = state.carts[id];
  const items = Object.entries(cart).map(([i, q]) => `${q}× ${r.menu.find(m => m.id === i).name}`).join(", ");
  const alone = r.delivery; const estSaving = Math.max(0, alone - b.deliveryShare);
  const o = { id: "o" + Date.now(), roomId: id, restName: r.name, block: room.block, dropPoint: room.dropPoint, items, total: b.total, stage: 0, estSaving, at: Date.now() };
  state.orders.push(o); save(); closeSheet(); toast("Payment successful (demo)");
  go("orders", "track", o.id); simulate(o.id);
}
function simulate(oid) {
  const o = state.orders.find(x => x.id === oid);
  if (!o || o.stage >= 4) return;
  setTimeout(() => {
    o.stage++;
    if (o.stage === 4) { const c = 10; state.credits += c; state.history.push({ t: "Group order completed", d: o.restName, c }); toast("Delivered! +10 credits"); }
    save(); if (view.screen === "track" && view.param === oid) render(); else if (view.tab === "orders" || view.tab === "wallet") render();
    simulate(oid);
  }, 4000);
}

document.addEventListener("click", e => {
  const tabBtn = e.target.closest("[data-tab]");
  if (tabBtn) return go(tabBtn.dataset.tab);
  const el = e.target.closest("[data-act]"); if (!el) return;
  const d = el.dataset;
  switch (d.act) {
    case "back": return go(view.tab === "orders" ? "orders" : "home");
    case "onboard-next": {
      if (view.onboard === 1) {
        const name = $("#f-name").value.trim(), email = $("#f-email").value.trim();
        if (!name || !/^\S+@\S+\.\S+$/.test(email)) return toast("Enter your name and a valid email");
        view.draft = { name, email };
      } else if (view.onboard === 2) { view.draft.college = $("#f-college").value; view.draft.block = $("#f-block").value; }
      view.onboard++; return render();
    }
    case "verify": state.user = { ...view.draft, verified: true }; save(); toast("Verified (simulated)"); return go("home");
    case "filter": view.filter = d.f; return render();
    case "open-deal": {
      const dl = DEALS.find(x => x.id === d.id), r = RESTAURANTS[dl.rest];
      openSheet(`<h2 style="margin-top:0">${esc(dl.title)}</h2>
        <p class="sub">${esc(r.name)} · ${r.dist} km · ${esc(r.cuisine)}</p>
        <div class="card bill" style="margin-top:12px"><div><span>Deal price</span><span>${rupee(dl.price)}</span></div><div><span>Regular price</span><span>${rupee(dl.was)}</span></div><div><span>Estimated saving</span><span>${rupee(dl.was - dl.price)}</span></div></div>
        <div class="notice">${esc(dl.cond)}${dl.sponsored ? " This is a sponsored placement." : ""}</div>
        <button class="btn" data-act="deal-order" data-id="${dl.id}">Order now (just me): ${rupee(dl.price)} + delivery</button>
        <br><br><button class="btn secondary" data-act="deal-go" data-rest="${dl.rest}">Order with my block to share delivery</button>`); return;
    }
    case "deal-order": {
      const dl = DEALS.find(x => x.id === d.id), r = RESTAURANTS[dl.rest];
      const tax = dl.price * 0.05, total = dl.price + r.delivery + tax;
      openSheet(`<h2 style="margin-top:0">Confirm your order</h2>
        <p class="sub">${esc(dl.title)} · ${esc(r.name)}<br>Deliver to: ${esc(state.user.block)}</p>
        <div class="card bill" style="margin-top:12px"><div><span>Deal price</span><span>${rupee(dl.price)}</span></div><div><span>Delivery fee (full, not shared)</span><span>${rupee(r.delivery)}</span></div><div><span>Taxes (est. 5%)</span><span>${rupee(tax)}</span></div><div class="total"><span>You pay</span><span>${rupee(total)}</span></div></div>
        <label class="radio"><input type="radio" name="pay" checked> UPI (demo)</label>
        <label class="radio"><input type="radio" name="pay"> Card (demo)</label>
        <p class="sub">Tip: joining a group order for this restaurant can lower the delivery fee. No real payment happens in this prototype.</p><br>
        <button class="btn" data-act="deal-pay" data-id="${dl.id}">Pay ${rupee(total)}</button>`); return;
    }
    case "deal-pay": {
      const dl = DEALS.find(x => x.id === d.id), r = RESTAURANTS[dl.rest];
      const total = dl.price * 1.05 + r.delivery;
      const o = { id: "o" + Date.now(), roomId: null, restName: r.name, block: state.user.block, dropPoint: "Block gate (default)", items: "1× " + dl.title, total, stage: 0, estSaving: 0, at: Date.now() };
      state.orders.push(o); save(); closeSheet(); toast("Order placed (demo)"); go("orders", "track", o.id); simulate(o.id); return;
    }
    case "deal-go": { closeSheet(); const room = roomForRestaurant(d.rest); return go("home", "room", room.id); }
    case "fresh-room": { const room = roomForRestaurant(d.rest); return go("home", "room", room.id); }
    case "set-budget":
      openSheet(`<h2 style="margin-top:0">Set your budget</h2>
        <div class="field"><label for="b-per">Period</label><select id="b-per"><option value="week" ${(!budgetInfo() || budgetInfo().period === "week") ? "selected" : ""}>Weekly (Mon to Sun)</option><option value="month" ${budgetInfo() && budgetInfo().period === "month" ? "selected" : ""}>Monthly</option></select></div>
        <div class="field"><label for="b-amt">Amount in ₹</label><input id="b-amt" type="number" inputmode="numeric" min="100" max="50000" step="50" value="${budgetInfo() ? budgetInfo().amt : ""}" placeholder="e.g. 800"></div>
        <button class="btn" data-act="save-budget">Save budget</button>
        ${budgetInfo() ? `<br><br><button class="btn secondary" data-act="clear-budget">Remove budget</button>` : ""}`);
      setTimeout(() => { const i = $("#b-amt"); if (i) i.focus(); }, 50); return;
    case "save-budget": {
      const v = Number($("#b-amt").value);
      if (!Number.isFinite(v) || v < 100 || v > 50000) return toast("Enter an amount between ₹100 and ₹50,000");
      state.budget = { amt: Math.round(v), period: $("#b-per").value }; save(); closeSheet(); toast("Budget saved"); return render();
    }
    case "clear-budget": state.budget = null; save(); closeSheet(); return render();
    case "open-room": return go("home", "room", d.id);
    case "qty": {
      const id = d.id, item = d.item, delta = Number(d.delta ?? d.d);
      const cart = state.carts[id] = state.carts[id] || {};
      cart[item] = Math.max(0, (cart[item] || 0) + delta); if (!cart[item]) delete cart[item];
      state.joined[id] = Object.keys(cart).length > 0; save(); return render();
    }
    case "checkout": return checkout(d.id);
    case "cancel-order": {
      state.carts[d.id] = {}; state.joined[d.id] = false; save(); closeSheet();
      toast("Order cancelled. You were not charged"); return go("home");
    }
    case "pay": return pay(d.id);
    case "track": return go("orders", "track", d.oid);
    case "new-room": {
      openSheet(`<h2 style="margin-top:0">Start a group order</h2>
        <div class="field"><label for="n-rest">Restaurant</label><select id="n-rest">${Object.entries(RESTAURANTS).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join("")}</select></div>
        <div class="field"><label for="n-win">Order window</label><select id="n-win"><option value="10">10 minutes</option><option value="20" selected>20 minutes</option><option value="30">30 minutes</option></select></div>
        <button class="btn" data-act="create-room">Open room for ${esc(state.user.block)}</button>`); return;
    }
    case "create-room": {
      const k = $("#n-rest").value, mins = Number($("#n-win").value);
      const room = { id: "c" + Date.now(), rest: k, block: state.user.block, others: 0, othersTotal: 0, min: 300, endsAt: Date.now() + mins * 60000, dropPoint: "Block gate (default)" };
      state.customRooms.push(room); save(); closeSheet(); toast("Room opened. Share it with your block"); return go("home", "room", room.id);
    }
    case "reset": try { localStorage.removeItem(STORE_KEY); } catch (err) {} state = fresh(); view = { tab: "home", screen: null, param: null, onboard: 1, filter: "All" }; return render();
  }
});
document.addEventListener("change", e => {
  const s = e.target.dataset.set; if (s) { state.settings[s] = e.target.checked; save(); }
});
document.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches('[role="button"]')) { e.preventDefault(); e.target.click(); }
});

// countdown ticker (updates text only so inputs/scroll are not disturbed)
setInterval(() => {
  // mock rooms from "other students" renew when they expire; your own rooms close for real
  let expired = false;
  rooms.forEach(r => { if (r.endsAt <= Date.now() && myItemsTotal(r.id) === 0 && !state.orders.some(o => o.roomId === r.id)) r.endsAt = Date.now() + 15 * 60000; });
  if (view.screen === "room") { const rm = getRoom(view.param); if (rm && rm.endsAt <= Date.now() && view.closedShown !== rm.id) { view.closedShown = rm.id; expired = true; } }
  if (expired) { render(); const rm2 = getRoom(view.param); if (rm2 && myItemsTotal(rm2.id) > 0 && !state.orders.some(o => o.roomId === rm2.id)) timeUpSheet(rm2); }
  document.querySelectorAll("[data-count]").forEach(n => { n.textContent = fmtTime(Number(n.dataset.count) - Date.now()); });
}, 1000);

// resume any in-progress simulated orders after reload
state.orders.forEach(o => { if (o.stage < 4) simulate(o.id); });
render();
