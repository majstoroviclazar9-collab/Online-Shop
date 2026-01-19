// Products Manager with Wishlist
const productsManager = {
    products: [],
    filteredProducts: [],
    currentUser: null,
    
    // Initialize
    init() {
        console.log('Products init started');
        this.currentUser = this.getCurrentUser();
        this.fetchProducts();
        this.setupEventListeners();
    },
    
    // Get current user
    getCurrentUser() {
        const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    },
    
    // Fetch products
    async fetchProducts() {
        try {
            console.log('Fetching products from json/articles.json');
            const response = await fetch('json/articles.json');
            
            if (!response.ok) {
                throw new Error('Failed to load products');
            }
            
            const data = await response.json();
            console.log('Products loaded:', data.products.length);
            
            this.products = data.products || [];
            this.filteredProducts = [...this.products];
            
            // Hide loading
            const loading = document.getElementById('loading');
            if (loading) loading.style.display = 'none';
            
            // Render products
            this.renderProducts();
            
        } catch (error) {
            console.error('Fetch error:', error);
            this.showError(error.message);
        }
    },
    
    // Show error
    showError(message) {
        const loading = document.getElementById('loading');
        if (!loading) return;
        
        loading.innerHTML = `
            <div style="text-align: center; padding: 3rem;">
                <h4 style="color: #dc3545;">Error Loading Products</h4>
                <p>${message}</p>
                <button onclick="window.productsManager.fetchProducts()" 
                        class="btn btn-primary" style="margin-top: 1rem;">
                    Try Again
                </button>
                <button onclick="window.productsManager.useDemoData()" 
                        class="btn btn-outline" style="margin-top: 1rem;">
                    Use Demo Products
                </button>
            </div>
        `;
    },
    
    // Use demo data
    useDemoData() {
        console.log('Using demo data');
        this.products = [
            {
                id: 1,
                title: "Essence Mascara Lash Princess",
                description: "Popular mascara",
                category: "beauty",
                price: 9.99,
                rating: 4.5,
                stock: 50,
                thumbnail: "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp"
            },
            {
                id: 2,
                title: "Eyeshadow Palette",
                description: "Beautiful eyeshadow",
                category: "beauty",
                price: 19.99,
                rating: 4.2,
                stock: 30,
                thumbnail: "https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/thumbnail.webp"
            },
            {
                id: 3,
                title: "Calvin Klein CK One",
                description: "Classic fragrance",
                category: "fragrances",
                price: 49.99,
                rating: 4.7,
                stock: 20,
                thumbnail: "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp"
            }
        ];
        
        this.filteredProducts = [...this.products];
        const loading = document.getElementById('loading');
        if (loading) loading.style.display = 'none';
        this.renderProducts();
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Search
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('keyup', (e) => {
                if (e.key === 'Enter') {
                    this.searchProducts();
                }
            });
        }
        
        // Filter buttons
        const applyBtn = document.querySelector('button[onclick*="applyFilters"]');
        if (applyBtn) {
            applyBtn.onclick = () => this.applyFilters();
        }
        
        const clearBtn = document.querySelector('button[onclick*="clearFilters"]');
        if (clearBtn) {
            clearBtn.onclick = () => this.clearFilters();
        }
        
        // Category and rating filters
        document.querySelectorAll('.category-checkbox, .rating-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.applyFilters();
            });
        });
        
        // Category dropdown
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => {
                this.applyFilters();
            });
        }
        
        // Sort dropdown
        const sortFilter = document.getElementById('sortFilter');
        if (sortFilter) {
            sortFilter.addEventListener('change', () => {
                this.applyFilters();
            });
        }
        
        // Price slider
        const priceSlider = document.getElementById('priceSlider');
        if (priceSlider) {
            priceSlider.addEventListener('input', (e) => {
                document.getElementById('priceValue').textContent = e.target.value;
                this.applyFilters();
            });
        }
    },
    
    // Search products
    searchProducts() {
        const searchInput = document.getElementById('searchInput');
        if (!searchInput) return;
        
        this.currentFilters = this.currentFilters || {};
        this.currentFilters.search = searchInput.value.toLowerCase();
        this.applyFilters();
    },
    
    // Apply filters
    applyFilters() {
        if (!this.currentFilters) {
            this.currentFilters = {
                search: '',
                category: '',
                categories: [],
                minRating: 0,
                maxPrice: 2500,
                sortBy: 'default'
            };
        }
        
        // Get filter values
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            this.currentFilters.search = searchInput.value.toLowerCase();
        }
        
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            this.currentFilters.category = categoryFilter.value;
        }
        
        const sortFilter = document.getElementById('sortFilter');
        if (sortFilter) {
            this.currentFilters.sortBy = sortFilter.value;
        }
        
        const priceSlider = document.getElementById('priceSlider');
        if (priceSlider) {
            this.currentFilters.maxPrice = parseInt(priceSlider.value);
        }
        
        // Get selected categories
        this.currentFilters.categories = [];
        document.querySelectorAll('.category-checkbox:checked').forEach(cb => {
            this.currentFilters.categories.push(cb.value);
        });
        
        // Get min rating
        const checkedRatings = Array.from(document.querySelectorAll('.rating-checkbox:checked'))
            .map(cb => parseInt(cb.value));
        this.currentFilters.minRating = checkedRatings.length > 0 ? Math.max(...checkedRatings) : 0;
        
        // Start filtering
        let filtered = [...this.products];
        
        // Search filter
        if (this.currentFilters.search) {
            filtered = filtered.filter(product => 
                product.title.toLowerCase().includes(this.currentFilters.search) ||
                product.description.toLowerCase().includes(this.currentFilters.search) ||
                (product.brand && product.brand.toLowerCase().includes(this.currentFilters.search))
            );
        }
        
        // Category filter (dropdown)
        if (this.currentFilters.category) {
            filtered = filtered.filter(product => 
                product.category === this.currentFilters.category
            );
        }
        
        // Category filter (checkboxes)
        if (this.currentFilters.categories.length > 0) {
            filtered = filtered.filter(product => 
                this.currentFilters.categories.includes(product.category)
            );
        }
        
        // Price filter
        filtered = filtered.filter(product => 
            product.price <= this.currentFilters.maxPrice
        );
        
        // Rating filter
        if (this.currentFilters.minRating > 0) {
            filtered = filtered.filter(product => 
                product.rating >= this.currentFilters.minRating
            );
        }
        
        // Sorting
        switch(this.currentFilters.sortBy) {
            case 'price-low':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                filtered.sort((a, b) => b.rating - a.rating);
                break;
            case 'name':
                filtered.sort((a, b) => a.title.localeCompare(b.title));
                break;
        }
        
        this.filteredProducts = filtered;
        this.renderProducts();
    },
    
    // Clear filters
    clearFilters() {
        // Reset inputs
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = '';
        
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) categoryFilter.value = '';
        
        const sortFilter = document.getElementById('sortFilter');
        if (sortFilter) sortFilter.value = 'default';
        
        const priceSlider = document.getElementById('priceSlider');
        const priceValue = document.getElementById('priceValue');
        if (priceSlider) priceSlider.value = 2500;
        if (priceValue) priceValue.textContent = '2500';
        
        // Uncheck checkboxes
        document.querySelectorAll('.category-checkbox, .rating-checkbox').forEach(cb => {
            cb.checked = false;
        });
        
        // Reset filters
        this.currentFilters = {
            search: '',
            category: '',
            categories: [],
            minRating: 0,
            maxPrice: 2500,
            sortBy: 'default'
        };
        
        this.filteredProducts = [...this.products];
        this.renderProducts();
        console.log('Filters cleared');
    },
    
    // Render products
    renderProducts() {
        const productsList = document.getElementById('productsList');
        const noProducts = document.getElementById('noProducts');
        
        if (!productsList) {
            console.error('productsList element not found');
            return;
        }
        
        if (this.filteredProducts.length === 0) {
            productsList.innerHTML = '';
            if (noProducts) noProducts.style.display = 'block';
            return;
        }
        
        if (noProducts) noProducts.style.display = 'none';
        
        let html = '';
        this.filteredProducts.forEach(product => {
            // Check if product is in wishlist
            const isInWishlist = this.isInWishlist(product.id);
            const wishlistClass = isInWishlist ? 'wishlist-active' : '';
            const wishlistIcon = isInWishlist ? '❤️' : '🤍';
            
            html += `
                <div class="product-card">
                    <button class="wishlist-btn ${wishlistClass}" 
                            data-id="${product.id}"
                            title="${isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}">
                        ${wishlistIcon}
                    </button>
                    <div class="product-image">
                        <img src="${product.thumbnail || 'https://via.placeholder.com/300x200'}" 
                             alt="${product.title}">
                    </div>
                    <div class="product-info">
                        <div class="product-category">${product.category}</div>
                        <h3 class="product-title">${product.title}</h3>
                        <div class="product-price">$${product.price.toFixed(2)}</div>
                        <div class="product-rating">⭐ ${product.rating.toFixed(1)}</div>
                        <div class="product-stock">
                            ${product.stock > 10 ? 'In Stock' : 'Low Stock'} (${product.stock})
                        </div>
                        <div class="product-actions">
                            <button class="btn-view" data-id="${product.id}">View Details</button>
                            <button class="btn-cart" data-id="${product.id}">Add to Cart</button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        productsList.innerHTML = html;
        
        // Add event listeners
        this.addProductEventListeners();
    },
    
    // Add event listeners to product elements
    addProductEventListeners() {
        // View buttons
        document.querySelectorAll('.btn-view').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                this.viewProduct(id);
            });
        });
        
        // Cart buttons
        document.querySelectorAll('.btn-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                this.addToCart(id);
            });
        });
        
        // Wishlist buttons
        document.querySelectorAll('.wishlist-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = e.target.getAttribute('data-id');
                this.toggleWishlist(id);
            });
        });
    },
    
    // Check if product is in wishlist
    isInWishlist(productId) {
        if (!this.currentUser) return false;
        
        const wishlist = JSON.parse(localStorage.getItem(`wishlist_${this.currentUser.id}`)) || [];
        return wishlist.some(item => item.id == productId);
    },
    
    // Toggle wishlist
    toggleWishlist(productId) {
        if (!this.currentUser) {
            this.showNotification('Please login to use wishlist', 'error');
            window.location.href = 'login.html';
            return;
        }
        
        const product = this.products.find(p => p.id == productId);
        if (!product) return;
        
        let wishlist = JSON.parse(localStorage.getItem(`wishlist_${this.currentUser.id}`)) || [];
        const existingIndex = wishlist.findIndex(item => item.id == productId);
        
        if (existingIndex > -1) {
            // Remove from wishlist
            wishlist.splice(existingIndex, 1);
            this.showNotification('Removed from wishlist', 'info');
        } else {
            // Add to wishlist
            wishlist.push({
                id: product.id,
                title: product.title,
                price: product.price,
                thumbnail: product.thumbnail,
                category: product.category,
                addedAt: new Date().toISOString()
            });
            this.showNotification('Added to wishlist!', 'success');
        }
        
        localStorage.setItem(`wishlist_${this.currentUser.id}`, JSON.stringify(wishlist));
        
        // Update UI
        this.renderProducts();
        
        // Update dashboard if on dashboard page
        if (typeof dashboardManager !== 'undefined') {
            dashboardManager.updateStats();
        }
    },
    
    // View product
    viewProduct(productId) {
        const product = this.products.find(p => p.id == productId);
        if (product) {
            sessionStorage.setItem('currentProduct', JSON.stringify(product));
            window.location.href = 'product-detail.html';
        }
    },
    
    // Add to cart
    addToCart(productId) {
        const product = this.products.find(p => p.id == productId);
        if (!product) return;
        
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existing = cart.find(item => item.id == productId);
        
        if (existing) {
            existing.quantity += 1;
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
        this.showNotification(`${product.title} added to cart!`);
        this.updateCartCount();
        
        // Update dashboard if on dashboard page
        if (typeof dashboardManager !== 'undefined') {
            dashboardManager.updateStats();
            dashboardManager.loadCartPreview();
        }
    },
    
    // Show notification
    showNotification(message, type = 'success') {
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
            background: ${colors[type] || colors.success};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 4px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        `;
        
        // Add animation styles if not already added
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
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
    }
};

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing products');
    if (window.productsManager) {
        window.productsManager.init();
    }
});

// Make available globally
window.productsManager = productsManager;
window.searchProducts = () => window.productsManager.searchProducts();
window.applyFilters = () => window.productsManager.applyFilters();
window.clearFilters = () => window.productsManager.clearFilters();