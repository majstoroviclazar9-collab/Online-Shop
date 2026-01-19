

// Checkout Manager
const checkoutManager = {
    cart: [],
    orderDetails: {},
    
    // Initialize checkout
    init() {
        console.log('Initializing checkout...');
        
        // Check authentication
        if (!this.isLoggedIn()) {
            alert('Please login to checkout');
            window.location.href = 'login.html';
            return;
        }
        
        // Load cart
        this.loadCart();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Calculate totals
        this.calculateTotals();
        
        // Set default values
        this.setDefaultValues();
        
        // Add European countries to dropdown
        this.addEuropeanCountries();
    },
    
    // Check if user is logged in
    isLoggedIn() {
        const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        return user !== null;
    },
    
    // Load cart items
    loadCart() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        console.log('Cart loaded:', this.cart.length, 'items');
        
        if (this.cart.length === 0) {
            alert('Your cart is empty!');
            window.location.href = 'cart.html';
            return;
        }
        
        this.renderCartItems();
    },
    
    // Render cart items in checkout
    renderCartItems() {
        const container = document.getElementById('checkoutItems');
        if (!container) return;
        
        let html = '';
        this.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            html += `
                <div class="checkout-item">
                    <img src="${item.thumbnail || 'https://via.placeholder.com/80'}" 
                         alt="${item.title}" 
                         class="checkout-item-image">
                    <div class="checkout-item-details">
                        <div class="checkout-item-name">${item.title}</div>
                        <div class="checkout-item-price">$${item.price.toFixed(2)} each</div>
                        <div class="checkout-item-quantity">Quantity: ${item.quantity}</div>
                    </div>
                    <div class="checkout-item-total">$${itemTotal.toFixed(2)}</div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Form submission
        const form = document.getElementById('checkoutForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.processOrder();
            });
        }
        
        // Shipping method change
        document.querySelectorAll('input[name="shipping"]').forEach(radio => {
            radio.addEventListener('change', () => {
                this.calculateTotals();
            });
        });
        
        // Payment method change
        document.querySelectorAll('input[name="payment"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.togglePaymentFields(e.target.value);
            });
        });
        
        // Modal close button
        const closeBtn = document.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeConfirmation();
            });
        }
        
        // Close modal on background click
        const modal = document.getElementById('orderConfirmation');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeConfirmation();
                }
            });
        }
    },
    
    addEuropeanCountries() {
        const countrySelect = document.getElementById('country');
        if (!countrySelect) return;
        
        // Clear existing options except first
        while (countrySelect.options.length > 1) {
            countrySelect.remove(1);
        }
        
        const europeanCountries = [
            'Albania', 'Andorra', 'Armenia', 'Austria', 'Azerbaijan', 
            'Belarus', 'Belgium', 'Bosnia and Herzegovina', 'Bulgaria',
            'Croatia', 'Cyprus', 'Czech Republic', 'Denmark', 'Estonia',
            'Finland', 'France', 'Georgia', 'Germany', 'Greece', 'Hungary',
            'Iceland', 'Ireland', 'Italy', 'Kazakhstan', 'Kosovo', 'Latvia',
            'Liechtenstein', 'Lithuania', 'Luxembourg', 'Malta', 'Moldova',
            'Monaco', 'Montenegro', 'Netherlands', 'North Macedonia', 'Norway',
            'Poland', 'Portugal', 'Romania', 'Russia', 'San Marino', 'Serbia',
            'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'Switzerland', 'Turkey',
            'Ukraine', 'United Kingdom', 'Vatican City'
        ];
        
        europeanCountries.forEach(country => {
            const option = document.createElement('option');
            option.value = country;
            option.textContent = country;
            // Set Serbia as default European country
            if (country === 'Serbia') option.selected = true;
            countrySelect.appendChild(option);
        });
    },
    
    // Set default form values
    setDefaultValues() {
        const user = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || '{}');
        
        // Set user email if available
        const emailInput = document.getElementById('email');
        if (emailInput && user.email) {
            emailInput.value = user.email;
        }
        
        // Set user name if available
        const firstNameInput = document.getElementById('firstName');
        const lastNameInput = document.getElementById('lastName');
        if (user.name) {
            const names = user.name.split(' ');
            if (firstNameInput && names[0]) firstNameInput.value = names[0];
            if (lastNameInput && names[1]) lastNameInput.value = names[1];
        }
        
        // Set default European address
        document.getElementById('address').value = 'Knez Mihailova 1';
        document.getElementById('city').value = 'Belgrade';
        document.getElementById('state').value = 'Central Serbia';
        document.getElementById('zip').value = '11000';
        document.getElementById('phone').value = '+381 11 123 4567';
    },
    
    // Calculate order totals
    calculateTotals() {
        if (this.cart.length === 0) return;
        
        // Calculate subtotal
        const subtotal = this.cart.reduce((sum, item) => {
            return sum + (item.price * item.quantity);
        }, 0);
        
        // Get shipping cost
        const shippingRadio = document.querySelector('input[name="shipping"]:checked');
        let shippingCost = 5.99; // default standard shipping
        
        if (shippingRadio) {
            switch(shippingRadio.value) {
                case 'express':
                    shippingCost = 12.99;
                    break;
                case 'overnight':
                    shippingCost = 24.99;
                    break;
            }
        }
        
        // Calculate tax (VAT for Europe - 20%)
        const taxRate = 0.20;
        const tax = subtotal * taxRate;
        
        // Calculate total
        const total = subtotal + shippingCost + tax;
        
        // Update UI
        document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('shipping').textContent = `$${shippingCost.toFixed(2)}`;
        document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
        document.getElementById('total').textContent = `$${total.toFixed(2)}`;
        document.getElementById('orderTotal').textContent = total.toFixed(2);
        
        return { subtotal, shippingCost, tax, total };
    },
    
    // Toggle payment fields based on method
    togglePaymentFields(method) {
        const cardFields = document.getElementById('creditCardFields');
        if (!cardFields) return;
        
        if (method === 'credit') {
            cardFields.style.display = 'block';
        } else {
            cardFields.style.display = 'none';
        }
    },
    
    // Validate form
    validateForm() {
        const form = document.getElementById('checkoutForm');
        if (!form.checkValidity()) {
            alert('Please fill in all required fields correctly.');
            return false;
        }
        
        // Check terms agreement
        const terms = document.getElementById('terms');
        if (!terms.checked) {
            alert('Please agree to the Terms of Service and Privacy Policy.');
            return false;
        }
        
        return true;
    },
    
    // Process order - FIXED VERSION
    async processOrder() {
        console.log('Processing order...');
        
        // Validate form
        if (!this.validateForm()) {
            return;
        }
        
        // Show loading
        this.showLoading();
        
        try {
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Create order
            const order = this.createOrder();
            
            // Save order
            this.saveOrder(order);
            
            // Clear cart
            this.clearCart();
            
            // Hide loading
            this.hideLoading();
            
            // Show confirmation - This was missing!
            this.showConfirmation(order);
            
        } catch (error) {
            console.error('Order processing error:', error);
            this.hideLoading();
            alert('There was an error processing your order. Please try again.');
        }
    },
    
    // Create order object
    createOrder() {
        const totals = this.calculateTotals();
        const user = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser'));
        
        // Generate order ID
        const orderId = 'ORD-' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 1000);
        
        // Get form data
        const formData = {
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            firstName: document.getElementById('firstName').value,
            lastName: document.getElementById('lastName').value,
            address: document.getElementById('address').value,
            city: document.getElementById('city').value,
            state: document.getElementById('state').value,
            zip: document.getElementById('zip').value,
            country: document.getElementById('country').value
        };
        
        // Get shipping method
        const shippingMethod = document.querySelector('input[name="shipping"]:checked').value;
        const shippingMethods = {
            standard: 'Standard Shipping (5-7 days)',
            express: 'Express Shipping (2-3 days)',
            overnight: 'Overnight Shipping (Next day)'
        };
        
        // Get payment method
        const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
        const paymentMethods = {
            credit: 'Credit/Debit Card',
            paypal: 'PayPal',
            cod: 'Cash on Delivery'
        };
        
        // Calculate delivery date
        const deliveryDate = new Date();
        switch(shippingMethod) {
            case 'standard':
                deliveryDate.setDate(deliveryDate.getDate() + 7);
                break;
            case 'express':
                deliveryDate.setDate(deliveryDate.getDate() + 3);
                break;
            case 'overnight':
                deliveryDate.setDate(deliveryDate.getDate() + 1);
                break;
        }
        
        return {
            id: orderId,
            userId: user?.id || 'guest',
            date: new Date().toISOString(),
            status: 'processing',
            items: [...this.cart],
            shipping: {
                method: shippingMethods[shippingMethod],
                cost: totals.shippingCost,
                address: `${formData.address}, ${formData.city}, ${formData.state} ${formData.zip}, ${formData.country}`,
                estimatedDelivery: deliveryDate.toISOString()
            },
            payment: {
                method: paymentMethods[paymentMethod],
                lastFour: paymentMethod === 'credit' ? '4242' : null
            },
            customer: {
                name: `${formData.firstName} ${formData.lastName}`,
                email: formData.email,
                phone: formData.phone
            },
            totals: {
                subtotal: totals.subtotal,
                shipping: totals.shippingCost,
                tax: totals.tax,
                total: totals.total
            },
            notes: 'Demo order - not a real purchase'
        };
    },
    
    // Save order to localStorage
    saveOrder(order) {
        const user = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser'));
        
        if (user) {
            // Save to user's order history
            const userOrders = JSON.parse(localStorage.getItem(`orders_${user.id}`)) || [];
            userOrders.push(order);
            localStorage.setItem(`orders_${user.id}`, JSON.stringify(userOrders));
            console.log('Order saved to user history:', order.id);
        } else {
            // Save to temporary orders
            const guestOrders = JSON.parse(localStorage.getItem('guest_orders')) || [];
            guestOrders.push(order);
            localStorage.setItem('guest_orders', JSON.stringify(guestOrders));
            console.log('Order saved as guest:', order.id);
        }
        
        // Also save to recent orders for dashboard
        const recentOrders = JSON.parse(localStorage.getItem('recent_orders')) || [];
        recentOrders.unshift(order);
        localStorage.setItem('recent_orders', JSON.stringify(recentOrders.slice(0, 10)));
        
        return order;
    },
    
    // Clear cart after purchase
    clearCart() {
        localStorage.removeItem('cart');
        this.cart = [];
        
        // Update cart count in navigation
        this.updateCartCount();
        
        console.log('Cart cleared after purchase');
    },
    
    // Show loading state
    showLoading() {
        const submitBtn = document.querySelector('#checkoutForm button[type="submit"]');
        if (submitBtn) {
            submitBtn.innerHTML = '<span class="loading-spinner"></span> Processing...';
            submitBtn.disabled = true;
        }
    },
    
    // Hide loading state
    hideLoading() {
        const submitBtn = document.querySelector('#checkoutForm button[type="submit"]');
        if (submitBtn) {
            submitBtn.innerHTML = `Place Order ($<span id="orderTotal">${this.calculateTotals().total.toFixed(2)}</span>)`;
            submitBtn.disabled = false;
        }
    },
    
    // Show order confirmation - UPDATED
    showConfirmation(order) {
        console.log('Showing confirmation for order:', order.id);
        
        // Update confirmation details
        document.getElementById('orderId').textContent = order.id;
        
        const deliveryDate = new Date(order.shipping.estimatedDelivery);
        document.getElementById('deliveryDate').textContent = 
            deliveryDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
        
        document.getElementById('shippingAddress').textContent = order.shipping.address;
        document.getElementById('paidAmount').textContent = `$${order.totals.total.toFixed(2)}`;
        document.getElementById('paymentMethod').textContent = order.payment.method;
        
        // Show modal
        const modal = document.getElementById('orderConfirmation');
        if (modal) {
            modal.classList.add('active');
            modal.style.display = 'flex';
            
            // Scroll to top of modal
            modal.scrollTop = 0;
            
            // Add success animation
            setTimeout(() => {
                const icon = document.querySelector('.confirmation-icon');
                if (icon) {
                    icon.style.animation = 'bounce 0.5s ease';
                }
            }, 100);
        }
        
        // Play success sound
        this.playSuccessSound();
    },
    
    // Close confirmation modal
    closeConfirmation() {
        const modal = document.getElementById('orderConfirmation');
        if (modal) {
            modal.classList.remove('active');
            modal.style.display = 'none';
        }
    },
    
    // Play success sound
    playSuccessSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Success tone sequence
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
            oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
            oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
            
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (e) {
            console.log('Audio not supported:', e);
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
        
        // Update navigation manager if it exists
        if (typeof navigationManager !== 'undefined') {
            navigationManager.updateCartCount();
        }
    },
    
    // Continue shopping
    continueShopping() {
        this.closeConfirmation();
        window.location.href = 'products.html';
    },
    
    // View order details
    viewOrder() {
        const orderId = document.getElementById('orderId').textContent;
        this.closeConfirmation();
        
        // Redirect to dashboard orders section
        setTimeout(() => {
            window.location.href = 'dashboard.html#orders';
        }, 300);
    },
    
    // Print receipt
    printReceipt() {
        const orderId = document.getElementById('orderId').textContent;
        const order = this.getCurrentOrder(orderId);
        
        if (!order) {
            alert('Order details not found');
            return;
        }
        
        const receiptContent = this.generateReceiptContent(order);
        
        // Create print window
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Receipt - Order ${orderId}</title>
                    <style>
                        body { 
                            font-family: 'Courier New', monospace; 
                            padding: 20px;
                            max-width: 500px;
                            margin: 0 auto;
                        }
                        .receipt {
                            border: 2px solid #000;
                            padding: 20px;
                        }
                        .header {
                            text-align: center;
                            margin-bottom: 20px;
                            border-bottom: 1px dashed #000;
                            padding-bottom: 10px;
                        }
                        .item {
                            display: flex;
                            justify-content: space-between;
                            margin: 5px 0;
                        }
                        .total {
                            border-top: 2px solid #000;
                            margin-top: 10px;
                            padding-top: 10px;
                            font-weight: bold;
                        }
                        .footer {
                            text-align: center;
                            margin-top: 20px;
                            font-size: 12px;
                            color: #666;
                        }
                        @media print {
                            body { padding: 0; }
                            button { display: none; }
                        }
                    </style>
                </head>
                <body>
                    <div class="receipt">
                        <div class="header">
                            <h2>MYSHOP RECEIPT</h2>
                            <p>Order #${orderId}</p>
                            <p>${new Date(order.date).toLocaleString()}</p>
                        </div>
                        
                        <div class="items">
                            ${order.items.map(item => `
                                <div class="item">
                                    <span>${item.title} x${item.quantity}</span>
                                    <span>$${(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                            `).join('')}
                        </div>
                        
                        <div class="total">
                            <div class="item">
                                <span>Subtotal:</span>
                                <span>$${order.totals.subtotal.toFixed(2)}</span>
                            </div>
                            <div class="item">
                                <span>Shipping:</span>
                                <span>$${order.totals.shipping.toFixed(2)}</span>
                            </div>
                            <div class="item">
                                <span>Tax (20%):</span>
                                <span>$${order.totals.tax.toFixed(2)}</span>
                            </div>
                            <div class="item">
                                <span>TOTAL:</span>
                                <span>$${order.totals.total.toFixed(2)}</span>
                            </div>
                        </div>
                        
                        <div class="footer">
                            <p>Thank you for shopping with us!</p>
                            <p>Order Status: ${order.status}</p>
                            <p>Estimated Delivery: ${new Date(order.shipping.estimatedDelivery).toLocaleDateString()}</p>
                            <button onclick="window.print()" style="margin-top: 10px; padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">
                                Print Receipt
                            </button>
                        </div>
                    </div>
                </body>
            </html>
        `);
        printWindow.document.close();
    },
    
    // Get current order
    getCurrentOrder(orderId) {
        const user = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser'));
        if (!user) return null;
        
        const orders = JSON.parse(localStorage.getItem(`orders_${user.id}`)) || [];
        return orders.find(order => order.id === orderId);
    },
    
    // Generate receipt content
    generateReceiptContent(order) {
        return `
            =================================
                       MYSHOP RECEIPT
            =================================
            
            Order ID: ${order.id}
            Date: ${new Date(order.date).toLocaleString()}
            
            ---------------------------------
            ITEMS:
            ${order.items.map(item => 
                `${item.title} x${item.quantity}: $${(item.price * item.quantity).toFixed(2)}`
            ).join('\n')}
            
            ---------------------------------
            SUBTOTAL:      $${order.totals.subtotal.toFixed(2)}
            SHIPPING:      $${order.totals.shipping.toFixed(2)}
            TAX (20%):     $${order.totals.tax.toFixed(2)}
            TOTAL:         $${order.totals.total.toFixed(2)}
            
            ---------------------------------
            Payment: ${order.payment.method}
            Status: ${order.status}
            Delivery: ${new Date(order.shipping.estimatedDelivery).toLocaleDateString()}
            
            =================================
            Thank you for shopping with us!
            =================================
        `;
    }
};

// Initialize checkout
document.addEventListener('DOMContentLoaded', function() {
    console.log('Checkout page loaded');
    checkoutManager.init();
});

// Make available globally
window.checkoutManager = checkoutManager;