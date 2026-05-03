# 🛒 FreshCart — Grocery Selling Application

A premium online grocery shopping app built by a coordinated team of 4 AI agents.

## Features

- **Product Catalog** — Browse 32+ grocery items across 6 categories
- **Search & Filter** — Real-time search and category filtering
- **Shopping Cart** — Add/remove items, adjust quantities, live totals
- **Checkout & Orders** — Complete order form with validation and confirmation
- **Responsive Design** — Works beautifully on desktop and mobile
- **Dark Mode UI** — Premium glassmorphism design with smooth animations

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js + Express.js |
| Frontend | Vanilla HTML / CSS / JavaScript |
| Data | In-memory (JSON) |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# 3. Open in browser
# http://localhost:3000
```

## Project Structure

```
├── server.js              # Express server
├── data/
│   └── products.json      # 32 grocery products
├── routes/
│   ├── products.js        # Product API
│   ├── cart.js            # Cart API
│   └── orders.js          # Order API
├── public/
│   ├── index.html         # SPA shell
│   ├── css/styles.css     # Premium dark theme
│   └── js/
│       ├── api.js         # API client
│       ├── app.js         # Main controller
│       ├── products.js    # Product grid
│       ├── cart.js        # Cart drawer
│       └── checkout.js    # Checkout & orders
└── package.json
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/products | List products (?category=, ?search=) |
| GET | /api/products/:id | Get single product |
| GET | /api/categories | List categories |
| GET | /api/cart | Get cart with totals |
| POST | /api/cart | Add item { productId, quantity } |
| PUT | /api/cart/:productId | Update quantity { quantity } |
| DELETE | /api/cart/:productId | Remove item |
| DELETE | /api/cart | Clear cart |
| POST | /api/orders | Place order { customer } |
| GET | /api/orders | List orders |
| GET | /api/orders/:id | Get order |

## Built By

4 AI Agents working in coordination:
1. **Planner** — Requirements, data models, API design
2. **Backend Developer** — Express server, routes, data
3. **Frontend Developer** — UI, styling, interactions
4. **Integrator** — Connection, testing, deployment
