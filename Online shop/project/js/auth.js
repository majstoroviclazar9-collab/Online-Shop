// Auth Manager
const authManager = {
    // Check if user is logged in
    isLoggedIn() {
        return this.getCurrentUser() !== null;
    },

    // Get current user from storage
    getCurrentUser() {
        const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    },

    // Login function
    login(email, password, rememberMe = false) {
        const users = JSON.parse(localStorage.getItem('shop_users') || '[]');
        const user = users.find(u => u.email === email.toLowerCase());
        
        if (!user) {
            return { success: false, message: 'User not found' };
        }
        
        // Simple password check (base64 encoded in demo)
        if (btoa(password) !== user.password) {
            return { success: false, message: 'Invalid password' };
        }
        
        // Remove password from session data
        const { password: _, ...sessionUser } = user;
        
        // Store in appropriate storage
        if (rememberMe) {
            localStorage.setItem('currentUser', JSON.stringify(sessionUser));
        } else {
            sessionStorage.setItem('currentUser', JSON.stringify(sessionUser));
        }
        
        return { success: true, user: sessionUser };
    },

    // Register function
    register(name, email, password) {
        let users = JSON.parse(localStorage.getItem('shop_users') || '[]');
        
        // Check if user exists
        if (users.some(u => u.email === email.toLowerCase())) {
            return { success: false, message: 'Email already registered' };
        }
        
        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name,
            email: email.toLowerCase(),
            password: btoa(password), // Demo only - use proper hashing in production
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem('shop_users', JSON.stringify(users));
        
        return { 
            success: true, 
            message: 'Registration successful',
            user: newUser 
        };
    },

    // Logout function
    logout() {
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    },

    // Update user profile
    updateProfile(updates) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return false;
        
        let users = JSON.parse(localStorage.getItem('shop_users') || '[]');
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        
        if (userIndex !== -1) {
            // Update in users array
            users[userIndex] = { ...users[userIndex], ...updates };
            localStorage.setItem('shop_users', JSON.stringify(users));
            
            // Update current session
            const updatedUser = { ...currentUser, ...updates };
            
            if (localStorage.getItem('currentUser')) {
                localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            } else {
                sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
            }
            
            return true;
        }
        
        return false;
    }
};

// Form Validation Helper
const formValidator = {
    validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    validatePassword(password) {
        return password.length >= 6;
    },

    validateName(name) {
        return name.length >= 2 && name.length <= 50;
    },

    validateForm(formData) {
        const errors = [];
        
        if (formData.name && !this.validateName(formData.name)) {
            errors.push('Name must be 2-50 characters');
        }
        
        if (formData.email && !this.validateEmail(formData.email)) {
            errors.push('Please enter a valid email');
        }
        
        if (formData.password && !this.validatePassword(formData.password)) {
            errors.push('Password must be at least 6 characters');
        }
        
        if (formData.password && formData.confirmPassword && 
            formData.password !== formData.confirmPassword) {
            errors.push('Passwords do not match');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }
};

// DOM Ready - Initialize everything
document.addEventListener('DOMContentLoaded', function() {
    // Check auth status on all pages
    checkAuthStatus();
    
    // Setup login form if exists
    setupLoginForm();
    
    // Setup register form if exists
    setupRegisterForm();
    
    // Setup protected page checks
    protectPages();
});

// Check and update auth status in UI
function checkAuthStatus() {
    const user = authManager.getCurrentUser();
    const authElements = document.querySelectorAll('[data-auth]');
    
    authElements.forEach(element => {
        const action = element.dataset.auth;
        
        switch(action) {
            case 'show-if-logged-in':
                element.style.display = user ? '' : 'none';
                break;
            case 'show-if-logged-out':
                element.style.display = user ? 'none' : '';
                break;
            case 'user-name':
                if (user) element.textContent = user.name || user.email;
                break;
            case 'user-email':
                if (user) element.textContent = user.email;
                break;
        }
    });
    
    // Update nav auth buttons
    updateNavAuth();
}

// Update navigation auth buttons
function updateNavAuth() {
    const user = authManager.getCurrentUser();
    const navAuthContainer = document.getElementById('navAuth');
    
    if (!navAuthContainer) return;
    
    if (user) {
        navAuthContainer.innerHTML = `
            <span style="margin-right: 10px;">Hi, ${user.name || user.email.split('@')[0]}</span>
            <a href="dashboard.html" class="btn-small">Dashboard</a>
            <button onclick="authManager.logout()" class="btn-small">Logout</button>
        `;
    } else {
        navAuthContainer.innerHTML = `
            <a href="login.html" class="btn-small">Login</a>
            <a href="register.html" class="btn-small btn-primary">Register</a>
        `;
    }
}

// Setup login form
function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    
    // Auto-redirect if already logged in
    if (authManager.isLoggedIn()) {
        window.location.href = 'dashboard.html';
    }
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe')?.checked || false;
        
        // Simple validation
        if (!formValidator.validateEmail(email)) {
            showMessage('loginMessage', 'Please enter a valid email', 'error');
            return;
        }
        
        if (!formValidator.validatePassword(password)) {
            showMessage('loginMessage', 'Password must be at least 6 characters', 'error');
            return;
        }
        
        const result = authManager.login(email, password, rememberMe);
        
        if (result.success) {
            showMessage('loginMessage', 'Login successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            showMessage('loginMessage', result.message, 'error');
        }
    });
}

// Setup register form
function setupRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;
    
    // Auto-redirect if already logged in
    if (authManager.isLoggedIn()) {
        window.location.href = 'dashboard.html';
    }
    
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            password: document.getElementById('password').value,
            confirmPassword: document.getElementById('confirmPassword').value
        };
        
        const terms = document.getElementById('terms').checked;
        
        // Validation
        const validation = formValidator.validateForm(formData);
        
        if (!validation.isValid) {
            showMessage('registerMessage', validation.errors[0], 'error');
            return;
        }
        
        if (!terms) {
            showMessage('registerMessage', 'You must agree to the terms', 'error');
            return;
        }
        
        const result = authManager.register(formData.name, formData.email, formData.password);
        
        if (result.success) {
            showMessage('registerMessage', 'Registration successful! Redirecting to login...', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            showMessage('registerMessage', result.message, 'error');
        }
    });
}

// Protect certain pages (dashboard, etc.)
function protectPages() {
    const protectedPages = ['dashboard.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (protectedPages.includes(currentPage) && !authManager.isLoggedIn()) {
        window.location.href = 'login.html';
    }
    
    // Redirect away from auth pages if already logged in
    const authPages = ['login.html', 'register.html'];
    if (authPages.includes(currentPage) && authManager.isLoggedIn()) {
        window.location.href = 'dashboard.html';
    }
}

// Show message helper
function showMessage(elementId, text, type = 'info') {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    element.textContent = text;
    element.className = `message ${type}`;
    element.style.display = 'block';
    
    // Auto-hide after 3 seconds
    if (type === 'success') {
        setTimeout(() => {
            element.style.display = 'none';
        }, 3000);
    }
}

// Password visibility toggle (optional)
function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    if (field.type === 'password') {
        field.type = 'text';
    } else {
        field.type = 'password';
    }
}

// Update cart count on page load
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

// Call this in your DOMContentLoaded event
document.addEventListener('DOMContentLoaded', function() {
    // ... existing auth code ...
    updateCartCount();
});

// Navigation Management
const navigationManager = {
    // Set active link based on current page
    setActiveLink() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        document.querySelectorAll('.nav-links a').forEach(link => {
            const linkHref = link.getAttribute('href');
            if (linkHref === currentPage || 
                (currentPage === '' && linkHref === 'index.html')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    },

    // Update navigation based on auth status
    updateNavigation() {
        const user = authManager.getCurrentUser();
        const navAuth = document.getElementById('navAuth');
        
        if (!navAuth) return;
        
        if (user) {
            navAuth.innerHTML = `
                <span style="color: #555;">Hi, ${user.name || user.email.split('@')[0]}</span>
                <a href="dashboard.html" class="btn-small">Dashboard</a>
                <button onclick="authManager.logout()" class="btn-small btn-outline">Logout</button>
            `;
            
            // Update products link for logged-in users
            const productsLink = document.getElementById('productsLink');
            if (productsLink) {
                productsLink.href = "products.html";
            }
        } else {
            navAuth.innerHTML = `
                <a href="login.html" class="btn-small btn-outline">Login</a>
                <a href="register.html" class="btn-small btn-primary">Register</a>
            `;
            
            // Update products link for non-logged-in users
            const productsLink = document.getElementById('productsLink');
            if (productsLink && window.location.pathname.includes('products.html')) {
                productsLink.href = "products.html";
            }
        }
    },

    // Update cart count
    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        const cartCount = document.getElementById('cartCount');
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
        
        // Hide cart link if user is not logged in
        const cartLink = document.getElementById('cartLink');
        const user = authManager.getCurrentUser();
        if (cartLink) {
            if (!user && !window.location.pathname.includes('login.html') && 
                !window.location.pathname.includes('register.html')) {
                cartLink.style.display = 'none';
            } else {
                cartLink.style.display = 'flex';
            }
        }
    },

    // Initialize navigation
    init() {
        this.setActiveLink();
        this.updateNavigation();
        this.updateCartCount();
        
        // Add click handlers for logout
        document.addEventListener('click', (e) => {
            if (e.target && e.target.matches('[onclick*="logout"]')) {
                e.preventDefault();
                authManager.logout();
            }
        });
    }
};

// Update cart count in navigation
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    
    // Update cart count on page load
    updateCartCount();
    
    // Update navigation
    if (typeof navigationManager !== 'undefined') {
        navigationManager.updateCartCount();
    }
});

// Update your existing DOMContentLoaded in auth.js:
document.addEventListener('DOMContentLoaded', function() {
    // Existing auth initialization
    if (typeof authManager !== 'undefined') {
        // Check auth status on all pages
        checkAuthStatus();
        
        setupLoginForm();
        
        setupRegisterForm();
        
        protectPages();
    }
    
    // Initialize navigation
    if (typeof navigationManager !== 'undefined') {
        navigationManager.init();
    }
    
    // Update cart count
    updateCartCount();
});

// Make navigationManager available globally
window.navigationManager = navigationManager;

// Make authManager available globally
window.authManager = authManager;
window.formValidator = formValidator;
window.togglePassword = togglePassword;