// Global variables
let currentUser = null;
const API_BASE = 'http://localhost:3000/api';

// DOM Utility functions
function showError(message) {
    const errorDiv = document.getElementById('error-message');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 3000);
    } else {
        console.error('Error element not found');
    }
}

function showSuccess(message) {
    const successDiv = document.getElementById('success-message');
    if (successDiv) {
        successDiv.textContent = message;
        successDiv.style.display = 'block';
        setTimeout(() => {
            successDiv.style.display = 'none';
        }, 3000);
    } else {
        console.error('Success element not found');
    }
}

function redirectTo(url) {
    window.location.href = url;
}

// API Functions
async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'API request failed');
        }
        
        return data;
    } catch (error) {
        throw error;
    }
}

// Auth Functions
async function login(username, password) {
    try {
        const user = await apiRequest('/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        return user;
    } catch (error) {
        throw error;
    }
}

async function signup(username, email, password) {
    try {
        const result = await apiRequest('/signup', {
            method: 'POST',
            body: JSON.stringify({ username, email, password })
        });
        return result;
    } catch (error) {
        throw error;
    }
}

async function logout() {
    try {
        if (currentUser) {
            await apiRequest('/logout', {
                method: 'POST',
                body: JSON.stringify({ userId: currentUser.id })
            });
        }
        
        currentUser = null;
        localStorage.removeItem('currentUser');
    } catch (error) {
        throw error;
    }
}

async function getProfile(userId) {
    try {
        const profile = await apiRequest(`/profile/${userId}`);
        return profile;
    } catch (error) {
        throw error;
    }
}

// Check if user is logged in
function isLoggedIn() {
    return currentUser !== null;
}

// Check login status for protected pages
function checkLoginStatus() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
    
    if (!isLoggedIn() && window.location.pathname.includes('profile.html')) {
        redirectTo('index.html');
    }
    
    if (isLoggedIn() && window.location.pathname.includes('index.html')) {
        redirectTo('profile.html');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();

    // Auto-populate test credentials for demo
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');

    if (usernameInput && passwordInput && window.location.pathname.includes('index.html')) {
        usernameInput.value = 'testuser';
        passwordInput.value = 'password123';
    }

    // Login form handler
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            try {
                const user = await login(username, password);
                showSuccess('Login successful! Redirecting...');
                setTimeout(() => {
                    redirectTo('profile.html');
                }, 1000);
            } catch (error) {
                showError(error.message);
            }
        });
    }

    // Signup form handler
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const result = await signup(username, email, password);
                showSuccess(result.message + ' Redirecting to login...');
                setTimeout(() => {
                    redirectTo('index.html');
                }, 1500);
            } catch (error) {
                showError(error.message);
            }
        });
    }

    // Logout handler
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function() {
            try {
                await logout();
                showSuccess('Logged out successfully! Redirecting...');
                setTimeout(() => {
                    redirectTo('index.html');
                }, 1000);
            } catch (error) {
                showError(error.message);
            }
        });
    }
});
