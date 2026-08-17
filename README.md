# AVANZO — Heavyweight Streetwear Archives

> Full-stack e-commerce platform built with Node.js, Express & vanilla JavaScript. Inspired by [Jnorss](https://www.jnorss.in/).

![AVANZO Streetwear](https://img.shields.io/badge/AVANZO-STREETWEAR-E11D2E?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyAyMGgxOEwxMiAyeiIvPjwvc3ZnPg==)

## ⚡ Features

### 🛍️ Customer Storefront
- Brutalist streetwear UI with continuous marquee ticker
- 4:5 aspect ratio product cards with hover image swap
- Product Detail Modal with multi-angle gallery, size guide, pincode delivery estimator
- Slide-over Cart Drawer with free shipping progress bar & discount coupons
- Multi-step checkout (Contact → Payment → Confirmation)
- Live Order Tracking with 4-stage fulfillment timeline
- VIP Newsletter signup with instant ₹200 discount

### 🔧 Admin Control Center (`/ladkilekebhagofiradminbanoge`)
- Executive Dashboard with live KPI counters (Revenue, Orders, AOV, Subscribers)
- Full Product CRUD (Add / Edit / Delete drops)
- Order Management with 1-click status transitions & printable packing slips
- Discount Coupon Manager (create / deactivate promo codes)
- VIP Subscriber database with CSV export
- Live Storefront Controls (marquee text, free shipping threshold, vault status)

### 📦 Backend API
- RESTful Express.js API with session management
- SQLite database with automatic JSON fallback
- Product catalog with category filtering, wash filters, and sorting
- Cart operations with ₹1,999 free shipping threshold
- Order checkout with unique Order ID generation (`AVZ-2026-XXXXXX`)
- Admin authentication with security key

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm start

# Visit the store
open http://localhost:3000

# Visit the admin panel
open http://localhost:3000/ladkilekebhagofiradminbanoge
# Login PIN: absalejelljaoge
```

## 📁 Project Structure

```
avanzo/
├── server/
│   ├── app.js              # Express server entry point
│   ├── db.js               # Database layer (SQLite + JSON fallback)
│   ├── seed.js             # Product catalog seed data
│   └── routes/
│       ├── products.js     # Product catalog API
│       ├── cart.js          # Cart operations API
│       ├── orders.js        # Checkout & order tracking API
│       ├── wishlist.js      # Wishlist toggle API
│       ├── newsletter.js    # Newsletter subscription API
│       └── admin.js         # Admin Control Center API
├── public/
│   ├── admin.html          # Admin Panel UI
│   ├── admin.js            # Admin client engine
│   ├── app.js              # Storefront client engine
│   └── assets/images/      # Product photographs
├── index.html              # Storefront UI
├── package.json
├── render.yaml             # Render.com deploy config
└── .gitignore
```

## 🎟️ Default Coupon Codes

| Code | Discount | Min Order |
|------|----------|-----------|
| `AVANZO10` | 10% off | No minimum |
| `DROP500` | ₹500 flat off | ₹2,000+ |
| `FREESHIP` | Free shipping | No minimum |
| `SYNDICATE200` | ₹200 flat off | ₹999+ |

## 🧪 Testing

```bash
# Run integration tests (29 tests)
npm test

# Run E2E verification (32 checks)
npm run verify
```

## 🌐 Deploy to Render (Free)

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Render auto-detects `render.yaml` and deploys!

---

**Built with 🔥 by AVANZO**
