# ShopEZ — Full-Stack E-Commerce Platform

ShopEZ is a full-stack e-commerce web application built with the MERN stack (MongoDB, Express.js, React, Node.js). It supports a complete customer shopping experience — from browsing products to placing and tracking orders — alongside a dedicated admin panel for managing users, products, categories, and orders.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Seeding the Database](#seeding-the-database)
  - [Running the Application](#running-the-application)
- [Available Scripts](#available-scripts)
- [API Reference](#api-reference)
- [Pages & Routes](#pages--routes)
- [Authentication & Authorization](#authentication--authorization)
- [Database Models](#database-models)
- [Default Login Credentials](#default-login-credentials)

---

## Features

### Customer
- Register and log in with a secure account
- Browse the product catalog with search and category filtering
- View detailed product pages
- Add items to cart, update quantities, and remove items
- Place orders with a shipping address via checkout
- View full order history with order status tracking
- Personal dashboard with account overview

### Admin Panel
- Dedicated sidebar-based admin interface (separate from customer UI)
- Manage categories — create, edit, delete
- Manage products — create, edit, soft-delete, toggle visibility
- Manage orders — view all customer orders, update order status
- Manage users — create, edit, assign roles (customer/admin), deactivate/restore accounts

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Frontend | React | 19.x |
| Routing | React Router DOM | 7.x |
| Build Tool | Vite | 8.x |
| HTTP Client | Axios | 1.x |
| State Management | React Context API | Native |
| Backend | Express.js | 5.x |
| Database | MongoDB (Atlas) | Cloud |
| ODM | Mongoose | 9.x |
| Authentication | JSON Web Tokens (JWT) | 9.x |
| Password Hashing | bcryptjs | 3.x |
| Dev Runner | Nodemon | 3.x |
| Concurrent Dev | concurrently | 9.x |

---

## Project Structure

```
shopez/
├── client/                        # React frontend (Vite)
│   ├── public/                    # Static assets
│   └── src/
│       ├── api/                   # Axios API service functions
│       │   ├── auth.js            # Login, register, me
│       │   ├── cart.js            # Cart operations
│       │   ├── categories.js      # Category CRUD
│       │   ├── http.js            # Axios instance with JWT interceptor
│       │   ├── orders.js          # Order operations
│       │   ├── products.js        # Product operations
│       │   └── users.js           # Admin user management
│       ├── components/            # Reusable UI components
│       │   ├── AdminLayout.jsx    # Admin sidebar shell
│       │   ├── AdminNav.jsx       # Admin navigation
│       │   ├── AppLayout.jsx      # Main site header + outlet
│       │   ├── AuthForm.jsx       # Shared login/register form
│       │   ├── OrderStatusTracker.jsx
│       │   ├── ProductCard.jsx    # Catalog product card
│       │   └── ProtectedRoute.jsx # Route auth guard
│       ├── context/
│       │   ├── AuthContext.jsx    # User auth state (JWT, user)
│       │   └── CartContext.jsx    # Cart state (items, totals)
│       ├── pages/                 # One file per route
│       │   ├── AdminCategoriesPage.jsx
│       │   ├── AdminOrdersPage.jsx
│       │   ├── AdminProductsPage.jsx
│       │   ├── AdminUsersPage.jsx
│       │   ├── CartPage.jsx
│       │   ├── CatalogPage.jsx
│       │   ├── CheckoutPage.jsx
│       │   ├── DashboardPage.jsx
│       │   ├── HomePage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── MyOrdersPage.jsx
│       │   ├── OrderDetailPage.jsx
│       │   ├── ProductDetailPage.jsx
│       │   └── RegisterPage.jsx
│       ├── utils/
│       │   └── format.js          # Currency and date helpers
│       ├── App.jsx                # Route definitions
│       ├── main.jsx               # App entry point with providers
│       └── styles.css             # Global stylesheet
│
├── server/                        # Express backend
│   └── src/
│       ├── config/
│       │   └── database.js        # MongoDB connection
│       ├── controllers/           # Request handlers (business logic)
│       │   ├── authController.js
│       │   ├── cartController.js
│       │   ├── categoryController.js
│       │   ├── orderController.js
│       │   ├── productController.js
│       │   └── userController.js
│       ├── middleware/
│       │   ├── authMiddleware.js  # JWT protect + adminOnly
│       │   └── errorMiddleware.js # 404 + global error handler
│       ├── models/                # Mongoose schemas
│       │   ├── Cart.js
│       │   ├── Category.js
│       │   ├── Order.js
│       │   ├── Product.js
│       │   └── User.js
│       ├── routes/                # Express routers
│       │   ├── authRoutes.js
│       │   ├── cartRoutes.js
│       │   ├── categoryRoutes.js
│       │   ├── orderRoutes.js
│       │   ├── productRoutes.js
│       │   └── userRoutes.js
│       ├── seed/                  # One-time DB population scripts
│       │   ├── admin.js           # Create admin user
│       │   ├── customer.js        # Create sample customer
│       │   ├── sampleData.js      # Seed categories and products
│       │   └── fixDuplicates.js   # Remove duplicate records
│       ├── utils/
│       │   ├── asyncHandler.js    # Async error wrapper
│       │   ├── cartTotals.js      # Cart total calculations
│       │   └── generateToken.js   # JWT generation
│       ├── app.js                 # Express app setup + route mounting
│       └── server.js              # Server entry point
│
├── package.json                   # Root workspace scripts
└── README.md
```

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- **Node.js** v18 or higher — [Download](https://nodejs.org/)
- **npm** v9 or higher (comes with Node.js)
- A **MongoDB Atlas** account (free tier is sufficient) — [Sign up](https://www.mongodb.com/atlas)

You can verify your Node and npm versions:

```bash
node -v
npm -v
```

---

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-username/shopez.git
cd shopez
```

**2. Install all dependencies** (root + client + server)

```bash
npm run install:all
```

This runs `npm install` in the root, `client/`, and `server/` directories.

Alternatively, install them individually:

```bash
npm install
cd client && npm install
cd ../server && npm install
```

---

### Environment Variables

#### Server — `server/.env`

Copy the example file and fill in your values:

```bash
cp server/.env.example server/.env
```

Open `server/.env` and set the following:

```env
# Server port
PORT=5000

# MongoDB Atlas connection string
# Replace <username>, <password>, and <cluster> with your Atlas details
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/shopez?retryWrites=true&w=majority

# JWT secret — use a long random string in production
JWT_SECRET=replace-with-a-long-random-secret

# JWT expiry
JWT_EXPIRES_IN=7d

# Allowed frontend origin (for CORS)
CLIENT_ORIGIN=http://localhost:5173

# Admin seed credentials
ADMIN_NAME=ShopEZ Admin
ADMIN_EMAIL=admin@shopez.com
ADMIN_PASSWORD=Admin@12345

# Customer seed credentials
CUSTOMER_NAME=John Doe
CUSTOMER_EMAIL=customer@shopez.com
CUSTOMER_PASSWORD=Customer@123
```

#### Client — `client/.env`

Only needed if your API runs on a different port:

```bash
cp client/.env.example client/.env
```

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

### Seeding the Database

Before logging in, seed the database with an admin account, a sample customer, and some product data. Run these commands from the **project root**:

**1. Create the admin user**

```bash
npm --prefix server run seed:admin
```

Creates a user with `role: admin` using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `server/.env`.

**2. Create a sample customer**

```bash
npm --prefix server run seed:customer
```

Creates a regular customer account using `CUSTOMER_EMAIL` and `CUSTOMER_PASSWORD`.

**3. Seed sample categories and products**

```bash
npm --prefix server run seed:sample
```

Populates the database with example categories (Electronics, Fashion, Home & Kitchen, etc.) and products with images, prices, and descriptions.

---

### Running the Application

**Development mode — both servers at once:**

```bash
npm run dev
```

This starts both the backend on port `5000` and the frontend on port `5173` concurrently.

**Run servers separately:**

```bash
# Terminal 1 — Backend
npm run server

# Terminal 2 — Frontend
npm run client
```

Once running, open your browser and visit:

- **Frontend:** `http://localhost:5173`
- **Backend health check:** `http://localhost:5000/api/health`

---

## Available Scripts

### Root (`package.json`)

| Script | Description |
|---|---|
| `npm run dev` | Start both client and server concurrently |
| `npm run client` | Start only the React frontend (Vite dev server) |
| `npm run server` | Start only the Express backend (nodemon) |
| `npm run build` | Build the React app for production |
| `npm run install:all` | Install dependencies for root, client, and server |

### Server (`server/package.json`)

| Script | Description |
|---|---|
| `npm run dev` | Start with nodemon (auto-restarts on file changes) |
| `npm start` | Start without nodemon (production use) |
| `npm run seed:admin` | Create or update admin user from `.env` |
| `npm run seed:customer` | Create or update sample customer from `.env` |
| `npm run seed:sample` | Seed categories and products into the database |

### Client (`client/package.json`)

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server on port 5173 |
| `npm run build` | Build optimized production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |

---

## API Reference

All API routes are prefixed with `/api`.

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check if the server is running |

### Auth — `/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | Public | Create a new customer account |
| POST | `/login` | Public | Login and receive a JWT token |
| GET | `/me` | Protected | Get the current logged-in user |

### Categories — `/api/categories`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | Public | List all active categories |
| GET | `/admin` | Admin | List all categories including inactive |
| POST | `/` | Admin | Create a new category |
| PUT | `/:id` | Admin | Update a category |
| DELETE | `/:id` | Admin | Delete a category |

### Products — `/api/products`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | Public | List active products (supports search, filter, pagination) |
| GET | `/admin` | Admin | List all products including inactive |
| GET | `/:id` | Public | Get a single product by ID |
| POST | `/` | Admin | Create a new product |
| PUT | `/:id` | Admin | Update a product |
| DELETE | `/:id` | Admin | Soft-delete a product |

### Cart — `/api/cart`

All cart routes require a valid JWT token.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Get the current user's cart |
| POST | `/items` | Add an item to the cart |
| PATCH | `/items/:productId` | Update quantity of a cart item |
| DELETE | `/items/:productId` | Remove a specific item from cart |
| DELETE | `/` | Clear the entire cart |

### Orders — `/api/orders`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/` | Protected | Create a new order from cart |
| GET | `/my` | Protected | Get the current user's orders |
| GET | `/:id` | Protected | Get a single order by ID |
| GET | `/admin/all` | Admin | Get all orders from all customers |
| PATCH | `/:id/status` | Admin | Update the status of an order |

### Users — `/api/admin/users`

All user management routes are admin-only.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | List all users |
| POST | `/` | Create a new user |
| PUT | `/:id` | Update user details (name, email, role, password) |
| DELETE | `/:id` | Deactivate a user (soft delete) |

---

## Pages & Routes

### Customer Routes

| Path | Access | Page | Description |
|---|---|---|---|
| `/` | Public | HomePage | Landing page with hero and feature overview |
| `/login` | Public | LoginPage | Sign in to an existing account |
| `/register` | Public | RegisterPage | Create a new account |
| `/catalog` | Protected | CatalogPage | Browse and search the product catalog |
| `/products/:id` | Protected | ProductDetailPage | View product details and add to cart |
| `/dashboard` | Protected | DashboardPage | User account overview |
| `/cart` | Protected | CartPage | View and manage the shopping cart |
| `/checkout` | Protected | CheckoutPage | Enter shipping info and place order |
| `/orders` | Protected | MyOrdersPage | View all past and current orders |
| `/orders/:id` | Protected | OrderDetailPage | View a single order with status tracking |

### Admin Routes

All admin routes require an account with `role: admin`.

| Path | Page | Description |
|---|---|---|
| `/admin` | — | Redirects to `/admin/categories` |
| `/admin/categories` | AdminCategoriesPage | Add, edit, and delete categories |
| `/admin/products` | AdminProductsPage | Add, edit, and manage product inventory |
| `/admin/orders` | AdminOrdersPage | View all orders and update their status |
| `/admin/users` | AdminUsersPage | Manage user accounts and roles |

---

## Authentication & Authorization

ShopEZ uses **JWT (JSON Web Token)** based authentication.

### How It Works

1. The user submits their email and password to `POST /api/auth/login`.
2. The server validates credentials — passwords are compared using bcryptjs.
3. On success, the server returns a signed JWT and the user object.
4. The frontend stores the token in `AuthContext` and in `localStorage`.
5. Every subsequent API request includes the token in the `Authorization: Bearer <token>` header, automatically attached by an Axios request interceptor.
6. The `protect` middleware on the server verifies the token on every protected route and attaches the decoded user to `req.user`.
7. The `adminOnly` middleware checks `req.user.role === 'admin'` for admin-only endpoints.

### Frontend Route Guards

The `ProtectedRoute` component wraps any route that requires login. It reads from `AuthContext` and redirects unauthenticated users to `/login`. For admin-only routes, it additionally checks `user.role === 'admin'` and redirects regular customers away.

---

## Database Models

### User

| Field | Type | Notes |
|---|---|---|
| `name` | String | Required |
| `email` | String | Required, unique, lowercase |
| `password` | String | Required, hashed with bcrypt on save |
| `role` | String | `customer` or `admin`, default `customer` |
| `isActive` | Boolean | Default `true` — set to `false` to deactivate |
| `createdAt` | Date | Auto-managed by Mongoose timestamps |

### Category

| Field | Type | Notes |
|---|---|---|
| `categoryName` | String | Required, unique |
| `isActive` | Boolean | Default `true` |
| `createdAt` | Date | Auto-managed |

### Product

| Field | Type | Notes |
|---|---|---|
| `name` | String | Required |
| `categoryId` | ObjectId | Reference to Category |
| `price` | Number | Required |
| `stock` | Number | Default `0` |
| `description` | String | Optional |
| `imageUrl` | String | Optional |
| `isActive` | Boolean | Default `true` (soft delete sets to `false`) |
| `createdAt` | Date | Auto-managed |

### Order

| Field | Type | Notes |
|---|---|---|
| `userId` | ObjectId | Reference to User |
| `products` | Array | Each item: productId, name, price, quantity |
| `shippingAddress` | Object | street, city, state, zip, country |
| `totalAmount` | Number | Calculated at order creation |
| `status` | String | `pending`, `confirmed`, `shipped`, `delivered`, `cancelled` |
| `createdAt` | Date | Auto-managed |

### Cart

| Field | Type | Notes |
|---|---|---|
| `userId` | ObjectId | Reference to User (unique — one cart per user) |
| `items` | Array | Each item: productId reference + quantity |
| `totalAmount` | Number | Calculated field |
| `totalItems` | Number | Calculated field |
| `updatedAt` | Date | TTL index — cart auto-deletes after 30 days of inactivity |

---

## Default Login Credentials

These are created by the seed scripts. Do **not** use these credentials in production — change them in `server/.env` before deploying.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@shopez.com` | `Admin@12345` |
| Customer | `customer@shopez.com` | `Customer@123` |

To (re)create the admin account:

```bash
npm --prefix server run seed:admin
```

To (re)create the sample customer:

```bash
npm --prefix server run seed:customer
```
