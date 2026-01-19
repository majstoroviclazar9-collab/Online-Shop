// Dashboard Manager - Simplified (No Address Book)
const dashboardManager = {
    user: null,
    orders: [],
    wishlist: [],
    
    // Initialize dashboard
    init() {
        console.log('Dashboard initializing...');
        
        // Check if user is logged in
        this.user = this.getCurrentUser();
        
        if (!this.user) {
            window.location.href = 'login.html';
            return;
        }
        
        console.log('User found:', this.user.email);
        
        this.loadUserData();
        
        this.setupEventListeners();
        
        this.loadAllSections();
        
        this.setActiveSectionFromHash();
        
        this.createSampleData();
    },
    
    // Get current user
    getCurrentUser() {
        const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    },
    
    // Load user data
    loadUserData() {
        // Update welcome message
        const welcomeMessage = document.getElementById('welcomeMessage');
        if (welcomeMessage) {
            const hour = new Date().getHours();
            let greeting = 'Good ';
            
            if (hour < 12) greeting += 'morning';
            else if (hour < 18) greeting += 'afternoon';
            else greeting += 'evening';
            
            const userName = this.user.name || this.user.email.split('@')[0];
            welcomeMessage.textContent = `${greeting}, ${userName}!`;
        }
        
        // Update user info in sidebar
        const userNameDisplay = document.getElementById('userNameDisplay');
        const userEmailDisplay = document.getElementById('userEmailDisplay');
        
        if (userNameDisplay) {
            userNameDisplay.textContent = this.user.name || 'User';
        }
        
        if (userEmailDisplay) {
            userEmailDisplay.textContent = this.user.email;
        }
        
        // Set user initials for avatar
        const initialsElement = document.getElementById('userInitials');
        if (initialsElement) {
            const initials = this.user.name 
                ? this.user.name.split(' ').map(n => n[0]).join('').toUpperCase()
                : this.user.email[0].toUpperCase();
            initialsElement.textContent = initials;
        }
        
        // Format member since date
        const memberSince = document.getElementById('memberSince');
        const profileMemberSince = document.getElementById('profileMemberSince');
        const joinDate = new Date(this.user.createdAt || Date.now());
        const formattedDate = joinDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        if (memberSince) memberSince.textContent = formattedDate;
        if (profileMemberSince) profileMemberSince.textContent = formattedDate;
        
        // Update profile info
        const profileName = document.getElementById('profileName');
        const profileEmail = document.getElementById('profileEmail');
        
        if (profileName) profileName.textContent = this.user.name || 'Not set';
        if (profileEmail) profileEmail.textContent = this.user.email;
    },
    
    // Create sample data for new users
    createSampleData() {
        // Check if user has any orders
        const existingOrders = JSON.parse(localStorage.getItem(`orders_${this.user.id}`)) || [];
        
        if (existingOrders.length === 0) {
            console.log('Creating sample data for new user...');
            
            // Create sample orders
            const sampleOrders = [
                {
                    id: 'ORD-' + Date.now().toString().slice(-6),
                    userId: this.user.id,
                    date: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
                    status: 'delivered',
                    total: 149.97,
                    items: [
                        {
                            id: 1,
                            title: "Essence Mascara Lash Princess",
                            price: 9.99,
                            quantity: 2,
                            thumbnail: "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp"
                        },
                        {
                            id: 6,
                            title: "Calvin Klein CK One",
                            price: 49.99,
                            quantity: 1,
                            thumbnail: "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp"
                        }
                    ],
                    shipping: {
                        method: 'Standard Shipping',
                        cost: 5.99,
                        address: '123 Main St, New York, NY 10001'
                    },
                    payment: {
                        method: 'Credit Card'
                    },
                    totals: {
                        subtotal: 69.97,
                        shipping: 5.99,
                        tax: 5.60,
                        total: 81.56
                    }
                },
                {
                    id: 'ORD-' + (Date.now() - 86400000).toString().slice(-6),
                    userId: this.user.id,
                    date: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
                    status: 'processing',
                    total: 89.99,
                    items: [
                        {
                            id: 11,
                            title: "Annibale Colombo Bed",
                            price: 1899.99,
                            quantity: 1,
                            thumbnail: "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/thumbnail.webp"
                        }
                    ],
                    shipping: {
                        method: 'Express Shipping',
                        cost: 12.99,
                        address: '123 Main St, New York, NY 10001'
                    },
                    payment: {
                        method: 'PayPal'
                    },
                    totals: {
                        subtotal: 1899.99,
                        shipping: 12.99,
                        tax: 152.00,
                        total: 2064.98
                    }
                }
            ];
            
            localStorage.setItem(`orders_${this.user.id}`, JSON.stringify(sampleOrders));
            console.log('Sample orders created');
        }
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Navigation tabs
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                this.showSection(section);
                
                // Update URL hash
                window.location.hash = section;
            });
        });
        
        // Edit profile form
        const editProfileForm = document.getElementById('editProfileForm');
        if (editProfileForm) {
            editProfileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveProfileChanges();
            });
        }
        
        // Modal close on background click
        const modal = document.getElementById('editProfileModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        }
        
        // Listen for hash changes
        window.addEventListener('hashchange', () => {
            this.setActiveSectionFromHash();
        });
        
        // Settings checkboxes
        const emailNotifications = document.getElementById('emailNotifications');
        const smsNotifications = document.getElementById('smsNotifications');
        
        if (emailNotifications) {
            emailNotifications.addEventListener('change', () => {
                this.saveNotificationPreferences();
            });
        }
        
        if (smsNotifications) {
            smsNotifications.addEventListener('change', () => {
                this.saveNotificationPreferences();
            });
        }
    },
    
    // Set active section from URL hash
    setActiveSectionFromHash() {
        const hash = window.location.hash.substring(1) || 'profile';
        this.showSection(hash);
    },
    
    // Show specific section
    showSection(sectionId) {
        console.log('Showing section:', sectionId);
        
        // Hide all sections
        document.querySelectorAll('.dashboard-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Remove active class from all nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Show selected section
        const sectionElement = document.getElementById(`${sectionId}Section`);
        if (sectionElement) {
            sectionElement.classList.add('active');
            
            // Load section data if needed
            switch(sectionId) {
                case 'orders':
                    this.loadOrders();
                    break;
                case 'wishlist':
                    this.loadWishlist();
                    break;
                case 'cart':
                    this.loadCartPreview();
                    break;
                case 'settings':
                    this.loadSettings();
                    break;
            }
        } else {
            console.error('Section not found:', sectionId);
        }
        
        // Activate corresponding nav item
        const navItem = document.querySelector(`[data-section="${sectionId}"]`);
        if (navItem) {
            navItem.classList.add('active');
        }
    },
    
    // Load all sections data
    loadAllSections() {
        this.updateStats();
        this.loadRecentActivity();
        this.loadOrders();
        this.loadWishlist();
        this.loadCartPreview();
        this.loadSettings();
    },
    
    // Update dashboard stats
    updateStats() {
        console.log('Updating dashboard stats...');
        
        // Load orders
        const orders = JSON.parse(localStorage.getItem(`orders_${this.user.id}`)) || [];
        const totalOrdersElement = document.getElementById('totalOrders');
        if (totalOrdersElement) {
            totalOrdersElement.textContent = orders.length;
        }
        
        // Calculate total spent
        const totalSpent = orders.reduce((sum, order) => sum + (order.totals?.total || order.total || 0), 0);
        const totalSpentElement = document.getElementById('totalSpent');
        if (totalSpentElement) {
            totalSpentElement.textContent = `$${totalSpent.toFixed(2)}`;
        }
        
        // Load wishlist
        const wishlist = JSON.parse(localStorage.getItem(`wishlist_${this.user.id}`)) || [];
        const wishlistCountElement = document.getElementById('wishlistCount');
        if (wishlistCountElement) {
            wishlistCountElement.textContent = wishlist.length;
        }
        
        // Load cart
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const cartItemsCountElement = document.getElementById('cartItemsCount');
        if (cartItemsCountElement) {
            const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartItemsCountElement.textContent = cartTotalItems;
        }
        
        console.log('Stats updated:', {
            orders: orders.length,
            totalSpent,
            wishlist: wishlist.length,
            cart: cart.length
        });
    },
    
    // Load recent activity
    loadRecentActivity() {
        const activityContainer = document.getElementById('recentActivity');
        if (!activityContainer) return;
        
        const orders = JSON.parse(localStorage.getItem(`orders_${this.user.id}`)) || [];
        
        if (orders.length === 0) {
            activityContainer.innerHTML = '<p>No recent activity</p>';
            return;
        }
        
        // Get recent orders (last 3)
        const recentOrders = orders.slice(-3).reverse();
        
        let html = '<div class="activity-list">';
        recentOrders.forEach(order => {
            const date = new Date(order.date).toLocaleDateString();
            const total = order.totals?.total || order.total || 0;
            const status = order.status || 'processing';
            
            html += `
                <div class="activity-item">
                    <div class="activity-icon">📦</div>
                    <div class="activity-details">
                        <p><strong>Order #${order.id}</strong> - ${status}</p>
                        <small>${date} • $${total.toFixed(2)}</small>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        
        activityContainer.innerHTML = html;
    },
    
    // Load order history
    async loadOrders() {
        console.log('Loading orders...');
        
        const ordersList = document.getElementById('ordersList');
        const noOrders = document.getElementById('noOrders');
        
        if (!ordersList) {
            console.error('ordersList element not found');
            return;
        }
        
        // Show loading
        ordersList.innerHTML = '<div class="loading-orders">Loading orders...</div>';
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Load orders from localStorage
        const orders = JSON.parse(localStorage.getItem(`orders_${this.user.id}`)) || [];
        
        console.log('Orders found:', orders.length);
        
        if (orders.length === 0) {
            ordersList.innerHTML = '';
            if (noOrders) noOrders.style.display = 'block';
            return;
        }
        
        if (noOrders) noOrders.style.display = 'none';
        
        // Sort by date (newest first)
        orders.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        let html = '';
        orders.forEach(order => {
            const orderDate = new Date(order.date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            let statusClass = 'status-pending';
            if (order.status === 'delivered') statusClass = 'status-delivered';
            else if (order.status === 'shipped') statusClass = 'status-shipped';
            else if (order.status === 'processing') statusClass = 'status-processing';
            
            const orderTotal = order.totals?.total || order.total || 0;
            
            html += `
                <div class="order-card">
                    <div class="order-header">
                        <div>
                            <span class="order-id">Order #${order.id}</span>
                            <div class="order-date">${orderDate}</div>
                        </div>
                        <span class="order-status ${statusClass}">${order.status || 'processing'}</span>
                    </div>
                    
                    <div class="order-items">
                        ${(order.items || []).slice(0, 2).map(item => `
                            <div class="order-item">
                                <img src="${item.thumbnail || 'https://via.placeholder.com/60'}" 
                                     alt="${item.title}" 
                                     class="order-item-image"
                                     onerror="this.src='https://via.placeholder.com/60'">
                                <div class="order-item-details">
                                    <div class="order-item-name">${item.title || 'Item'}</div>
                                    <div class="order-item-price">$${item.price?.toFixed(2) || '0.00'} × ${item.quantity || 1}</div>
                                </div>
                                <div class="order-item-total">$${((item.price || 0) * (item.quantity || 1)).toFixed(2)}</div>
                            </div>
                        `).join('')}
                        
                        ${(order.items || []).length > 2 ? `
                            <div style="text-align: center; padding: 0.5rem; color: #666;">
                                + ${(order.items || []).length - 2} more items
                            </div>
                        ` : ''}
                    </div>
                    
                    <div class="order-footer">
                        <div class="order-total">
                            Total: $${orderTotal.toFixed(2)}
                        </div>
                        <div class="order-actions">
                            <button onclick="dashboardManager.viewOrderDetails('${order.id}')" 
                                    class="btn btn-outline btn-small">
                                View Details
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        ordersList.innerHTML = html;
    },
    
    // Load wishlist
    async loadWishlist() {
        console.log('Loading wishlist...');
        
        const wishlistItems = document.getElementById('wishlistItems');
        const emptyWishlist = document.getElementById('emptyWishlist');
        
        if (!wishlistItems) {
            console.error('wishlistItems element not found');
            return;
        }
        
        // Load wishlist from localStorage
        const wishlist = JSON.parse(localStorage.getItem(`wishlist_${this.user.id}`)) || [];
        
        console.log('Wishlist items:', wishlist.length);
        
        if (wishlist.length === 0) {
            wishlistItems.innerHTML = '';
            if (emptyWishlist) emptyWishlist.style.display = 'block';
            return;
        }
        
        if (emptyWishlist) emptyWishlist.style.display = 'none';
        
        // Fetch product details for wishlist items
        let html = '';
        for (const item of wishlist) {
            try {
                // Try to get from products manager first
                let product = item;
                if (typeof productsManager !== 'undefined' && productsManager.products) {
                    const foundProduct = productsManager.products.find(p => p.id == item.id);
                    if (foundProduct) {
                        product = foundProduct;
                    }
                }
                
                html += `
                    <div class="product-card wishlist-item">
                        <button onclick="dashboardManager.removeFromWishlist(${item.id})" 
                                class="remove-wishlist" title="Remove from wishlist">
                            ×
                        </button>
                        <div class="product-image">
                            <img src="${product.thumbnail || 'https://via.placeholder.com/300x200?text=No+Image'}" 
                                 alt="${product.title}"
                                 onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
                        </div>
                        <div class="product-info">
                            <div class="product-category">${product.category || 'Product'}</div>
                            <h3 class="product-title">${product.title || 'Product'}</h3>
                            <div class="product-price">
                                <span class="current-price">$${product.price?.toFixed(2) || '0.00'}</span>
                            </div>
                            <div class="product-actions">
                                <button onclick="dashboardManager.addToCartFromWishlist(${item.id})" 
                                        class="btn-cart">
                                    Add to Cart
                                </button>
                                <button onclick="dashboardManager.viewProductFromWishlist(${item.id})" 
                                        class="btn-view">
                                    View Details
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            } catch (error) {
                console.error('Error loading wishlist item:', error);
            }
        }
        
        wishlistItems.innerHTML = html;
    },
    
    // Load cart preview
    loadCartPreview() {
        console.log('Loading cart preview...');
        
        const cartPreview = document.getElementById('cartPreview');
        const emptyCartPreview = document.getElementById('emptyCartPreview');
        
        if (!cartPreview) {
            console.error('cartPreview element not found');
            return;
        }
        
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        if (cart.length === 0) {
            cartPreview.innerHTML = '';
            if (emptyCartPreview) emptyCartPreview.style.display = 'block';
            return;
        }
        
        if (emptyCartPreview) emptyCartPreview.style.display = 'none';
        
        let html = '';
        let subtotal = 0;
        
        cart.slice(0, 3).forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            
            html += `
                <div class="cart-preview-item">
                    <img src="${item.thumbnail || 'https://via.placeholder.com/60'}" 
                         alt="${item.title}" 
                         class="cart-preview-image"
                         onerror="this.src='https://via.placeholder.com/60'">
                    <div class="cart-preview-details">
                        <div class="cart-preview-name">${item.title}</div>
                        <div class="cart-preview-price">$${item.price.toFixed(2)}</div>
                        <div class="cart-preview-quantity">Quantity: ${item.quantity}</div>
                    </div>
                    <div class="cart-preview-total">$${itemTotal.toFixed(2)}</div>
                </div>
            `;
        });
        
        if (cart.length > 3) {
            html += `
                <div style="text-align: center; padding: 1rem; color: #666;">
                    + ${cart.length - 3} more items in cart
                </div>
            `;
        }
        
        // Calculate totals
        const shipping = subtotal >= 50 ? 0 : 5.99;
        const tax = subtotal * 0.08;
        const total = subtotal + shipping + tax;
        
        html += `
            <div class="cart-preview-summary">
                <div style="display: flex; justify-content: space-between; padding: 1rem; border-top: 1px solid #eee;">
                    <strong>Subtotal:</strong>
                    <strong>$${subtotal.toFixed(2)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 0 1rem;">
                    <span>Shipping:</span>
                    <span>${shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 0 1rem 1rem 1rem;">
                    <span>Tax:</span>
                    <span>$${tax.toFixed(2)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 1rem; border-top: 1px solid #eee; font-weight: 600;">
                    <span>Total:</span>
                    <span>$${total.toFixed(2)}</span>
                </div>
                <button onclick="window.location.href='cart.html'" 
                        class="btn btn-primary" style="width: 100%; margin-top: 1rem;">
                    Go to Cart
                </button>
                <button onclick="window.location.href='checkout.html'" 
                        class="btn btn-success" style="width: 100%; margin-top: 0.5rem;">
                    Checkout Now
                </button>
            </div>
        `;
        
        cartPreview.innerHTML = html;
    },
    
    // Load settings
    loadSettings() {
        console.log('Loading settings...');
        
        // Load notification preferences
        const preferences = JSON.parse(localStorage.getItem(`preferences_${this.user.id}`)) || {
            emailNotifications: true,
            smsNotifications: false
        };
        
        const emailNotifications = document.getElementById('emailNotifications');
        const smsNotifications = document.getElementById('smsNotifications');
        
        if (emailNotifications) emailNotifications.checked = preferences.emailNotifications;
        if (smsNotifications) smsNotifications.checked = preferences.smsNotifications;
    },
    
    // Edit profile
    editProfile() {
        console.log('Opening edit profile modal...');
        
        // Fill form with current data
        const editName = document.getElementById('editName');
        const editEmail = document.getElementById('editEmail');
        const editPhone = document.getElementById('editPhone');
        
        if (editName) editName.value = this.user.name || '';
        if (editEmail) editEmail.value = this.user.email;
        if (editPhone) editPhone.value = this.user.phone || '';
        
        // Show modal
        const modal = document.getElementById('editProfileModal');
        if (modal) {
            modal.classList.add('active');
            modal.style.display = 'flex';
        }
    },
    
    // Save profile changes
    saveProfileChanges() {
        console.log('Saving profile changes...');
        
        const name = document.getElementById('editName').value.trim();
        const email = document.getElementById('editEmail').value.trim();
        const phone = document.getElementById('editPhone').value.trim();
        
        // Validate
        if (!name) {
            alert('Please enter your name');
            return;
        }
        
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            alert('Please enter a valid email address');
            return;
        }
        
        // Update user data
        const updates = { name, phone };
        if (email !== this.user.email) {
            updates.email = email;
        }
        
        // Update current user object
        this.user = { ...this.user, ...updates };
        
        // Update in storage
        if (localStorage.getItem('currentUser')) {
            localStorage.setItem('currentUser', JSON.stringify(this.user));
        } else if (sessionStorage.getItem('currentUser')) {
            sessionStorage.setItem('currentUser', JSON.stringify(this.user));
        }
        
        // Refresh display
        this.loadUserData();
        
        // Close modal
        this.closeModal();
        
        // Show success message
        this.showNotification('Profile updated successfully!', 'success');
        
        console.log('Profile updated:', updates);
    },
    
    // Close modal
    closeModal() {
        const modal = document.getElementById('editProfileModal');
        if (modal) {
            modal.classList.remove('active');
            modal.style.display = 'none';
        }
    },
    
    // View cart
    viewCart() {
        window.location.href = 'cart.html';
    },
    
    // View order details
    viewOrderDetails(orderId) {
        const orders = JSON.parse(localStorage.getItem(`orders_${this.user.id}`)) || [];
        const order = orders.find(o => o.id === orderId);
        
        if (!order) {
            alert('Order not found');
            return;
        }
        
        const orderDate = new Date(order.date).toLocaleDateString();
        
        const itemsList = (order.items || []).map(item => 
            `• ${item.title || 'Item'} x${item.quantity || 1}: $${((item.price || 0) * (item.quantity || 1)).toFixed(2)}`
        ).join('\n');
        
        const totals = order.totals || {};
        
        const details = `
            Order #${orderId}
            -------------------------
            Date: ${orderDate}
            Status: ${order.status || 'processing'}
            Payment: ${order.payment?.method || 'Credit Card'}
            
            Items:
            ${itemsList}
            
            -------------------------
            Subtotal: $${totals.subtotal?.toFixed(2) || '0.00'}
            Shipping: $${totals.shipping?.toFixed(2) || '0.00'}
            Tax: $${totals.tax?.toFixed(2) || '0.00'}
            Total: $${totals.total?.toFixed(2) || '0.00'}
            
            Thank you for your purchase!
        `;
        
        alert(details);
    },
    
    // Remove from wishlist
    removeFromWishlist(productId) {
        if (!this.user) return;
        
        let wishlist = JSON.parse(localStorage.getItem(`wishlist_${this.user.id}`)) || [];
        wishlist = wishlist.filter(item => item.id !== productId);
        localStorage.setItem(`wishlist_${this.user.id}`, JSON.stringify(wishlist));
        
        this.loadWishlist();
        this.updateStats();
        this.showNotification('Removed from wishlist', 'success');
    },
    
    // Clear wishlist
    clearWishlist() {
        if (!this.user) return;
        
        if (confirm('Are you sure you want to clear your entire wishlist?')) {
            localStorage.removeItem(`wishlist_${this.user.id}`);
            this.loadWishlist();
            this.updateStats();
            this.showNotification('Wishlist cleared', 'success');
        }
    },
    
    // Add to cart from wishlist
    addToCartFromWishlist(productId) {
        if (!this.user) return;
        
        const wishlist = JSON.parse(localStorage.getItem(`wishlist_${this.user.id}`)) || [];
        const product = wishlist.find(item => item.id === productId);
        
        if (!product) {
            this.showNotification('Product not found in wishlist', 'error');
            return;
        }
        
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                title: product.title,
                price: product.price,
                thumbnail: product.thumbnail,
                quantity: 1
            });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Update UI
        this.updateCartCount();
        this.loadCartPreview();
        this.updateStats();
        
        this.showNotification('Added to cart!', 'success');
    },
    
    // View product from wishlist
    viewProductFromWishlist(productId) {
        // Try to find product in products manager first
        if (typeof productsManager !== 'undefined' && productsManager.products) {
            const product = productsManager.products.find(p => p.id == productId);
            if (product) {
                sessionStorage.setItem('currentProduct', JSON.stringify(product));
                window.location.href = 'product-detail.html';
                return;
            }
        }
        
        // Fallback: use wishlist data
        const wishlist = JSON.parse(localStorage.getItem(`wishlist_${this.user.id}`)) || [];
        const product = wishlist.find(item => item.id === productId);
        
        if (product) {
            sessionStorage.setItem('currentProduct', JSON.stringify(product));
            window.location.href = 'product-detail.html';
        } else {
            alert('Product not found');
        }
    },
    
    // Change password
    changePassword() {
        const oldPassword = prompt('Enter your current password:');
        if (!oldPassword) return;
        
        const newPassword = prompt('Enter your new password (min 6 characters):');
        if (!newPassword || newPassword.length < 6) {
            alert('Password must be at least 6 characters');
            return;
        }
        
        const confirmPassword = prompt('Confirm your new password:');
        if (newPassword !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }
        
        // In a real app, I would call an API to change password
        alert('Password changed successfully! (Demo only)');
        this.showNotification('Password changed successfully', 'success');
    },
    
    // Save notification preferences
    saveNotificationPreferences() {
        const emailNotifications = document.getElementById('emailNotifications').checked;
        const smsNotifications = document.getElementById('smsNotifications').checked;
        
        const preferences = {
            emailNotifications,
            smsNotifications
        };
        
        localStorage.setItem(`preferences_${this.user.id}`, JSON.stringify(preferences));
        this.showNotification('Preferences saved', 'success');
    },
    
    // Export data
    exportData() {
        const userData = {
            user: this.user,
            orders: JSON.parse(localStorage.getItem(`orders_${this.user.id}`)) || [],
            wishlist: JSON.parse(localStorage.getItem(`wishlist_${this.user.id}`)) || [],
            preferences: JSON.parse(localStorage.getItem(`preferences_${this.user.id}`)) || {}
        };
        
        const dataStr = JSON.stringify(userData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `myshop-data-${this.user.id}-${Date.now()}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        this.showNotification('Data exported successfully!', 'success');
    },
    
    // Delete account
    deleteAccount() {
        if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            if (confirm('This will permanently delete all your data. Type "DELETE" to confirm:')) {
                // In a real app, this would call an API
                alert('Account deletion would be processed by your backend in a real application.');
                
                // For demo purposes, we'll just logout and clear some data
                localStorage.removeItem(`orders_${this.user.id}`);
                localStorage.removeItem(`wishlist_${this.user.id}`);
                localStorage.removeItem(`preferences_${this.user.id}`);
                
                // Logout
                if (typeof authManager !== 'undefined') {
                    authManager.logout();
                } else {
                    localStorage.removeItem('currentUser');
                    sessionStorage.removeItem('currentUser');
                    window.location.href = 'index.html';
                }
            }
        }
    },
    
    // Logout
    logout() {
        if (confirm('Are you sure you want to logout?')) {
            if (typeof authManager !== 'undefined') {
                authManager.logout();
            } else {
                localStorage.removeItem('currentUser');
                sessionStorage.removeItem('currentUser');
                window.location.href = 'index.html';
            }
        }
    },
    
    // Update cart count
    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const total = cart.reduce((sum, item) => sum + item.quantity, 0);
        const countElement = document.getElementById('cartCount');
        
        if (countElement) {
            countElement.textContent = total;
            countElement.style.display = total > 0 ? 'flex' : 'none';
        }
    },
    
    // Show notification
    showNotification(message, type = 'info') {
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            info: '#17a2b8',
            warning: '#ffc107'
        };
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 4px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
};

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Dashboard page loaded');
    dashboardManager.init();
});

// Make available globally
window.dashboardManager = dashboardManager;