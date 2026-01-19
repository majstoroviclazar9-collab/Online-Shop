// Cart Manager
const cartManager = {
    cart: [],
    itemToRemove: null,
    
    // Initialize cart
    init() {
        console.log('Cart Manager initializing...');
        this.loadCart();
        this.setupEventListeners();
    },
    
    // Load cart from localStorage
    loadCart() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        console.log('Cart loaded:', this.cart.length, 'items');
        
        if (this.cart.length === 0) {
            this.showEmptyCart();
        } else {
            this.renderCart();
            this.calculateTotals();
        }
        
        // Update cart count in navigation
        this.updateCartCount();
    },
    
    // Show empty cart message
    showEmptyCart() {
        const cartItems = document.getElementById('cartItems');
        const cartEmpty = document.getElementById('cartEmpty');
        const recentProducts = document.getElementById('recentProducts');
        
        if (cartItems) cartItems.innerHTML = '';
        if (cartEmpty) cartEmpty.style.display = 'block';
        if (recentProducts) recentProducts.style.display = 'none';
    },
    
    // Render cart items
    renderCart() {
        const cartItems = document.getElementById('cartItems');
        const cartEmpty = document.getElementById('cartEmpty');
        const recentProducts = document.getElementById('recentProducts');
        
        if (!cartItems) return;
        
        if (this.cart.length === 0) {
            this.showEmptyCart();
            return;
        }
        
        if (cartEmpty) cartEmpty.style.display = 'none';
        if (recentProducts) recentProducts.style.display = 'block';
        
        let html = '';
        this.cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            html += `
                <div class="cart-item" data-index="${index}">
                    <div class="cart-item-image">
                        <img src="${item.thumbnail || 'https://via.placeholder.com/100'}" 
                             alt="${item.title}">
                    </div>
                    <div class="cart-item-details">
                        <h4 class="cart-item-title">${item.title}</h4>
                        <p class="cart-item-price">$${item.price.toFixed(2)} each</p>
                        <p class="cart-item-sku">SKU: ${item.id}</p>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn minus" onclick="cartManager.updateQuantity(${index}, ${item.quantity - 1})">-</button>
                        <input type="number" 
                               value="${item.quantity}" 
                               min="1" 
                               max="99" 
                               onchange="cartManager.updateQuantity(${index}, this.value)">
                        <button class="quantity-btn plus" onclick="cartManager.updateQuantity(${index}, ${item.quantity + 1})">+</button>
                    </div>
                    <div class="cart-item-total">
                        $${itemTotal.toFixed(2)}
                    </div>
                    <div class="cart-item-actions">
                        <button onclick="cartManager.addToWishlist(${index})" 
                                class="btn-wishlist" title="Add to wishlist">
                            ♥
                        </button>
                        <button onclick="cartManager.showRemoveModal(${index})" 
                                class="btn-remove" title="Remove item">
                            ×
                        </button>
                    </div>
                </div>
            `;
        });
        
        cartItems.innerHTML = html;
    },
    
    // Update item quantity
    updateQuantity(index, newQuantity) {
        newQuantity = parseInt(newQuantity);
        
        if (isNaN(newQuantity) || newQuantity < 1) {
            this.showRemoveModal(index);
            return;
        }
        
        if (newQuantity > 99) {
            newQuantity = 99;
        }
        
        this.cart[index].quantity = newQuantity;
        this.saveCart();
        this.renderCart();
        this.calculateTotals();
        this.updateCartCount();
    },
    
    // Show remove confirmation modal
    showRemoveModal(index) {
        this.itemToRemove = index;
        const modal = document.getElementById('removeModal');
        if (modal) {
            modal.classList.add('active');
            modal.style.display = 'flex';
        }
    },
    
    // Close remove modal
    closeRemoveModal() {
        this.itemToRemove = null;
        const modal = document.getElementById('removeModal');
        if (modal) {
            modal.classList.remove('active');
            modal.style.display = 'none';
        }
    },
    
    // Confirm item removal
    confirmRemove() {
        if (this.itemToRemove !== null) {
            this.cart.splice(this.itemToRemove, 1);
            this.saveCart();
            this.renderCart();
            this.calculateTotals();
            this.updateCartCount();
            this.closeRemoveModal();
            
            this.showNotification('Item removed from cart', 'info');
        }
    },
    
    // Add item to wishlist from cart
    addToWishlist(index) {
        const item = this.cart[index];
        const user = this.getCurrentUser();
        
        if (!user) {
            alert('Please login to add items to wishlist');
            window.location.href = 'login.html';
            return;
        }
        
        let wishlist = JSON.parse(localStorage.getItem(`wishlist_${user.id}`)) || [];
        
        // Check if already in wishlist
        if (wishlist.some(wishItem => wishItem.id === item.id)) {
            this.showNotification('Already in wishlist!', 'info');
            return;
        }
        
        // Add to wishlist
        wishlist.push({
            id: item.id,
            title: item.title,
            price: item.price,
            thumbnail: item.thumbnail,
            category: item.category
        });
        
        localStorage.setItem(`wishlist_${user.id}`, JSON.stringify(wishlist));
        this.showNotification('Added to wishlist!', 'success');
        
        // Update dashboard if on dashboard
        if (typeof dashboardManager !== 'undefined') {
            dashboardManager.updateStats();
        }
    },
    
    // Calculate cart totals
    calculateTotals() {
        if (this.cart.length === 0) {
            document.getElementById('subtotal').textContent = '0.00';
            document.getElementById('tax').textContent = '0.00';
            document.getElementById('total').textContent = '0.00';
            return;
        }
        
        // Calculate subtotal
        const subtotal = this.cart.reduce((sum, item) => {
            return sum + (item.price * item.quantity);
        }, 0);
        
        // Calculate shipping (free over $50)
        let shipping = 5.99;
        if (subtotal >= 50) {
            shipping = 0;
        }
        
        // Calculate tax (8%)
        const taxRate = 0.08;
        const tax = subtotal * taxRate;
        
        // Calculate total
        const total = subtotal + shipping + tax;
        
        // Update UI
        document.getElementById('subtotal').textContent = subtotal.toFixed(2);
        document.getElementById('shipping').textContent = shipping.toFixed(2);
        document.getElementById('tax').textContent = tax.toFixed(2);
        document.getElementById('total').textContent = total.toFixed(2);
        
        // Update shipping note
        const shippingNote = document.querySelector('.shipping-note p:first-child');
        if (shippingNote) {
            if (subtotal >= 50) {
                shippingNote.innerHTML = '✅ <strong>FREE SHIPPING</strong> applied!';
                shippingNote.style.color = '#28a745';
            } else {
                const needed = (50 - subtotal).toFixed(2);
                shippingNote.innerHTML = `✅ Add $${needed} more for free shipping`;
                shippingNote.style.color = '#666';
            }
        }
        
        return { subtotal, shipping, tax, total };
    },
    
    // Proceed to checkout
    proceedToCheckout() {
        if (this.cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        
        // Check if user is logged in
        const user = this.getCurrentUser();
        if (!user) {
            if (confirm('Please login to checkout. Would you like to login now?')) {
                window.location.href = 'login.html';
            }
            return;
        }
        
        // Redirect to checkout page
        window.location.href = 'checkout.html';
    },
    
    // Save cart to localStorage
    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
        console.log('Cart saved:', this.cart.length, 'items');
    },
    
    // Get current user
    getCurrentUser() {
        const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    },
    
    // Update cart count in navigation
    updateCartCount() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartCount = document.getElementById('cartCount');
        
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    },
    
    // Show notification
    showNotification(message, type = 'info') {
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            info: '#17a2b8'
        };
        
        const notification = document.createElement('div');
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
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Close modal on background click
        const modal = document.getElementById('removeModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeRemoveModal();
                }
            });
        }
        
        // Quantity input changes
        document.addEventListener('change', (e) => {
            if (e.target && e.target.matches('.cart-item-quantity input')) {
                const index = parseInt(e.target.closest('.cart-item').dataset.index);
                const newQuantity = parseInt(e.target.value);
                this.updateQuantity(index, newQuantity);
            }
        });
        
        // Load recent products
        this.loadRecentProducts();
    },
    
    // Load recently viewed products
    loadRecentProducts() {
        const recentProductsList = document.getElementById('recentProductsList');
        if (!recentProductsList) return;
        
        // Get recently viewed products from localStorage
        const recentProducts = JSON.parse(localStorage.getItem('recently_viewed')) || [];
        
        if (recentProducts.length === 0) {
            document.getElementById('recentProducts').style.display = 'none';
            return;
        }
        
        let html = '';
        recentProducts.slice(0, 4).forEach(product => {
            html += `
                <div class="product-card">
                    <div class="product-image">
                        <img src="${product.thumbnail || 'https://via.placeholder.com/300x200'}" 
                             alt="${product.title}">
                    </div>
                    <div class="product-info">
                        <div class="product-category">${product.category}</div>
                        <h3 class="product-title">${product.title}</h3>
                        <div class="product-price">$${product.price.toFixed(2)}</div>
                        <div class="product-actions">
                            <button onclick="cartManager.addProductToCart(${product.id})" 
                                    class="btn-cart">
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        recentProductsList.innerHTML = html;
    },
    
    // Add product to cart from recent products
    addProductToCart(productId) {
        // In a real app, would fetch the product details
        const product = {
            id: productId,
            title: 'Product ' + productId,
            price: 19.99,
            thumbnail: 'https://via.placeholder.com/100',
            quantity: 1
        };
        
        const existingItem = this.cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push(product);
        }
        
        this.saveCart();
        this.renderCart();
        this.calculateTotals();
        this.updateCartCount();
        
        this.showNotification('Product added to cart!', 'success');
    }
};

// Initialize cart when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Cart page loaded');
    cartManager.init();
});

// Make available globally
window.cartManager = cartManager;
