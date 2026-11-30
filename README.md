# EatSure — EatSure-style multi-brand food ordering app

Full-stack project: Node.js + Express REST API, JWT auth, JSON-file database, vanilla JS frontend served by the same server.

## Run
```bash
npm install
cp .env.example .env     # set JWT_SECRET
npm start                # http://localhost:3000
```

## Features
- Browse 6 cloud-kitchen brands, search by brand / cuisine / dish, veg filter
- Brand menus with veg / non-veg markers
- Single cart across multiple brands, free delivery above ₹499
- Signup / login (bcrypt + JWT), order placement (prices recomputed on the server), order history

## API
| Method | Route | Auth |
|---|---|---|
| POST | /api/auth/signup, /api/auth/login | – |
| GET | /api/brands?q= , /api/brands/:id | – |
| POST | /api/orders | yes |
| GET | /api/orders | yes |

## Structure
```
server/  index.js (routes) · db.js (JSON store) · seed.js (brands & menus)
public/  index.html · styles.css · app.js
```
Data is stored in `server/data/db.json` (created on first run). To scale up, swap `db.js` for MongoDB/PostgreSQL.
