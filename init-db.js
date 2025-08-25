// Database initialization script
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database file
const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath);

// Create users table
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        createdAt TEXT NOT NULL,
        loggedIn BOOLEAN DEFAULT false
    )`);

    // Insert test user
    const testUser = {
        username: 'testuser',
        password: 'password123', 
        email: 'test@example.com',
        createdAt: new Date().toISOString(),
        loggedIn: false
    };

    db.run(`INSERT OR IGNORE INTO users (username, password, email, createdAt, loggedIn) 
            VALUES (?, ?, ?, ?, ?)`,
        [testUser.username, testUser.password, testUser.email, testUser.createdAt, testUser.loggedIn],
        function(err) {
            if (err) {
                console.error('Error inserting test user:', err);
            } else {
                console.log('Test user created/verified');
            }
        }
    );

    console.log('Database initialized successfully');
});

db.close();
