const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'data'), file = path.join(dir, 'db.json');
const seed = require('./seed');
fs.mkdirSync(dir, { recursive: true });
if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify({ brands: seed.brands, users: [], orders: [] }, null, 2));
let data = JSON.parse(fs.readFileSync(file, 'utf8'));
const save = () => fs.writeFileSync(file, JSON.stringify(data, null, 2));
module.exports = { get data() { return data; }, save };
