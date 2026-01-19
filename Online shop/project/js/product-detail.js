// Product Detail Manager
const productDetailManager = {
    product: null,

    // Initialize product detail
    init() {
        this.loadProduct();
        this.renderProductDetail();
    },

    // Load product from session storage
    loadProduct() {
        const productData = sessionStorage.getItem('currentProduct');
        if (productData) {
            this.product = JSON.parse(productData);
            document.getElementById('loading').style.display = 'none';
        } else {
            // If no product in session, redirect to products page
            window.location.href = 'products.html';
        }
    },

    // Render product detail
    renderProductDetail() {
        if (!this.product) return;

        const detailContainer = document.getElementById('productDetail');
        
        const discount = this.product.discountPercentage ? Math.round(this.product.discountPercentage) : 0;
        const originalPrice = this.product.price / (1 - discount / 100);
        const ratingStars = '★'.repeat(Math.floor(this.product.rating)) + '☆'.repeat(5 - Math.floor(this.product.rating));
        
        detailContainer.innerHTML = `
            <div class="product-detail-container">
                <div class="product-images">
                    <div class="main-image">
                        <img src="${this.product.thumbnail || this.product.images[0]}" 
                             alt="${this.product.title}" id="mainImage"
                             onerror="this.src='https://via.placeholder.com/500x400?text=No+Image'">
                    </div>
                    <div class="image-thumbnails">
                        ${(this.product.images || []).map((img, index) => `
                            <img src="${img}" alt="Thumbnail ${index + 1}" 
                                 class="thumbnail ${index === 0 ? 'active' : ''}"
                                 onclick="productDetailManager.changeImage('${img}')"
                                 onerror="this.style.display='none'">
                        `).join('')}
                    </div>
                </div>
                
                <div class="product-info-detail">
                    <div class="product-category">${this.product.category}</div>
                    <h1 class="product-title-detail">${this.product.title}</h1>
                    
                    <div class="product-brand">
                        <strong>Brand:</strong> ${this.product.brand || 'Not specified'}
                    </div>
                    
                    <div class="product-rating-detail">
                        <span class="stars">${ratingStars}</span>
                        <span class="rating-value">${this.product.rating.toFixed(1)} (${this.product.reviews?.length || 0} reviews)</span>
                    </div>
                    
                    <div class="product-price-detail">
                        <span class="current-price">$${this.product.price.toFixed(2)}</span>
                        ${discount > 0 ? `
                            <span class="original-price">$${originalPrice.toFixed(2)}</span>
                            <span class="discount">Save ${discount}%</span>
                        ` : ''}
                    </div>
                    
                    <div class="product-description">
                        <h3>Description</h3>
                        <p>${this.product.description}</p>
                    </div>
                    
                    <div class="product-specs">
                        <h3>Product Details</h3>
                        <div class="specs-grid">
                            <div class="spec-item">
                                <strong>Availability:</strong>
                                <span class="${this.product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
                                    ${this.product.stock > 0 ? 'In Stock' : 'Out of Stock'} (${this.product.stock} units)
                                </span>
                            </div>
                            <div class="spec-item">
                                <strong>SKU:</strong> ${this.product.sku || 'N/A'}
                            </div>
                            <div class="spec-item">
                                <strong>Weight:</strong> ${this.product.weight || 'N/A'} units
                            </div>
                            <div class="spec-item">
                                <strong>Shipping:</strong> ${this.product.shippingInformation || 'Standard Shipping'}
                            </div>
                            <div class="spec-item">
                                <strong>Warranty:</strong> ${this.product.warrantyInformation || 'Manufacturer Warranty'}
                            </div>
                        </div>
                    </div>
                    
                    <div class="product-actions-detail">
                        <div class="quantity-selector">
                            <label for="quantity">Quantity:</label>
                            <input type="number" id="quantity" min="1" max="${this.product.stock}" value="1">
                        </div>
                        
                        <div class="action-buttons">
                            <button onclick="productDetailManager.addToCartDetail()" class="btn btn-primary btn-large">
                                Add to Cart
                            </button>
                            <button onclick="productDetailManager.buyNow()" class="btn btn-success btn-large">
                                Buy Now
                            </button>
                        </div>
                    </div>
                    
                    ${this.product.reviews && this.product.reviews.length > 0 ? `
                        <div class="product-reviews">
                            <h3>Customer Reviews</h3>
                            <div class="reviews-list">
                                ${this.product.reviews.map(review => `
                                    <div class="review-item">
                                        <div class="review-header">
                                            <span class="reviewer">${review.reviewerName}</span>
                                            <span class="review-date">${new Date(review.date).toLocaleDateString()}</span>
                                            <span class="review-rating">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
                                        </div>
                                        <p class="review-comment">${review.comment}</p>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    },

    // Change main image
    changeImage(imageUrl) {
        const mainImage = document.getElementById('mainImage');
        if (mainImage) {
            mainImage.src = imageUrl;
        }
        
        // Update active thumbnail
        document.querySelectorAll('.thumbnail').forEach(thumb => {
            thumb.classList.remove('active');
            if (thumb.src.includes(imageUrl)) {
                thumb.classList.add('active');
            }
        });
    },

    // Add to cart from detail page
    addToCartDetail() {
        if (!authManager.isLoggedIn()) {
            alert('Please login to add items to cart');
            window.location.href = 'login.html';
            return;
        }

        const quantity = parseInt(document.getElementById('quantity').value) || 1;
        
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existingItem = cart.find(item => item.id === this.product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                id: this.product.id,
                title: this.product.title,
                price: this.product.price,
                thumbnail: this.product.thumbnail,
                quantity: quantity
            });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Show notification
        this.showNotification(`${quantity} × ${this.product.title} added to cart!`, 'success');
        
        // Update cart count
        this.updateCartCount();
    },

    // Buy now (redirect to checkout)
    buyNow() {
        if (!authManager.isLoggedIn()) {
            alert('Please login to proceed with purchase');
            window.location.href = 'login.html';
            return;
        }

        const quantity = parseInt(document.getElementById('quantity').value) || 1;
        
        // For now, just add to cart and redirect to cart page
        this.addToCartDetail();
        setTimeout(() => {
            window.location.href = 'cart.html';
        }, 500);
    },

    // Show notification
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#007bff'};
            color: white;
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

    // Update cart count
    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        const cartCount = document.getElementById('cartCount');
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'inline-flex' : 'none';
        }
    }
};

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    productDetailManager.init();
});