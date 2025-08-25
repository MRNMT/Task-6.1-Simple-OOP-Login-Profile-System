# Simple OOP Login & Profile System

A web-based login and profile management system built with JavaScript classes, SQLite3 database, and DOM manipulation.

## Project Structure
- `index.html` - Login page
- `signup.html` - User registration page  
- `profile.html` - User profile page
- `main.js` - JavaScript classes and logic
- `database.db` - SQLite3 database file
- `README.md` - This file

## Setup Instructions

1. **Install SQLite3** (if not already installed):
   - Download from: https://sqlite.org/download.html
   - Or use Node.js sqlite3 package: `npm install sqlite3`

2. **Run the application**:
   - Open `index.html` in a web browser
   - The database will be created automatically

3. **Testing Credentials**:
   - Username: testuser
   - Email: test@example.com
   - Password: password123

## Features
- User registration with validation
- Secure login/logout functionality
- Profile management
- Session management using database flags
- Automatic redirects based on login status

## Technical Details
- Uses JavaScript ES6 classes for OOP structure
- SQLite3 for data persistence
- DOM manipulation for dynamic content
- Form validation and error handling