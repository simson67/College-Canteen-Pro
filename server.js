const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const sql = require("mssql");
const bcrypt = require("bcrypt");           // ← ADD 1: bcrypt for password hashing
const jwt = require("jsonwebtoken");        // ← ADD 2: JWT for sessions

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

// =====================
// JWT Secret Key
// =====================
const JWT_SECRET = "canteen_secret_2026";

// =====================
// SQL Server Config
// =====================
const dbConfig = {
    server: "localhost",
    port: 58793,
    database: "CollegeCanteenDB",
    user: "canteen_user",
    password: "Canteen@123",
    options: {
        trustServerCertificate: true,
        encrypt: false,
        enableArithAbort: true
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

// =====================
// CONNECT DB
// =====================
sql.connect(dbConfig)
    .then(() => console.log("✅ Connected to SQL Server"))
    .catch(err => {
        console.error("❌ DB Connection Failed:", err.message);
        process.exit(1);
    });


// =====================
// SIGNUP API
// =====================
app.post("/doSignup", async (req, res) => {
    try {
        const { fullName, email, phone, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({ message: "fullName, email and password are required" });
        }

        let pool = await sql.connect(dbConfig);

        let existing = await pool.request()
            .input("Email", sql.NVarChar, email)
            .query("SELECT UserID FROM Users WHERE Email = @Email");

        if (existing.recordset.length > 0) {
            return res.status(409).json({ message: "Email already registered" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.request()
            .input("FullName", sql.NVarChar, fullName)
            .input("Email", sql.NVarChar, email)
            .input("Phone", sql.NVarChar, phone || null)
            .input("Password", sql.NVarChar, hashedPassword)
            .query(`
                INSERT INTO Users (FullName, Email, Phone, Password)
                VALUES (@FullName, @Email, @Phone, @Password)
            `);

        res.status(201).json({ message: "User registered successfully" });

    } catch (err) {
        console.error("Signup error:", err.message);
        res.status(500).json({ message: "Internal server error" });
    }
});


// =====================
// LOGIN API
// =====================
app.post("/doLogin", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        let pool = await sql.connect(dbConfig);

        let result = await pool.request()
            .input("Email", sql.NVarChar, email)
            .query(`
                SELECT UserID, FullName, Email, Phone, Password FROM Users
                WHERE Email = @Email
            `);

        if (result.recordset.length === 0) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const user = result.recordset[0];

        const match = await bcrypt.compare(password, user.Password);

        if (!match) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign(
            { id: user.UserID, email: user.Email },
            JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(200).json({
            message: "Login successful",
            token: token,
            user: {
                id: user.UserID,
                name: user.FullName,
                email: user.Email,
                phone: user.Phone
            }
        });

    } catch (err) {
        console.error("Login error:", err.message);
        res.status(500).json({ message: "Internal server error" });
    }
});

// =====================
// SAVE ORDER API
// POST /saveOrder
// =====================
app.post("/saveOrder", async (req, res) => {
    try {
        const { orderId, userEmail, userName, items, subtotal,
                discount, tax, total, payment, txnId } = req.body;

        if (!orderId || !userEmail || !total) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        let pool = await sql.connect(dbConfig);

        await pool.request()
            .input("OrderID",   sql.NVarChar,  orderId)
            .input("UserEmail", sql.NVarChar,  userEmail)
            .input("UserName",  sql.NVarChar,  userName)
            .input("Items",     sql.NVarChar,  JSON.stringify(items))
            .input("Subtotal",  sql.Decimal,   subtotal)
            .input("Discount",  sql.Decimal,   discount)
            .input("Tax",       sql.Decimal,   tax)
            .input("Total",     sql.Decimal,   total)
            .input("Payment",   sql.NVarChar,  payment)
            .input("TxnID",     sql.NVarChar,  txnId)
            .query(`
                INSERT INTO Orders
                (OrderID, UserEmail, UserName, Items, Subtotal, Discount, Tax, Total, Payment, TxnID)
                VALUES
                (@OrderID, @UserEmail, @UserName, @Items, @Subtotal, @Discount, @Tax, @Total, @Payment, @TxnID)
            `);

        res.status(201).json({ message: "Order saved successfully" });

    } catch (err) {
        console.error("Save order error:", err.message);
        res.status(500).json({ message: "Internal server error" });
    }
});


// =====================
// GET ORDERS API
// GET /getOrders/:email
// =====================
app.get("/getOrders/:email", async (req, res) => {
    try {
        const { email } = req.params;

        let pool = await sql.connect(dbConfig);

        let result = await pool.request()
            .input("Email", sql.NVarChar, email)
            .query(`
                SELECT * FROM Orders
                WHERE UserEmail = @Email
                ORDER BY CreatedAt DESC
            `);

        res.status(200).json({ orders: result.recordset });

    } catch (err) {
        console.error("Get orders error:", err.message);
        res.status(500).json({ message: "Internal server error" });
    }
});


// =====================
// SAVE INVOICE API
// POST /saveInvoice
// =====================
app.post("/saveInvoice", async (req, res) => {
    try {
        const { invoiceId, orderId, customer, email,
                phone, items, total, paid, status, method } = req.body;

        let pool = await sql.connect(dbConfig);

        await pool.request()
            .input("InvoiceID", sql.NVarChar,  invoiceId)
            .input("OrderID",   sql.NVarChar,  orderId)
            .input("Customer",  sql.NVarChar,  customer)
            .input("Email",     sql.NVarChar,  email)
            .input("Phone",     sql.NVarChar,  phone || null)
            .input("Items",     sql.NVarChar,  JSON.stringify(items))
            .input("Total",     sql.Decimal,   total)
            .input("Paid",      sql.Decimal,   paid)
            .input("Status",    sql.NVarChar,  status)
            .input("Method",    sql.NVarChar,  method)
            .query(`
                INSERT INTO Invoices
                (InvoiceID, OrderID, Customer, Email, Phone, Items, Total, Paid, Status, Method)
                VALUES
                (@InvoiceID, @OrderID, @Customer, @Email, @Phone, @Items, @Total, @Paid, @Status, @Method)
            `);

        res.status(201).json({ message: "Invoice saved successfully" });

    } catch (err) {
        console.error("Save invoice error:", err.message);
        res.status(500).json({ message: "Internal server error" });
    }
});


// =====================
// GET ALL ORDERS (Admin)
// GET /getAllOrders
// =====================
app.get("/getAllOrders", async (req, res) => {
    try {
        let pool = await sql.connect(dbConfig);

        let result = await pool.request()
            .query(`
                SELECT * FROM Orders
                ORDER BY CreatedAt DESC
            `);

        res.status(200).json({ orders: result.recordset });

    } catch (err) {
        console.error("Get all orders error:", err.message);
        res.status(500).json({ message: "Internal server error" });
    }
});
// =====================
// START SERVER
// =====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});