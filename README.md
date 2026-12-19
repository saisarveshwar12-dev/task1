# NovaMart — Modern Full-Stack E-Commerce Store

A complete, commercial-grade full-stack e-commerce web application built with **HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, MongoDB (Mongoose), bcryptjs, and JWT authentication**.

---

## Features

- **Customer Storefront**:
  - Modern responsive homepage with hero showcase, category cards, and featured products with discount badges.
  - Product catalog with live search, category filtering, price range filtering, in-stock filter, and sorting.
  - Product details page with stock availability, quantity selector, **Add to Cart**, and **Buy Now**.
  - Persistent shopping cart with stock validation, quantity controls, and live subtotal/total calculation.
  - **Cash on Delivery (COD)** checkout with server-side total calculation, atomic stock deduction, and unique order ID generation.
  - User Dashboard (`orders.html`) to view/edit profile, track order statuses, and inspect full order details.
- **Security & Authentication**:
  - JWT-based stateless authentication (`Authorization: Bearer <token>`).
  - Password hashing with `bcryptjs` (12 salt rounds).
  - Role-based access control (`user` and `admin`).
  - Passwords are never returned in API responses and sensitive credentials are never stored in `localStorage`.
  - Server-side input validation, stock verification, and backend price calculation.
- **Admin Dashboard**:
  - KPI overview (total products, low stock alerts, total orders, gross revenue).
  - Add, edit, and delete products; manage stock quantities and featured flags.
  - View all customer orders and update order statuses (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`).

---

## Project Structure

```text
task1/
├── .env.example
├── README.md
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── orderController.js
│   │   └── productController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Order.js
│   │   ├── Product.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── orderRoutes.js
│   │   └── productRoutes.js
│   ├── package.json
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── index.html
    ├── products.html
    ├── product-details.html
    ├── cart.html
    ├── login.html
    ├── register.html
    ├── checkout.html
    ├── orders.html
    ├── admin.html
    ├── css/
    │   └── styles.css
    ├── js/
    │   ├── api.js
    │   ├── auth.js
    │   ├── cart.js
    │   ├── cart-page.js
    │   ├── checkout.js
    │   ├── home.js
    │   ├── orders.js
    │   ├── product-details.js
    │   ├── products.js
    │   ├── ui.js
    │   └── admin.js
    └── assets/
        └── products/
```

---

## Local Setup & Installation

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB**:
  - **Option A (Local)**: Install [MongoDB Community Server](https://www.mongodb.com/try/download/community) and ensure the `mongod` service is running on `127.0.0.1:27017`.
  - **Option B (Cloud)**: Create a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster and copy your connection string.

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the project root:

```bash
cp .env.example .env
```

Edit `.env` with your MongoDB URI and JWT secret:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/modern_ecommerce
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Seed Sample Products & Accounts

```bash
npm run seed
```

This seeds **12 sample products** across 6 categories and creates two demo accounts:
- **Customer**: `alex@example.com` / `UserPassword123!`
- **Admin**: `admin@novamart.com` / `AdminPassword123!`

### 5. Run the Application

```bash
npm start
```

The Express server serves both the REST API (`/api/*`) and the static frontend at:
- **Storefront**: `http://localhost:5000/index.html`
- **API Health**: `http://localhost:5000/api/health`

---

## REST API Documentation

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Get currently authenticated user profile |
| `PUT` | `/api/auth/profile` | Private | Update user name, phone, or address |

### Products
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | List products (`?search=&category=&sort=&featured=&minPrice=&maxPrice=&inStock=`) |
| `GET` | `/api/products/:id` | Public | Get single product details |
| `POST` | `/api/products` | Admin | Create a new product |
| `PUT` | `/api/products/:id` | Admin | Update product details or stock |
| `DELETE` | `/api/products/:id` | Admin | Delete a product |

### Orders
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | Private | Create a Cash on Delivery order & decrement stock |
| `GET` | `/api/orders/my-orders` | Private | Get orders for the logged-in user |
| `GET` | `/api/orders/:id` | Private | Get order details (owner or admin) |
| `GET` | `/api/orders` | Admin | List all customer orders |
| `PUT` | `/api/orders/:id/status` | Admin | Update order status (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`) |
