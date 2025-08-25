const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname))); // Serve static files

let db;
const dbPath = path.join(__dirname, 'database.db');

// Initialize database
async function initDatabase() {
    try {
        const SQL = await initSqlJs();
        
        // Check if database file exists
        if (fs.existsSync(dbPath)) {
            const fileBuffer = fs.readFileSync(dbPath);
            db = new SQL.Database(fileBuffer);
            console.log('Loaded existing database');
        } else {
            db = new SQL.Database();
            console.log('Created new database');
            
            // Create users table
            db.run(`
                CREATE TABLE users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT UNIQUE NOT NULL,
                    password TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    createdAt TEXT NOT NULL,
                    loggedIn BOOLEAN DEFAULT false
                )
            `);
            
            // Insert test user
            const testUser = {
                username: 'testuser',
                password: 'password123',
                email: 'test@example.com',
                createdAt: new Date().toISOString(),
                loggedIn: false
            };
            
            db.run(`
                INSERT INTO users (username, password, email, createdAt, loggedIn)
                VALUES (?, ?, ?, ?, ?)
            `, [testUser.username, testUser.password, testUser.email, testUser.createdAt, testUser.loggedIn]);
            
            // Save database to file
            const data = db.export();
            const buffer = Buffer.from(data);
            fs.writeFileSync(dbPath, buffer);
            console.log('Database initialized with test user');
        }
    } catch (error) {
        console.error('Database initialization error:', error);
    }
}

// Save database to file
function saveDatabase() {
    try {
        const data = db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(dbPath, buffer);
    } catch (error) {
        console.error('Error saving database:', error);
    }
}

// API Routes

// Sign up user
app.post('/api/signup', (req, res) => {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    
    // Check if user already exists
    const userExists = db.exec(`
        SELECT * FROM users WHERE username = '${username}' OR email = '${email}'
    `);
    
    if (userExists[0] && userExists[0].values.length > 0) {
        const existingUser = userExists[0].values[0];
        if (existingUser[1] === username) {
            return res.status(400).json({ error: 'Username already exists' });
        } else {
            return res.status(400).json({ error: 'Email already registered' });
        }
    }
    
    // Create new user
    const createdAt = new Date().toISOString();
    db.run(`
        INSERT INTO users (username, password, email, createdAt, loggedIn)
        VALUES (?, ?, ?, ?, ?)
    `, [username, password, email, createdAt, false]);
    
    saveDatabase();
    res.json({ message: 'User created successfully' });
});

// Login user
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    const result = db.exec(`
        SELECT * FROM users WHERE username = '${username}' AND password = '${password}'
    `);
    
    if (!result[0] || result[0].values.length === 0) {
        return res.status(401).json({ error: 'Invalid username or password' });
    }
    
    const user = {
        id: result[0].values[0][0],
        username: result[0].values[0][1],
        password: result[0].values[0][2],
        email: result[0].values[0][3],
        createdAt: result[0].values[0][4],
        loggedIn: true
    };
    
    // Update login status
    db.run(`UPDATE users SET loggedIn = true WHERE id = ${user.id}`);
    saveDatabase();
    
    res.json(user);
});

// Logout user
app.post('/api/logout', (req, res) => {
    const { userId } = req.body;
    
    if (userId) {
        db.run(`UPDATE users SET loggedIn = false WHERE id = ${userId}`);
        saveDatabase();
    }
    
    res.json({ message: 'Logged out successfully' });
});

// Get user profile
app.get('/api/profile/:userId', (req, res) => {
    const userId = req.params.userId;
    
    const result = db.exec(`SELECT * FROM users WHERE id = ${userId}`);
    
    if (!result[0] || result[0].values.length === 0) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    const user = {
        id: result[0].values[0][0],
        username: result[0].values[0][1],
        email: result[0].values[0][3],
        createdAt: result[0].values[0][4],
        loggedIn: result[0].values[0][5]
    };
    
    res.json(user);
});

// Start server
async function startServer() {
    await initDatabase();
    
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        console.log('API endpoints:');
        console.log('  POST /api/signup - Create new user');
        console.log('  POST /api/login - User login');
        console.log('  POST /api/logout - User logout');
        console.log('  GET /api/profile/:userId - Get user profile');
    });
}

startServer().catch(console.error);
