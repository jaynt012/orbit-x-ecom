const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const session = require('express-session');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(session({
    secret: 'orbit-super-secret-key-2026',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // Set to true if using https
}));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend'), { extensions: ['html'] }));

// Initialize SQLite Database
const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.serialize(() => {
            // Users table
            db.run(`CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE,
                password_hash TEXT,
                name TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);

            // Products table
            db.run(`CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                description TEXT,
                price REAL,
                image_url TEXT,
                type TEXT
            )`, () => {
                // Seed basic products if empty
                db.get("SELECT COUNT(*) AS count FROM products", (err, row) => {
                    if (row && row.count === 0) {
                        const stmt = db.prepare("INSERT INTO products (name, description, price, image_url, type) VALUES (?, ?, ?, ?, ?)");
                        stmt.run('ORBIT X', 'Midnight Obsidian / Kinetic Band', 899.00, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80', 'watch');
                        stmt.run('ORBIT LINK BASE', 'Magnetic Charging / Titanium Finish', 129.00, 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80', 'accessory');
                        stmt.finalize();
                        console.log('Seeded initial products.');
                    }
                });
            });

            // Cart Items table
            db.run(`CREATE TABLE IF NOT EXISTS cart_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                product_id INTEGER,
                quantity INTEGER DEFAULT 1,
                FOREIGN KEY (user_id) REFERENCES users (id),
                FOREIGN KEY (product_id) REFERENCES products (id)
            )`);

            // Orders table
            db.run(`CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                total REAL,
                status TEXT,
                tracking_number TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )`);

            // Order Items table
            db.run(`CREATE TABLE IF NOT EXISTS order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER,
                product_id INTEGER,
                quantity INTEGER,
                price REAL,
                FOREIGN KEY (order_id) REFERENCES orders (id),
                FOREIGN KEY (product_id) REFERENCES products (id)
            )`);
        });
    }
});

// Helper middleware to check if user is logged in
const requireAuth = (req, res, next) => {
    if (req.session.userId) {
        next();
    } else {
        res.status(401).json({ error: 'Unauthorized. Please log in.' });
    }
};

// --- API ENDPOINTS ---

// 1. Auth: Register
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields are required.' });

    try {
        const passwordHash = await bcrypt.hash(password, 10);
        db.run("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)", [name, email, passwordHash], function (err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ error: 'Email already exists.' });
                }
                return res.status(500).json({ error: 'Database error.' });
            }
            req.session.userId = this.lastID;
            res.json({ message: 'Registration successful', userId: this.lastID });
        });
    } catch (e) {
        res.status(500).json({ error: 'Server error' });
    }
});

// 2. Auth: Login
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
        if (err) return res.status(500).json({ error: 'Database error.' });
        if (!user) return res.status(400).json({ error: 'Invalid email or password.' });

        const match = await bcrypt.compare(password, user.password_hash);
        if (match) {
            req.session.userId = user.id;
            res.json({ message: 'Login successful' });
        } else {
            res.status(400).json({ error: 'Invalid email or password.' });
        }
    });
});

// 3. Auth: Current User Info
app.get('/api/auth/me', requireAuth, (req, res) => {
    db.get("SELECT id, name, email, created_at FROM users WHERE id = ?", [req.session.userId], (err, user) => {
        if (err) return res.status(500).json({ error: 'Database error.' });
        res.json(user);
    });
});

// 4. Auth: Logout
app.post('/api/auth/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out successfully' });
});

// 5. Products: Get all
app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products", [], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error.' });
        res.json(rows);
    });
});

// 6. Cart: Get user cart
app.get('/api/cart', requireAuth, (req, res) => {
    const query = `
        SELECT c.id as cart_item_id, c.quantity, p.* 
        FROM cart_items c 
        JOIN products p ON c.product_id = p.id 
        WHERE c.user_id = ?
    `;
    db.all(query, [req.session.userId], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error.' });
        res.json(rows);
    });
});

// 7. Cart: Add item
app.post('/api/cart', requireAuth, (req, res) => {
    const { productId, quantity } = req.body;
    const qty = quantity || 1;

    // Check if item already exists in cart
    db.get("SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?", [req.session.userId, productId], (err, row) => {
        if (err) return res.status(500).json({ error: 'Database error.' });

        if (row) {
            // Update quantity
            const newQty = row.quantity + qty;
            if (newQty <= 0) {
                db.run("DELETE FROM cart_items WHERE id = ?", [row.id], function (err) {
                    if (err) return res.status(500).json({ error: 'Database error.' });
                    res.json({ message: 'Item removed' });
                });
            } else {
                db.run("UPDATE cart_items SET quantity = ? WHERE id = ?", [newQty, row.id], function (err) {
                    if (err) return res.status(500).json({ error: 'Database error.' });
                    res.json({ message: 'Cart updated' });
                });
            }
        } else {
            // Insert new
            db.run("INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)", [req.session.userId, productId, qty], function (err) {
                if (err) return res.status(500).json({ error: 'Database error.' });
                res.json({ message: 'Added to cart' });
            });
        }
    });
});

// 7.5 Cart: Remove item
app.delete('/api/cart/:productId', requireAuth, (req, res) => {
    db.run("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?", [req.session.userId, req.params.productId], function (err) {
        if (err) return res.status(500).json({ error: 'Database error.' });
        res.json({ message: 'Removed from cart' });
    });
});

// 8. Orders: Create order (Checkout)
app.post('/api/orders', requireAuth, (req, res) => {
    // Get current cart
    const query = `
        SELECT c.quantity, p.id as product_id, p.price 
        FROM cart_items c 
        JOIN products p ON c.product_id = p.id 
        WHERE c.user_id = ?
    `;
    db.all(query, [req.session.userId], (err, cartItems) => {
        if (err) return res.status(500).json({ error: 'Database error.' });
        if (cartItems.length === 0) return res.status(400).json({ error: 'Cart is empty.' });

        // Calculate total
        const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = total * 0.08; // 8% tax
        const finalTotal = total + tax;

        const trackingNumber = 'ORD-' + Math.floor(Math.random() * 10000) + '-AX';

        // Create order
        db.run("INSERT INTO orders (user_id, total, status, tracking_number) VALUES (?, ?, ?, ?)",
            [req.session.userId, finalTotal, 'ENCRYPTED TRANSIT', trackingNumber],
            function (err) {
                if (err) return res.status(500).json({ error: 'Database error.' });

                const orderId = this.lastID;

                // Insert order items
                const stmt = db.prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
                cartItems.forEach(item => {
                    stmt.run([orderId, item.product_id, item.quantity, item.price]);
                });
                stmt.finalize();

                // Clear cart
                db.run("DELETE FROM cart_items WHERE user_id = ?", [req.session.userId], (err) => {
                    if (err) console.error("Error clearing cart", err);
                });

                res.json({ message: 'Order created successfully', orderId });
            }
        );
    });
});

// 9. Orders: Get user orders
app.get('/api/orders', requireAuth, (req, res) => {
    db.all("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC", [req.session.userId], (err, orders) => {
        if (err) return res.status(500).json({ error: 'Database error.' });

        // Let's fetch items for each order (simple approach)
        const orderIds = orders.map(o => o.id);
        if (orderIds.length === 0) return res.json([]);

        const placeholders = orderIds.map(() => '?').join(',');
        db.all(`
            SELECT oi.*, p.name, p.image_url, p.description 
            FROM order_items oi 
            JOIN products p ON oi.product_id = p.id 
            WHERE oi.order_id IN (${placeholders})
        `, orderIds, (err, items) => {
            if (err) return res.status(500).json({ error: 'Database error.' });

            // Group items by order
            orders.forEach(order => {
                order.items = items.filter(item => item.order_id === order.id);
            });

            res.json(orders);
        });
    });
});

app.listen(PORT, () => {
    console.log(`ORBIT Backend running on http://localhost:${PORT}`);
});
