const $ = s => document.querySelector(s);
const inr = n => '₹' + n;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FREE_ABOVE = 499, FEE = 29;
let token = localStorage.getItem('token'), user = JSON.parse(localStorage.getItem('user') || 'null');
let cart = JSON.parse(localStorage.getItem('cart') || '[]');
let vegOnly = false, query = '';

async function api(path, opts = {}) {
  const r = await fetch('/api' + path, { ...opts, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: opts.body && JSON.stringify(opts.body) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || 'Something went wrong.');
  return d;
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); }
function saveCart() { localStorage.setItem('cart', JSON.stringify(cart)); $('#cartCount').textContent = cart.reduce((s, i) => s + i.qty, 0); renderDrawer(); }
function setUser(t, u) { token = t; user = u; t ? (localStorage.setItem('token', t), localStorage.setItem('user', JSON.stringify(u))) : (localStorage.removeItem('token'), localStorage.removeItem('user')); $('#authBtn').textContent = u ? 'Log out' : 'Log in'; }

async function home() {
  const brands = await api('/brands?q=' + encodeURIComponent(query));
  const list = brands.filter(b => !vegOnly || b.hasVeg);
  $('#view').innerHTML = `
    <section class="hero"><h1>Six kitchens. One delivery.</h1><p>Order biryani, pizza and dessert from different brands in a single cart.</p></section>
    <div class="filters"><button class="chip" aria-pressed="${vegOnly}" id="vegChip">Has veg options</button></div>
    ${list.length ? `<div class="grid">${list.map(b => `
      <a class="brand" href="#/brand/${b.id}">
        <div class="art" style="background:${b.color}22">${b.emoji}</div>
        <div class="info"><h3>${esc(b.name)}</h3><div class="meta">${esc(b.cuisine)}</div>
        <div class="meta"><span class="rating">★ ${b.rating}</span> · ${b.eta} min</div></div></a>`).join('')}</div>`
      : `<p class="empty">No kitchens match “${esc(query)}”. Try a dish or cuisine instead.</p>`}`;
  $('#vegChip').onclick = () => { vegOnly = !vegOnly; home(); };
}
async function brand(id) {
  const b = await api('/brands/' + id);
  const items = b.menu.filter(i => !vegOnly || i.veg);
  $('#view').innerHTML = `<a class="back" href="#/">‹ All kitchens</a>
    <div class="bhead" style="background:${b.color}"><h2>${b.emoji} ${esc(b.name)}</h2><div>${esc(b.cuisine)} · ★ ${b.rating} · ${b.eta} min</div></div>
    ${items.map(i => `<div class="item"><div><span class="dot ${i.veg ? '' : 'nv'}" title="${i.veg ? 'Veg' : 'Non-veg'}"></span><strong>${esc(i.name)}</strong>
      <div class="meta">${esc(i.desc)}</div><div>${inr(i.price)}</div></div>
      <button data-add="${i.id}">Add to cart</button></div>`).join('')}`;
  document.querySelectorAll('[data-add]').forEach(btn => btn.onclick = () => {
    const i = b.menu.find(x => x.id === btn.dataset.add);
    const ex = cart.find(c => c.itemId === i.id);
    ex ? ex.qty++ : cart.push({ brandId: b.id, brand: b.name, itemId: i.id, name: i.name, price: i.price, qty: 1 });
    saveCart(); toast(i.name + ' added to cart');
  });
}
async function orders() {
  if (!user) { $('#view').innerHTML = '<p class="empty">Log in to see your orders.</p>'; return openAuth(); }
  const list = await api('/orders');
  $('#view').innerHTML = `<h2>Your orders</h2>` + (list.length ? list.map(o => `
    <div class="order"><div class="sum"><strong>#${o.id}</strong><span class="badge">${o.status}</span></div>
    <div class="meta">${new Date(o.createdAt).toLocaleString()}</div>
    ${o.lines.map(l => `<div>${l.qty} × ${esc(l.name)} <span class="meta">(${esc(l.brand)})</span></div>`).join('')}
    <div class="sum t"><span>Total</span><span>${inr(o.total)}</span></div></div>`).join('')
    : '<p class="empty">No orders yet. Pick a kitchen and place your first one.</p>');
}
function route() {
  const [, p, id] = location.hash.split('/');
  (p === 'brand' ? brand(id) : p === 'orders' ? orders() : home()).catch(e => toast(e.message));
}

function totals() { const s = cart.reduce((a, i) => a + i.price * i.qty, 0); const d = !s || s >= FREE_ABOVE ? 0 : FEE; return { s, d, t: s + d }; }
function renderDrawer() {
  const { s, d, t } = totals();
  $('#drawer').innerHTML = `<div class="sum"><h2 style="margin:0">Your cart</h2><button class="ghost" id="closeCart">Close</button></div>
  ${cart.length ? cart.map(i => `<div class="row"><div><strong>${esc(i.name)}</strong><div class="meta">${esc(i.brand)} · ${inr(i.price)}</div></div>
    <div class="qty"><button data-d="-1" data-id="${i.itemId}">−</button>${i.qty}<button data-d="1" data-id="${i.itemId}">+</button></div></div>`).join('') + `
    <div class="sum"><span>Subtotal</span><span>${inr(s)}</span></div>
    <div class="sum"><span>Delivery</span><span>${d ? inr(d) : 'Free'}</span></div>
    <div class="sum t"><span>Total</span><span>${inr(t)}</span></div>
    <label for="addr">Delivery address</label><textarea id="addr" rows="3" placeholder="House no, street, area, pincode"></textarea>
    <div class="err" id="cartErr"></div><button class="wide" id="placeBtn">Place order · pay on delivery</button>`
    : '<p class="empty">Your cart is empty. Add something from any kitchen.</p>'}`;
  $('#closeCart').onclick = () => toggleCart(false);
  document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
    const it = cart.find(c => c.itemId === b.dataset.id); it.qty += +b.dataset.d;
    cart = cart.filter(c => c.qty > 0); saveCart();
  });
  const pb = $('#placeBtn'); if (pb) pb.onclick = placeOrder;
}
function toggleCart(open) { $('#drawer').classList.toggle('open', open); $('#drawer').setAttribute('aria-hidden', !open); }
async function placeOrder() {
  if (!user) { toggleCart(false); return openAuth(); }
  try {
    const o = await api('/orders', { method: 'POST', body: { items: cart.map(({ brandId, itemId, qty }) => ({ brandId, itemId, qty })), address: $('#addr').value } });
    cart = []; saveCart(); toggleCart(false); toast('Order #' + o.id + ' placed'); location.hash = '#/orders'; route();
  } catch (e) { $('#cartErr').textContent = e.message; }
}

function openAuth(mode = 'login') {
  const su = mode === 'signup', d = $('#authDlg');
  d.innerHTML = `<h2 style="margin-top:0">${su ? 'Create account' : 'Log in'}</h2>
    ${su ? '<label>Name<input id="aName" autocomplete="name"></label>' : ''}
    <label>Email<input id="aEmail" type="email" autocomplete="email"></label>
    <label>Password<input id="aPass" type="password" autocomplete="${su ? 'new-password' : 'current-password'}"></label>
    <div class="err" id="aErr"></div>
    <button class="wide" id="aGo">${su ? 'Create account' : 'Log in'}</button>
    <p class="meta"><a href="#" id="aSwap">${su ? 'Already have an account? Log in' : 'New here? Create an account'}</a></p>`;
  $('#aSwap').onclick = e => { e.preventDefault(); openAuth(su ? 'login' : 'signup'); };
  $('#aGo').onclick = async () => {
    try {
      const r = await api('/auth/' + mode, { method: 'POST', body: { name: su ? $('#aName').value : undefined, email: $('#aEmail').value, password: $('#aPass').value } });
      setUser(r.token, r.user); d.close(); toast('Welcome, ' + r.user.name); route();
    } catch (e) { $('#aErr').textContent = e.message; }
  };
  if (!d.open) d.showModal();
}

$('#authBtn').onclick = () => user ? (setUser(null, null), toast('Logged out'), route()) : openAuth();
$('#cartBtn').onclick = () => toggleCart(true);
let tm; $('#search').oninput = e => { clearTimeout(tm); tm = setTimeout(() => { query = e.target.value; location.hash = '#/'; route(); }, 250); };
window.onhashchange = route;
setUser(token, user); saveCart(); route();
