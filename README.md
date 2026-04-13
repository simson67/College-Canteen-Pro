# 🍽️ College Canteen Management System

A Node.js + Express backend for managing college canteen orders, invoices, and user authentication using MS SQL Server.

---

## 📁 Project Structure

```
canteen-system/
├── server.js        # Main Express server & API routes
├── package.json     # Project dependencies
└── db_for_poj.sql   # SQL Server database schema
```

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js v5
- **Database:** Microsoft SQL Server (mssql)
- **Authentication:** JWT (jsonwebtoken) + bcrypt
- **Other:** cors, body-parser

---

## ⚙️ Setup & Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd canteen-system
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup the Database
- Open SQL Server Management Studio (SSMS)
- Create a database named `CollegeCanteenDB`
- Run the `db_for_poj.sql` script to create all tables

### 4. Configure DB credentials in `server.js`
```js
const dbConfig = {
    server: "localhost",
    port: 58793,
    database: "CollegeCanteenDB",
    user: "canteen_user",
    password: "Canteen@123",
    ...
};
```

### 5. Start the server
```bash
node server.js
```

Server runs at: `http://localhost:3000`

---

## 🗄️ Database Tables

### `Users`
| Column | Type | Description |
|--------|------|-------------|
| UserID | INT (PK) | Auto-increment |
| FullName | NVARCHAR(100) | User's full name |
| Email | NVARCHAR(150) | Unique email |
| Phone | NVARCHAR(20) | Optional phone |
| Password | NVARCHAR(255) | Bcrypt hashed |
| CreatedAt | DATETIME | Auto timestamp |

### `Orders`
| Column | Type | Description |
|--------|------|-------------|
| OrderID | NVARCHAR(20) (PK) | Unique order ID |
| UserEmail | NVARCHAR(150) | Customer email |
| UserName | NVARCHAR(100) | Customer name |
| Items | NVARCHAR(MAX) | JSON string of items |
| Subtotal | DECIMAL | Before discount |
| Discount | DECIMAL | Discount amount |
| Tax | DECIMAL | Tax amount |
| Total | DECIMAL | Final total |
| Payment | NVARCHAR(50) | Payment method |
| TxnID | NVARCHAR(50) | Transaction ID |
| Status | NVARCHAR(20) | Default: `Preparing` |
| CreatedAt | DATETIME | Auto timestamp |

### `Invoices`
| Column | Type | Description |
|--------|------|-------------|
| InvoiceID | NVARCHAR(20) (PK) | Unique invoice ID |
| OrderID | NVARCHAR(20) | Linked order |
| Customer | NVARCHAR(100) | Customer name |
| Email | NVARCHAR(150) | Customer email |
| Phone | NVARCHAR(20) | Optional phone |
| Items | NVARCHAR(MAX) | JSON string of items |
| Total | DECIMAL | Total amount |
| Paid | DECIMAL | Amount paid |
| Status | NVARCHAR(20) | Default: `pending` |
| Method | NVARCHAR(50) | Payment method |
| CreatedAt | DATETIME | Auto timestamp |

---

## 📡 API Endpoints

### 🔐 Auth

#### `POST /doSignup`
Register a new user.
```json
// Request Body
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "yourpassword"
}
```
```json
// Response 201
{ "message": "User registered successfully" }
```

---

#### `POST /doLogin`
Login and receive a JWT token.
```json
// Request Body
{
  "email": "john@example.com",
  "password": "yourpassword"
}
```
```json
// Response 200
{
  "message": "Login successful",
  "token": "<jwt_token>",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210"
  }
}
```

---

### 🛒 Orders

#### `POST /saveOrder`
Save a new order.
```json
// Request Body
{
  "orderId": "ORD001",
  "userEmail": "john@example.com",
  "userName": "John Doe",
  "items": [{ "name": "Dosa", "qty": 2, "price": 30 }],
  "subtotal": 60,
  "discount": 0,
  "tax": 5,
  "total": 65,
  "payment": "UPI",
  "txnId": "TXN123456"
}
```

---

#### `GET /getOrders/:email`
Get all orders for a specific user.
```
GET /getOrders/john@example.com
```

---

#### `GET /getAllOrders`
Get all orders (Admin use).
```
GET /getAllOrders
```

---

### 🧾 Invoices

#### `POST /saveInvoice`
Save an invoice for an order.
```json
// Request Body
{
  "invoiceId": "INV001",
  "orderId": "ORD001",
  "customer": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "items": [{ "name": "Dosa", "qty": 2, "price": 30 }],
  "total": 65,
  "paid": 65,
  "status": "paid",
  "method": "UPI"
}
```

---

## 🔑 JWT Authentication

- Token is generated on login with **7 days** expiry
- Secret key: configured in `server.js` as `JWT_SECRET`
- Include token in headers for protected routes:
```
Authorization: Bearer <token>
```

---

## 📦 Dependencies

```json
{
  "bcrypt": "^6.0.0",
  "body-parser": "^2.2.2",
  "cors": "^2.8.6",
  "express": "^5.2.1",
  "jsonwebtoken": "^9.0.3",
  "mssql": "^12.2.1"
}
```

---

## 📝 License

ISC
