require('dotenv').config();
const express = require('express'), cors = require('cors'), path = require('path');
const bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken'), crypto = require('crypto');
const db = require('./db');
const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const DELIVERY_FEE = 29, FREE_ABOVE = 499;
const app = express();
app.use(cors()); app.use(express.json());

const sign = u => jwt.sign({ id: u.id }, SECRET, { expiresIn: '7d' });
const pub = u => ({ id: u.id, name: u.name, email: u.email });
function auth(req, res, next) {
  try {
    const t = (req.headers.authorization || '').replace('Bearer ', '');
    const { id } = jwt.verify(t, SECRET);
    req.user = db.data.users.find(u => u.id === id);
    if (!req.user) throw 0;
    next();
  } catch { res.status(401).json({ error: 'Please log in to continue.' }); }
}

app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ error: 'Enter your name, email and a password of 6+ characters.' });
  if (db.data.users.some(u => u.email === email.toLowerCase()))
    return res.status(409).json({ error: 'An account with this email already exists.' });
  const u = { id: crypto.randomUUID(), name, email: email.toLowerCase(), hash: await bcrypt.hash(password, 10) };
  db.data.users.push(u); db.save();
  res.json({ token: sign(u), user: pub(u) });
});
app.post('/api/auth/login', async (req, res) => {
  const { email = '', password = '' } = req.body || {};
  const u = db.data.users.find(x => x.email === email.toLowerCase());
  if (!u || !(await bcrypt.compare(password, u.hash)))
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  res.json({ token: sign(u), user: pub(u) });
});
app.get('/api/me', auth, (req, res) => res.json(pub(req.user)));

app.get('/api/brands', (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  res.json(db.data.brands
    .filter(b => !q || (b.name + b.cuisine).toLowerCase().includes(q) || b.menu.some(i => i.name.toLowerCase().includes(q)))
    .map(({ menu, ...b }) => ({ ...b, hasVeg: menu.some(i => i.veg) })));
});
app.get('/api/brands/:id', (req, res) => {
  const b = db.data.brands.find(x => x.id === req.params.id);
  b ? res.json(b) : res.status(404).json({ error: 'Brand not found.' });
});

app.post('/api/orders', auth, (req, res) => {
  const { items, address, payment = 'cod' } = req.body || {};
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'Your cart is empty.' });
  if (!address || address.trim().length < 8) return res.status(400).json({ error: 'Enter a full delivery address.' });
  const lines = [];
  for (const { brandId, itemId, qty } of items) {
    const b = db.data.brands.find(x => x.id === brandId);
    const it = b && b.menu.find(x => x.id === itemId);
    if (!it || !(qty > 0 && qty <= 20)) return res.status(400).json({ error: 'A cart item is no longer available.' });
    lines.push({ brandId, brand: b.name, itemId, name: it.name, price: it.price, qty });
  }
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const delivery = subtotal >= FREE_ABOVE ? 0 : DELIVERY_FEE;
  const order = { id: 'ES' + Date.now().toString(36).toUpperCase(), userId: req.user.id, lines, subtotal, delivery,
    total: subtotal + delivery, address: address.trim(), payment, status: 'Placed', createdAt: new Date().toISOString() };
  db.data.orders.push(order); db.save();
  res.status(201).json(order);
});
app.get('/api/orders', auth, (req, res) =>
  res.json(db.data.orders.filter(o => o.userId === req.user.id).reverse()));

app.use(express.static(path.join(__dirname, '..', 'public')));
app.listen(process.env.PORT || 3000, () => console.log('EatSure running on http://localhost:' + (process.env.PORT || 3000)));
