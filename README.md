# The General Ledger — Simple E-commerce Store

A basic e-commerce site: product listings, product details, shopping cart,
user registration/login, and order processing. Backend is Express.js + MongoDB
(Mongoose). Frontend is plain HTML/CSS/JavaScript (no framework, no build step).

## Features

- **Product listings** — grid view with search and category filter (`/`)
- **Product details page** — full description, stock level, quantity picker (`/product.html?id=...`)
- **Shopping cart** — persisted in the browser (`localStorage`), quantity edit / remove (`/cart.html`)
- **User registration/login** — JWT-based auth, passwords hashed with bcrypt (`/register.html`, `/login.html`)
- **Order processing** — checkout creates an order, atomically decrements product stock,
  and rolls back stock changes if something fails mid-order
- **Order history** — logged-in users can view past orders (`/orders.html`)

## Project structure

```
ecommerce-app/
├── server.js              # Express app entry point
├── config/db.js           # MongoDB connection
├── models/                # Mongoose schemas: User, Product, Order
├── middleware/auth.js     # JWT verification middleware
├── routes/                # /api/auth, /api/products, /api/orders
├── seed/seedProducts.js   # Populates sample products
└── public/                # Static frontend (HTML/CSS/JS)
```

## Prerequisites

- Node.js 18+
- A running MongoDB instance — either:
  - Local MongoDB (`mongod` running on `localhost:27017`), or
  - A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (get a connection string)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create your environment file:
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and set:
   - `MONGO_URI` — your MongoDB connection string
   - `JWT_SECRET` — any long random string
   - `PORT` — defaults to 3000

3. Seed the database with sample products:
   ```bash
   npm run seed
   ```

4. Start the server:
   ```bash
   npm start
   ```
   (or `npm run dev` if you want auto-restart via nodemon)

5. Open your browser at `http://localhost:3000`

## API overview

| Method | Route                     | Auth required | Description                       |
|--------|---------------------------|:--------------:|-----------------------------------|
| POST   | `/api/auth/register`      | No             | Create an account                 |
| POST   | `/api/auth/login`         | No             | Log in, returns a JWT             |
| GET    | `/api/auth/me`            | Yes            | Get the current logged-in user    |
| GET    | `/api/products`           | No             | List products (`?search=&category=`) |
| GET    | `/api/products/categories`| No            | List distinct categories          |
| GET    | `/api/products/:id`       | No             | Get one product                   |
| POST   | `/api/products`           | No             | Create a product (demo/testing)   |
| POST   | `/api/orders`              | Yes            | Place an order from cart items    |
| GET    | `/api/orders/my`           | Yes            | Get the logged-in user's orders   |
| GET    | `/api/orders/:id`           | Yes            | Get a single order (must be owner) |

Authenticated requests need an `Authorization: Bearer <token>` header. The
frontend handles this automatically once you log in (token is stored in
`localStorage`).

## Notes on design choices

- **Cart storage**: the cart lives in the browser's `localStorage`, not the
  database. This keeps guest browsing simple — you can add items before
  registering, and only need an account at actual checkout.
- **Stock handling**: instead of a multi-document MongoDB transaction (which
  requires a replica set), stock is decremented with an atomic
  `findOneAndUpdate` guarded by `stock >= quantity`, with manual rollback if
  a later item in the same order fails. This means it works out of the box
  against a single standalone `mongod`.
- **Passwords** are hashed with bcrypt before storage; the password field is
  stripped from every JSON response via a Mongoose `toJSON` transform.

## Extending this project

Ideas if you want to keep building:
- Add an admin dashboard for managing products and order statuses
- Add pagination to the product listing
- Add product reviews/ratings
- Add a payment provider integration (Stripe, etc.) at checkout
- Move the cart server-side so it persists across devices for logged-in users
