// ============================================
// ADNAN DEALS - PROFESSIONAL E-COMMERCE SCRIPT
// Version: 3.9.0 (FULL ULTIMATE EDITION - WITHOUT WISHLIST)
// Features: Google Sheets API, Cart, Search, WhatsApp Order, 
//           Mobile Sidebar, EasyPaisa Transaction ID, Out of Stock Protection, 
//           Enter Key Search, View All Button, 8 Products Limit on Home,
//           Thumbnail Loading Skeleton on Product Detail Page,
//           Fixed Toast Notifications, Fixed Cart Icon Error,
//           Stock Alert with WhatsApp Notification
// Author: Adnan Deals
// Last Updated: April 2026
// ============================================

(function() {
    'use strict';
    
    // ==================== STATE MANAGEMENT ====================
    let state = {
        products: [],
        filteredProducts: [],
        cart: [],
        currentCategory: 'all',
        currentSearchQuery: '',
        isLoading: true,
        cartDrawerOpen: false,
        searchModalOpen: false,
        selectedPaymentMethod: 'cod',
        currentSlide: 0,
        sliderInterval: null,
        showingAllProducts: false
    };
    
    // ==================== DOM ELEMENTS ====================
    let elements = {};
    
    // ==================== INITIALIZATION ====================
    document.addEventListener('DOMContentLoaded', async function() {
        console.log('🚀 Adnan Deals Initializing...');
        
        initializeElements();
        await loadConfig();
        await fetchProducts();
        loadCartFromStorage();
        initializeUI();
        setupEventListeners();
        startHeroSlider();
        updateSidebarCategories();
        
        console.log('✅ Adnan Deals Ready!');
    });
    
    // ==================== DOM ELEMENT INITIALIZATION ====================
    function initializeElements() {
        elements = {
            header: document.querySelector('.header'),
            cartIcon: document.querySelector('.cart-icon'),
            cartCount: document.querySelector('.cart-count'),
            menuIcon: document.querySelector('.menu-icon'),
            userIcon: document.querySelector('.user-icon'),
            desktopSearchInput: document.querySelector('.desktop-search input'),
            searchSuggestions: document.querySelector('.search-suggestions'),
            searchIconMobile: document.querySelector('.search-icon-mobile'),
            searchModal: document.querySelector('.search-modal'),
            searchModalInput: document.querySelector('.search-modal-input'),
            searchModalResults: document.querySelector('.search-modal-results'),
            closeSearch: document.querySelector('.close-search'),
            categoriesList: document.querySelector('.categories-list'),
            productsGrid: document.querySelector('.products-grid'),
            cartOverlay: document.querySelector('.cart-overlay'),
            cartDrawer: document.querySelector('.cart-drawer'),
            cartItemsContainer: document.querySelector('.cart-items'),
            cartTotal: document.querySelector('.cart-total span:last-child'),
            closeCart: document.querySelector('.close-cart'),
            placeOrderBtn: document.querySelector('.place-order-btn'),
            sliderContainer: document.querySelector('.slider-container'),
            sliderPrev: document.querySelector('.slider-prev'),
            sliderNext: document.querySelector('.slider-next'),
            sliderDots: document.querySelector('.slider-dots'),
            sidebarOverlay: document.querySelector('.sidebar-overlay'),
            mobileSidebar: document.querySelector('.mobile-sidebar'),
            closeSidebar: document.querySelector('.close-sidebar'),
            sidebarCategoriesList: document.getElementById('sidebar-categories-list'),
            sidebarAllProducts: document.getElementById('sidebar-all-products'),
            footer: document.querySelector('.footer'),
            toastContainer: document.querySelector('.toast-container') || createToastContainer(),
            viewAllBtn: document.getElementById('view-all-products-btn')
        };
        
        function createToastContainer() {
            const container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
            return container;
        }
    }
    
    // ==================== UPDATE SIDEBAR CATEGORIES ====================
    function updateSidebarCategories() {
        if (elements.sidebarCategoriesList && window.CONFIG && window.CONFIG.categories) {
            elements.sidebarCategoriesList.innerHTML = CONFIG.categories.filter(function(cat) { return cat.id !== 'Hot Selling / Offers'; }).map(cat => `
                <a href="#" class="sidebar-category-item" data-category="${cat.id}">
                    <i class="${cat.icon}"></i>
                    <span>${cat.name}</span>
                </a>
            `).join('');
            
            document.querySelectorAll('.sidebar-category-item').forEach(item => {
                item.addEventListener('click', (e) => {
                    e.preventDefault();
                    const category = item.dataset.category;
                    setCategory(category);
                    closeSidebar();
                });
            });
        }
        
        if (elements.sidebarAllProducts) {
            elements.sidebarAllProducts.addEventListener('click', (e) => {
                e.preventDefault();
                setCategory('all');
                closeSidebar();
            });
        }
    }

    
    // ==================== SIDEBAR FUNCTIONS ====================
    function openSidebar() {
        if (elements.mobileSidebar) elements.mobileSidebar.classList.add('active');
        if (elements.sidebarOverlay) elements.sidebarOverlay.classList.add('active');
        document.body.classList.add('sidebar-open');
    }
    
    function closeSidebar() {
        if (elements.mobileSidebar) elements.mobileSidebar.classList.remove('active');
        if (elements.sidebarOverlay) elements.sidebarOverlay.classList.remove('active');
        document.body.classList.remove('sidebar-open');
    }
    
    // ==================== LOAD CONFIGURATION ====================
    async function loadConfig() {
        if (typeof window.CONFIG === 'undefined') {
            console.error('❌ Config not loaded!');
            showToast('Configuration error. Please refresh.', 'error');
        } else {
            console.log('✅ Config loaded:', window.CONFIG);
        }
    }
    
    // ==================== FETCH PRODUCTS FROM GOOGLE SHEETS (WITH CACHE) ====================
async function fetchProducts() {
    try {
        // ========== CACHE CHECK ==========
        const cachedData = localStorage.getItem('adnan_products');
        const cachedTime = localStorage.getItem('adnan_products_time');
        const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
        
        // If cache exists and is fresh, use it
        if (cachedData && cachedTime && (Date.now() - parseInt(cachedTime) < CACHE_DURATION)) {
            console.log('📦 Loading products from cache...');
            state.products = JSON.parse(cachedData);
            filterProducts();
            console.log(`✅ Loaded ${state.products.length} products from cache`);
            return;
        }
        
        // ========== FETCH FROM GOOGLE SHEETS ==========
        console.log('🌐 Fetching products from Google Sheets...');
        showLoadingSkeleton();
        
        const apiUrl = `https://docs.google.com/spreadsheets/d/${CONFIG.sheetId}/gviz/tq?tqx=out:json&sheet=${CONFIG.sheetName}`;
        
        const response = await fetch(apiUrl);
        const text = await response.text();
        
        const jsonData = JSON.parse(text.substring(47, text.length - 2));
        const rows = jsonData.table.rows;
        
        state.products = rows.map(row => {
            const cells = row.c;
            return {
                id: cells[0]?.v || '',
                name: cells[1]?.v || '',
                category: cells[2]?.v ? String(cells[2].v).trim() : '',
                subcategory: cells[3]?.v || '',
                brand: cells[4]?.v || '',
                price: cells[5]?.v || 0,
                oldPrice: cells[6]?.v || null,
                stock: cells[7]?.v || 0,
                mainImage: cells[8]?.v || CONFIG.products.defaultImage,
                extraImages: cells[9]?.v ? cells[9].v.split(',') : [],
                description: cells[10]?.v || '',
                rating: cells[11]?.v || CONFIG.products.defaultRating,
                delivery: cells[12]?.v || CONFIG.shipping.deliveryMessage,
                discount: cells[13]?.v || null
            };
        }).filter(p => p.id && p.name);
        
        state.products = state.products.map(product => {
            if (!product.discount && product.oldPrice && product.oldPrice > product.price) {
                product.discount = Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
            }
            return product;
        });
        
        // ========== SAVE TO CACHE ==========
        localStorage.setItem('adnan_products', JSON.stringify(state.products));
        localStorage.setItem('adnan_products_time', Date.now());
        
        console.log('📦 Products saved to cache');
        console.log('📦 Products loaded:', state.products);
        console.log('📁 Categories in products:', [...new Set(state.products.map(p => p.category))]);
        
        filterProducts();
        
        console.log(`✅ Loaded ${state.products.length} products from Google Sheets`);
        
    } catch (error) {
        console.error('❌ Error fetching products:', error);
        
        // Try to load from cache even if expired
        const cachedData = localStorage.getItem('adnan_products');
        if (cachedData) {
            console.log('⚠️ Using expired cache due to network error');
            state.products = JSON.parse(cachedData);
            filterProducts();
            showToast('Using cached data (network issue)', 'warning');
        } else {
            showToast('Failed to load products. Please refresh.', 'error');
            loadSampleData();
        }
    }
}
    
    // ==================== LOAD SAMPLE DATA (Fallback) ====================
    function loadSampleData() {
        state.products = [
            {
                id: 1,
                name: "iPhone 15 Pro Max",
                category: "Gadgets & Electronics",
                brand: "Apple",
                price: 349999,
                oldPrice: 399999,
                stock: 45,
                mainImage: "https://via.placeholder.com/500x500?text=iPhone+15",
                extraImages: [],
                description: "The latest iPhone with A17 Pro chip, titanium design, and advanced camera system.",
                rating: 4.8,
                delivery: "Free Delivery • Tomorrow Available",
                discount: 12
            },
            {
                id: 2,
                name: "Samsung Galaxy S24 Ultra",
                category: "Gadgets & Electronics",
                brand: "Samsung",
                price: 329999,
                oldPrice: 379999,
                stock: 30,
                mainImage: "https://via.placeholder.com/500x500?text=Samsung+S24",
                extraImages: [],
                description: "Galaxy AI, S Pen included, 200MP camera, long battery life.",
                rating: 4.7,
                delivery: "Free Delivery • Tomorrow Available",
                discount: 13
            },
            {
                id: 3,
                name: "Nike Air Max Shoes",
                category: "Fashion & Apparel",
                brand: "Nike",
                price: 18999,
                oldPrice: 24999,
                stock: 100,
                mainImage: "https://via.placeholder.com/500x500?text=Nike+Air+Max",
                extraImages: [],
                description: "Comfortable running shoes with Air Max technology.",
                rating: 4.5,
                delivery: "Free Delivery • 2-3 Days",
                discount: 24
            }
        ];
        
        filterProducts();
        showToast('Using sample data (Sheet not public)', 'warning');
    }
    
    // ==================== FILTER PRODUCTS ====================
    function filterProducts() {
        let filtered = [...state.products];
        
        if (state.currentCategory !== 'all') {
            const normalizedCategory = state.currentCategory.trim().toLowerCase();
            filtered = filtered.filter(p => {
                const productCategory = (p.category || '').trim().toLowerCase();
                return productCategory === normalizedCategory || productCategory.split(',').some(function(c) { return c.trim().toLowerCase() === normalizedCategory; });
            });
            console.log(`Filtering by category: "${state.currentCategory}" -> Found ${filtered.length} products`);
        }
        
        if (state.currentSearchQuery) {
            const query = state.currentSearchQuery.toLowerCase().trim();
            filtered = filtered.filter(p => 
                (p.name || '').toLowerCase().includes(query) ||
                (p.category || '').toLowerCase().includes(query) ||
                (p.brand || '').toLowerCase().includes(query)
            );
        }
        
        state.filteredProducts = filtered;
        displayProducts();
    }
    
    // ==================== DISPLAY PRODUCTS ====================
    function displayProducts() {
        if (!elements.productsGrid) return;
        
        let productsToShow = [...state.filteredProducts];
        const isHomePage = window.location.pathname === '/' || window.location.pathname === '/index.html';
        
        if (isHomePage && !state.showingAllProducts && state.currentCategory === 'all' && !state.currentSearchQuery) {
            productsToShow = productsToShow.slice(0, 8);
        }
        
        if (productsToShow.length === 0) {
            elements.productsGrid.innerHTML = `
                <div class="no-products">
                    <i class="fa-solid fa-box-open"></i>
                    <p>No products found</p>
                </div>
            `;
            return;
        }
        
        elements.productsGrid.innerHTML = productsToShow.map(product => createProductCard(product)).join('');
        
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                addToCart(id, 1);
            });
        });
        
        document.querySelectorAll('.quick-view').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                viewProductDetail(id);
            });
        });
        
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.add-to-cart') && !e.target.closest('.quick-view')) {
                    const id = parseInt(card.dataset.id);
                    viewProductDetail(id);
                }
            });
        });
        
        updateViewAllButton();
        loadReviewCounts();
    }
    // Load real review counts from Firebase
function loadReviewCounts() {
    if (typeof firebase !== 'undefined' && typeof db !== 'undefined') {
        setTimeout(function() {
            state.filteredProducts.forEach(function(product) {
                // Check cache first
                var cached = localStorage.getItem('reviews_' + product.id);
                if (cached) {
                    var cachedData = JSON.parse(cached);
                    var countEl = document.getElementById('review-count-' + product.id);
                    if (countEl) {
                        countEl.textContent = '(' + cachedData.length + ' reviews)';
                    }
                }
                
                // Then fetch fresh data from Firebase
                db.collection('reviews').where('productId', '==', String(product.id)).get()
                    .then(function(snapshot) {
                        var countEl = document.getElementById('review-count-' + product.id);
                        if (countEl) {
                            countEl.textContent = '(' + snapshot.size + ' reviews)';
                        }
                        // Save to cache
                        var reviews = [];
                        snapshot.forEach(function(doc) {
                            reviews.push(doc.data());
                        });
                        localStorage.setItem('reviews_' + product.id, JSON.stringify(reviews));
                    })
                    .catch(function() {});
            });
        }, 1500);
    }
}
    
    // ==================== UPDATE VIEW ALL BUTTON ====================
    function updateViewAllButton() {
        if (!elements.viewAllBtn) return;
        
        const totalProducts = state.filteredProducts.length;
        const isHomePage = window.location.pathname === '/' || window.location.pathname === '/index.html';
        
        if (isHomePage && totalProducts > 8 && state.currentCategory === 'all' && !state.currentSearchQuery) {
            elements.viewAllBtn.style.display = 'flex';
            if (state.showingAllProducts) {
                elements.viewAllBtn.innerHTML = '<i class="fa-solid fa-eye-slash"></i> Show Less <i class="fa-solid fa-arrow-left"></i>';
            } else {
                elements.viewAllBtn.innerHTML = '<i class="fa-solid fa-eye"></i> View All Products <i class="fa-solid fa-arrow-right"></i>';
            }
        } else {
            elements.viewAllBtn.style.display = 'none';
        }
    }
    
    // ==================== TOGGLE VIEW ALL ====================
    function toggleViewAll() {
        if (!state.showingAllProducts) {
            state.showingAllProducts = true;
            displayProducts();
            if (elements.viewAllBtn) {
                elements.viewAllBtn.innerHTML = '<i class="fa-solid fa-eye-slash"></i> Show Less <i class="fa-solid fa-arrow-left"></i>';
            }
        } else {
            state.showingAllProducts = false;
            displayProducts();
            if (elements.viewAllBtn) {
                elements.viewAllBtn.innerHTML = '<i class="fa-solid fa-eye"></i> View All Products <i class="fa-solid fa-arrow-right"></i>';
            }
        }
    }
    
    // ==================== CREATE PRODUCT CARD ====================
    function createProductCard(product) {
        const discount = product.discount || (product.oldPrice && product.oldPrice > product.price ? 
            Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0);
        const ratingStars = generateStars(product.rating);
        const isOutOfStock = product.stock <= 0;
        
        return `
            <div class="product-card" data-id="${product.id}">
                ${discount > 0 ? `<div class="product-badge">-${discount}%</div>` : ''}
                ${isOutOfStock ? `<div class="product-badge" style="background: #ef4444; right: 8px; left: auto;">Out of Stock</div>` : ''}
                <div class="product-image">
                    <img src="${product.mainImage || CONFIG.products.defaultImage}" alt="${product.name}" loading="lazy">
                </div>
                <div class="product-info">
                    <div class="product-name">${product.name}</div>
                    <div class="product-brand">
                        <i class="fa-solid fa-tag"></i> ${product.brand || 'Generic'}
                    </div>
                    <div class="product-rating">
                        <div class="stars">${ratingStars}</div>
                        <span class="rating-count" id="review-count-${product.id}">(0 reviews)</span>
                    </div>
                    <div class="product-price">
                        <span class="current-price">${CONFIG.formatPrice(product.price)}</span>
                        ${product.oldPrice ? `<span class="old-price">${CONFIG.formatPrice(product.oldPrice)}</span>` : ''}
                    </div>
                    <div class="product-delivery">
                        <i class="fa-solid fa-truck-fast"></i> ${product.delivery || CONFIG.shipping.deliveryMessage}
                    </div>
                    <div class="product-actions">
                        ${!isOutOfStock ? `
                            <button class="add-to-cart" data-id="${product.id}">
                                <i class="fa-solid fa-cart-plus"></i> Add
                            </button>
                            <button class="quick-view" data-id="${product.id}">
                                <i class="fa-solid fa-eye"></i>
                            </button>
                        ` : `
                            <button class="add-to-cart" disabled style="background: #94a3b8; cursor: not-allowed; opacity: 0.6;">
                                <i class="fa-solid fa-cart-plus"></i> Out of Stock
                            </button>
                            <button class="quick-view" data-id="${product.id}">
                                <i class="fa-solid fa-eye"></i>
                            </button>
                        `}
                    </div>
                </div>
            </div>
        `;
    }
    
    // ==================== GENERATE STAR RATING ====================
    function generateStars(rating) {
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
        
        let stars = '';
        for (let i = 0; i < fullStars; i++) stars += '<i class="fa-solid fa-star"></i>';
        if (halfStar) stars += '<i class="fa-solid fa-star-half-alt"></i>';
        for (let i = 0; i < emptyStars; i++) stars += '<i class="fa-regular fa-star"></i>';
        
        return stars;
    }
    
    // ==================== SHOW LOADING SKELETON ====================
    function showLoadingSkeleton() {
        if (!elements.productsGrid) return;
        
        const skeletonCount = 8;
        let skeletons = '';
        
        for (let i = 0; i < skeletonCount; i++) {
            skeletons += `
                <div class="skeleton-card">
                    <div class="skeleton-image"></div>
                    <div class="skeleton-text title"></div>
                    <div class="skeleton-text"></div>
                    <div class="skeleton-text price"></div>
                </div>
            `;
        }
        
        elements.productsGrid.innerHTML = skeletons;
    }
    
    // ==================== VIEW PRODUCT DETAIL ====================
    function viewProductDetail(productId) {
        const product = state.products.find(p => p.id == productId);
        if (product) {
            localStorage.setItem('selectedProduct', JSON.stringify(product));
            window.location.href = 'product-detail.html';
        }
    }
    
    // ==================== CART FUNCTIONS (FULLY FIXED) ====================
    function addToCart(productId, quantity) {
        const product = state.products.find(p => p.id == productId);
        if (!product) return;
        
        if (product.stock <= 0) {
            showToast(`${product.name} is out of stock!`, 'error');
            return;
        }
        
        const existingItem = state.cart.find(item => item.id == productId);
        
        if (existingItem) {
            if (existingItem.quantity + quantity > product.stock) {
                showToast(`Only ${product.stock} items available in stock!`, 'warning');
                return;
            }
            existingItem.quantity += quantity;
            if (existingItem.quantity > 99) existingItem.quantity = 99;
        } else {
            state.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.mainImage,
                quantity: quantity,
                maxStock: product.stock
            });
        }
        
        saveCartToStorage();
        updateCartDisplay();
        
        // FIXED: Delay to ensure DOM is ready
        setTimeout(() => {
            const cartIcon = document.querySelector('.cart-icon');
            if (cartIcon) {
                cartIcon.classList.add('animate-bounce');
                setTimeout(() => {
                    if (cartIcon) cartIcon.classList.remove('animate-bounce');
                }, 500);
            }
        }, 50);
        
        showToast(`${product.name} added to cart!`, 'success');
    }
    
    function removeFromCart(productId) {
        state.cart = state.cart.filter(item => item.id != productId);
        saveCartToStorage();
        updateCartDisplay();
        showToast('Item removed from cart', 'info');
    }
    
    function updateCartQuantity(productId, change) {
        const item = state.cart.find(item => item.id == productId);
        if (item) {
            const product = state.products.find(p => p.id == productId);
            const newQuantity = item.quantity + change;
            
            if (product && newQuantity > product.stock) {
                showToast(`Only ${product.stock} items available in stock!`, 'warning');
                return;
            }
            
            item.quantity = newQuantity;
            if (item.quantity < 1) {
                removeFromCart(productId);
                return;
            }
            if (item.quantity > 99) item.quantity = 99;
            saveCartToStorage();
            updateCartDisplay();
        }
    }
    
    function updateCartDisplay() {
        const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
        if (elements.cartCount) {
            elements.cartCount.textContent = totalItems;
            elements.cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
        
        if (elements.cartItemsContainer) {
            if (state.cart.length === 0) {
                elements.cartItemsContainer.innerHTML = `
                    <div class="empty-cart">
                        <i class="fa-solid fa-cart-shopping"></i>
                        <p>Your cart is empty</p>
                        <button class="btn-primary" onclick="closeCartDrawer()">Continue Shopping</button>
                    </div>
                `;
            } else {
                elements.cartItemsContainer.innerHTML = state.cart.map(item => `
                    <div class="cart-item">
                        <div class="cart-item-image">
                            <img src="${item.image || CONFIG.products.defaultImage}" alt="${item.name}">
                        </div>
                        <div class="cart-item-info">
                            <div class="cart-item-name">${item.name}</div>
                            <div class="cart-item-price">${CONFIG.formatPrice(item.price)}</div>
                            <div class="cart-item-quantity">
                                <button class="quantity-btn" onclick="updateCartQuantity(${item.id}, -1)">-</button>
                                <span>${item.quantity}</span>
                                <button class="quantity-btn" onclick="updateCartQuantity(${item.id}, 1)">+</button>
                                <i class="fa-solid fa-trash-can remove-item" onclick="removeFromCart(${item.id})"></i>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        }
        
        const total = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        if (elements.cartTotal) {
            elements.cartTotal.textContent = CONFIG.formatPrice(total);
        }
    }
    
    function saveCartToStorage() {
        localStorage.setItem('adnan_deals_cart', JSON.stringify(state.cart));
    }
    
    function loadCartFromStorage() {
        const savedCart = localStorage.getItem('adnan_deals_cart');
        if (savedCart) {
            state.cart = JSON.parse(savedCart);
            updateCartDisplay();
        }
    }
    
    // ==================== CART DRAWER FUNCTIONS ====================
    function openCartDrawer() {
        state.cartDrawerOpen = true;
        if (elements.cartOverlay) elements.cartOverlay.classList.add('active');
        if (elements.cartDrawer) elements.cartDrawer.classList.add('active');
        document.body.style.overflow = 'hidden';
        updateCartDisplay();
    }
    
    function closeCartDrawer() {
        state.cartDrawerOpen = false;
        if (elements.cartOverlay) elements.cartOverlay.classList.remove('active');
        if (elements.cartDrawer) elements.cartDrawer.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    // ==================== SEARCH FUNCTIONS ====================
    function handleSearch(query) {
        state.currentSearchQuery = query;
        state.showingAllProducts = false;
        filterProducts();
        updateSearchSuggestions(query);
        updateViewAllButton();
    }
    
    
    function updateSearchSuggestions(query) {
        if (!query || query.length < 2) {
            if (elements.searchSuggestions) elements.searchSuggestions.style.display = 'none';
            return;
        }
        
        const suggestions = state.products
            .filter(p => p.name.toLowerCase().includes(query.toLowerCase()))
            .slice(0, 5);
        
        if (suggestions.length > 0 && elements.searchSuggestions) {
            elements.searchSuggestions.innerHTML = suggestions.map(p => `
                <div onclick="handleSearch('${p.name.replace(/'/g, "\\'")}')">
                    <i class="fa-solid fa-search"></i> ${p.name}
                </div>
            `).join('');
            elements.searchSuggestions.style.display = 'block';
        } else if (elements.searchSuggestions) {
            elements.searchSuggestions.style.display = 'none';
        }
    }
    
    function openSearchModal() {
        state.searchModalOpen = true;
        if (elements.searchModal) elements.searchModal.classList.add('active');
        if (elements.searchModalInput) elements.searchModalInput.focus();
        document.body.style.overflow = 'hidden';
    }
    
    function closeSearchModal() {
        state.searchModalOpen = false;
        if (elements.searchModal) elements.searchModal.classList.remove('active');
        document.body.style.overflow = '';
        if (elements.searchModalResults) elements.searchModalResults.innerHTML = '';
        if (elements.searchModalInput) elements.searchModalInput.value = '';
    }
    
    // ==================== CATEGORY FUNCTIONS ====================
    function setCategory(categoryId) {
        state.currentCategory = categoryId;
        state.showingAllProducts = false;
        filterProducts();
        
        document.querySelectorAll('.category-item').forEach(item => {
            if (item.dataset.category === categoryId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
        
        updateViewAllButton();
    }
    
    // ==================== RENDER CATEGORIES ====================
    function renderCategories() {
        if (!elements.categoriesList) return;
        
        elements.categoriesList.innerHTML = CONFIG.categories.filter(function(cat) { return cat.id !== 'Hot Selling / Offers'; }).map(cat => `
            <div class="category-item ${cat.id === state.currentCategory ? 'active' : ''}" data-category="${cat.id}">
                <i class="${cat.icon}"></i>
                <span>${cat.name}</span>
            </div>
        `).join('');
        
        document.querySelectorAll('.category-item').forEach(item => {
            item.addEventListener('click', () => setCategory(item.dataset.category));
        });
    }
    
    // ==================== HERO SLIDER ====================
    function startHeroSlider() {
        if (!CONFIG.banners || CONFIG.banners.length === 0) return;
        
        renderHeroSlider();
        
        if (elements.sliderPrev) {
            elements.sliderPrev.addEventListener('click', prevSlide);
        }
        if (elements.sliderNext) {
            elements.sliderNext.addEventListener('click', nextSlide);
        }
        
        state.sliderInterval = setInterval(nextSlide, 5000);
    }
    
    function renderHeroSlider() {
        if (!elements.sliderContainer) return;
        
        elements.sliderContainer.innerHTML = CONFIG.banners.map((banner, index) => `
            <div class="slider-slide ${index === 0 ? 'active' : ''}" style="background-image: url('${banner.image}')">
                <div class="slider-content">
                    <h2>${banner.title}</h2>
                    <p>${banner.subtitle}</p>
                    <a href="${banner.buttonLink}" class="slider-btn">${banner.buttonText}</a>
                </div>
            </div>
        `).join('');
        
        if (elements.sliderDots) {
            elements.sliderDots.innerHTML = CONFIG.banners.map((_, index) => `
                <div class="slider-dot ${index === 0 ? 'active' : ''}" data-slide="${index}"></div>
            `).join('');
            
            document.querySelectorAll('.slider-dot').forEach(dot => {
                dot.addEventListener('click', () => goToSlide(parseInt(dot.dataset.slide)));
            });
        }
    }
    
    function goToSlide(index) {
    const slides = document.querySelectorAll('.slider-slide');
    const dots = document.querySelectorAll('.slider-dot');
    
    if (!slides.length || !dots.length) {
        console.warn('⚠️ No slides or dots found');
        return;
    }
    
    if (index < 0) index = 0;
    if (index >= slides.length) index = slides.length - 1;
    
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    slides[index].classList.add('active');
    dots[index].classList.add('active');
    
    state.currentSlide = index;
}

function prevSlide() {
    if (!CONFIG.banners || CONFIG.banners.length === 0) return;
    
    let newIndex = state.currentSlide - 1;
    if (newIndex < 0) newIndex = CONFIG.banners.length - 1;
    goToSlide(newIndex);
}

function nextSlide() {
    if (!CONFIG.banners || CONFIG.banners.length === 0) return;
    
    let newIndex = state.currentSlide + 1;
    if (newIndex >= CONFIG.banners.length) newIndex = 0;
    goToSlide(newIndex);
}
    
        // ==================== PLACE ORDER ====================
    function placeOrder() {
        const name = document.getElementById('order-name')?.value || '';
        const phone = document.getElementById('order-phone')?.value || '';
        const whatsapp = document.getElementById('order-whatsapp')?.value || '';
        const city = document.getElementById('order-city')?.value || '';
        const address = document.getElementById('order-address')?.value || '';
        const landmark = document.getElementById('order-landmark')?.value || '';
        const paymentMethod = document.querySelector('.payment-option.selected')?.dataset.method || 'cod';
        const transactionId = document.getElementById('order-transaction-id')?.value || '';
        
        // ========== VALIDATION START ==========
        if (!name) {
            showToast('❌ Please enter your full name', 'error');
            return;
        }
        if (name.length < 3) {
            showToast('❌ Name must be at least 3 characters', 'error');
            return;
        }
        
        if (!phone) {
            showToast('❌ Please enter your phone number', 'error');
            return;
        }
        const cleanPhone = phone.replace(/[^0-9]/g, '');
        if (!/^03[0-9]{9}$/.test(cleanPhone)) {
            showToast('❌ Please enter a valid Pakistani phone number', 'error');
            return;
        }
        
        if (whatsapp) {
            const cleanWhatsapp = whatsapp.replace(/[^0-9]/g, '');
            if (!/^03[0-9]{9}$/.test(cleanWhatsapp)) {
                showToast('❌ Please enter a valid WhatsApp number', 'error');
                return;
            }
        }
        
        if (!city) {
            showToast('❌ Please enter your city name', 'error');
            return;
        }
        if (city.length < 2) {
            showToast('❌ Please enter a valid city name', 'error');
            return;
        }
        
        if (!address) {
            showToast('❌ Please enter your complete address', 'error');
            return;
        }
        if (address.length < 10) {
            showToast('❌ Address too short! Enter complete address (house, street, area)', 'error');
            return;
        }
        
        if (!landmark) {
            showToast('❌ Please enter a nearby landmark', 'error');
            return;
        }
        if (landmark.length < 3) {
            showToast('❌ Landmark too short! Enter a well-known place', 'error');
            return;
        }
        
        if (paymentMethod === 'easypaisa' && !transactionId) {
            showToast('❌ Please enter EasyPaisa Transaction ID', 'error');
            return;
        }
        
        if (state.cart.length === 0) {
            showToast('❌ Your cart is empty', 'error');
            return;
        }
        // ========== VALIDATION END ==========
        
        let orderMessage = `🛍️ *NEW ORDER - Adnan Deals* 🛍️\n`;
        orderMessage += `━━━━━━━━━━━━━━━━━━━━━━\n\n`;
        orderMessage += `*👤 Customer Details:*\n`;
        orderMessage += `Name: ${name}\n`;
        orderMessage += `Phone: ${phone}\n`;
        if (whatsapp) orderMessage += `WhatsApp: ${whatsapp}\n`;
        orderMessage += `City: ${city}\n`;
        orderMessage += `Address: ${address}\n`;
        orderMessage += `Landmark: ${landmark}\n\n`;
        orderMessage += `━━━━━━━━━━━━━━━━━━━━━━\n`;
        orderMessage += `*📦 Order Items:*\n`;
        orderMessage += `━━━━━━━━━━━━━━━━━━━━━━\n`;
        
        let total = 0;
        state.cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            orderMessage += `${index + 1}. ${item.name} x ${item.quantity} = ${CONFIG.formatPrice(itemTotal)}\n`;
        });
        
        orderMessage += `━━━━━━━━━━━━━━━━━━━━━━\n`;
        orderMessage += `*💰 Total: ${CONFIG.formatPrice(total)}*\n\n`;
        orderMessage += `*💳 Payment Method:* ${paymentMethod === 'cod' ? 'Cash on Delivery' : 'EasyPaisa'}\n`;
        
        if (paymentMethod === 'easypaisa') {
            orderMessage += `━━━━━━━━━━━━━━━━━━━━━━\n`;
            orderMessage += `*📞 EasyPaisa Details:*\n`;
            orderMessage += `Number: ${CONFIG.business.easypaisa.number}\n`;
orderMessage += `Name: ${CONFIG.business.easypaisa.name}\n`;
            orderMessage += `*🆔 Transaction ID:* ${transactionId}\n`;
            orderMessage += `━━━━━━━━━━━━━━━━━━━━━━\n`;
            orderMessage += `*📸 Screenshot:* Please send payment screenshot here.\n`;
        }
        
        orderMessage += `━━━━━━━━━━━━━━━━━━━━━━\n`;
        orderMessage += `Thank you for shopping at Adnan Deals! 🛍️`;
        
        const encodedMessage = encodeURIComponent(orderMessage);
const whatsappUrl = `https://wa.me/${CONFIG.order.whatsappNumber}?text=${encodedMessage}`;


// ========== پہلے گوگل شیٹ میں آرڈر Save کریں ==========
const orderData = {
    name: name,
    phone: phone,
    whatsapp: whatsapp,
    city: city,
    address: address,
    landmark: landmark,
    paymentMethod: paymentMethod,
    transactionId: transactionId,
    products: state.cart.map(item => item.name + " x" + item.quantity).join(", "),
    total: total
};

// ========== LOADING EFFECT START ==========
const placeOrderBtn = document.querySelector('.place-order-btn');
const originalBtnText = placeOrderBtn.innerHTML;
placeOrderBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Placing Order...';
placeOrderBtn.disabled = true;
placeOrderBtn.style.opacity = '0.7';
placeOrderBtn.style.cursor = 'not-allowed';
// ========== LOADING EFFECT END ==========

fetch("https://script.google.com/macros/s/AKfycbxzqamQI_2_kcnnCwk35bXzgsXZNgK4QvxGh9LAIbLUZErNeDAah4jUdAt2WFqLg2Vv/exec", {
    method: "POST",
    body: JSON.stringify(orderData)
})
.then(function(response) { return response.json(); })
.then(function(data) {
    console.log("Order saved with ID:", data.orderId);
    
    state.cart = [];
    saveCartToStorage();
    updateCartDisplay();
    closeCartDrawer();
    
    showToast('✅ Order placed successfully! Thank you for shopping.', 'success');
    
    // ========== RESET BUTTON ==========
    placeOrderBtn.innerHTML = originalBtnText;
    placeOrderBtn.disabled = false;
    placeOrderBtn.style.opacity = '1';
    placeOrderBtn.style.cursor = 'pointer';
})
.catch(function(error) {
    console.log("Save error:", error);
    
    // Error case mein bhi cart clear
    state.cart = [];
    saveCartToStorage();
    updateCartDisplay();
    closeCartDrawer();
    
    showToast('✅ Order received! Our team will contact you soon.', 'success'); 

   // ========== RESET BUTTON ==========
    placeOrderBtn.innerHTML = originalBtnText;
    placeOrderBtn.disabled = false;
    placeOrderBtn.style.opacity = '1';
    placeOrderBtn.style.cursor = 'pointer';
});
}
    
    // ==================== SHOW TOAST NOTIFICATION (FIXED) ====================
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'fa-check-circle' : 
                     type === 'error' ? 'fa-exclamation-circle' : 
                     type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle';
        
        toast.innerHTML = `
            <i class="fa-solid ${icon}"></i>
            <span>${message}</span>
        `;
        
        if (!elements.toastContainer) {
            elements.toastContainer = document.querySelector('.toast-container') || createToastContainer();
        }
        
        elements.toastContainer.appendChild(toast);
        
        setTimeout(() => {
            if (toast && toast.parentNode) {
                toast.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    if (toast && toast.parentNode) {
                        toast.remove();
                    }
                }, 300);
            }
        }, 3000);
    }
    
    // ==================== STOCK ALERT (WhatsApp Notification) ====================
    function initStockAlert(product) {
        const stockAlertContainer = document.getElementById('stock-alert-container');
        const alertBtn = document.getElementById('alert-btn');
        const alertForm = document.getElementById('alert-form');
        const submitAlert = document.getElementById('submit-alert');
        const alertEmail = document.getElementById('alert-email');
        
        const ADMIN_WHATSAPP = "923324046775";
        
        if (product && product.stock <= 0) {
            if (stockAlertContainer) stockAlertContainer.style.display = 'block';
        }
        
        if (alertBtn) {
            alertBtn.addEventListener('click', () => {
                if (alertForm) alertForm.style.display = 'flex';
                if (alertBtn) alertBtn.style.display = 'none';
            });
        }
        
        if (submitAlert) {
            submitAlert.addEventListener('click', () => {
                const email = alertEmail.value.trim();
                if (!email) {
                    showToast('Please enter your email address', 'error');
                    return;
                }
                
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    showToast('Please enter a valid email address', 'error');
                    return;
                }
                
                const message = `🔔 *NEW STOCK ALERT SUBSCRIPTION* 🔔%0A%0A📦 *Product:* ${product.name}%0A📧 *Email:* ${email}%0A📅 *Date:* ${new Date().toLocaleString()}%0A%0A⚠️ This customer wants to be notified when this product is back in stock!`;
                const whatsappUrl = `https://wa.me/${ADMIN_WHATSAPP}?text=${message}`;
                window.open(whatsappUrl, '_blank');
                
                let alerts = JSON.parse(localStorage.getItem('stockAlerts') || '[]');
                alerts.push({ email: email, product: product.name, date: new Date().toLocaleString() });
                localStorage.setItem('stockAlerts', JSON.stringify(alerts));
                
                showToast(`✅ Subscribed! Please send the WhatsApp message to confirm.`, 'success');
                
                if (alertForm) alertForm.style.display = 'none';
                if (alertBtn) {
                    alertBtn.textContent = '✓ Subscribed!';
                    alertBtn.style.display = 'block';
                    alertBtn.disabled = true;
                }
            });
        }
    }
    
    // ==================== INITIALIZE UI ====================
    function initializeUI() {
        renderCategories();
        
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                elements.header?.classList.add('scrolled');
            } else {
                elements.header?.classList.remove('scrolled');
            }
        });
        
        if (elements.viewAllBtn) {
            elements.viewAllBtn.addEventListener('click', toggleViewAll);
        }
        
        window.initStockAlert = initStockAlert;
    }
    
    // ==================== SETUP EVENT LISTENERS ====================
    function setupEventListeners() {
        if (elements.cartIcon) elements.cartIcon.addEventListener('click', openCartDrawer);
        if (elements.closeCart) elements.closeCart.addEventListener('click', closeCartDrawer);
        if (elements.cartOverlay) elements.cartOverlay.addEventListener('click', closeCartDrawer);
        
        if (elements.menuIcon) elements.menuIcon.addEventListener('click', openSidebar);
        if (elements.closeSidebar) elements.closeSidebar.addEventListener('click', closeSidebar);
        if (elements.sidebarOverlay) elements.sidebarOverlay.addEventListener('click', closeSidebar);
        
        if (elements.desktopSearchInput) {
            elements.desktopSearchInput.addEventListener('input', (e) => handleSearch(e.target.value));
            elements.desktopSearchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const query = elements.desktopSearchInput.value.trim();
                    if (query) {
                        handleSearch(query);
                        if (elements.searchSuggestions) {
                            elements.searchSuggestions.style.display = 'none';
                        }
                    }
                }
            });
            elements.desktopSearchInput.addEventListener('blur', () => {
                setTimeout(() => {
                    if (elements.searchSuggestions) elements.searchSuggestions.style.display = 'none';
                }, 200);
            });
        }
        
        if (elements.searchIconMobile) elements.searchIconMobile.addEventListener('click', openSearchModal);
        if (elements.closeSearch) elements.closeSearch.addEventListener('click', closeSearchModal);
        
        if (elements.searchModalInput) {
            elements.searchModalInput.addEventListener('input', (e) => {
                const query = e.target.value.trim();
                
                if (query.length < 2) {
                    if (elements.searchModalResults) elements.searchModalResults.innerHTML = '';
                    return;
                }
                
                const matches = state.products.filter(p => 
                    p.name.toLowerCase().includes(query.toLowerCase()) ||
                    (p.category && p.category.toLowerCase().includes(query.toLowerCase()))
                ).slice(0, 8);
                
                if (elements.searchModalResults) {
                    if (matches.length === 0) {
                        elements.searchModalResults.innerHTML = `
                            <div class="no-results">
                                <i class="fa-solid fa-search"></i>
                                <p>No products found for "${query}"</p>
                            </div>
                        `;
                    } else {
                        elements.searchModalResults.innerHTML = matches.map(p => `
                            <div class="search-suggestion-item" onclick="handleMobileSearch('${p.name.replace(/'/g, "\\'")}'); closeSearchModal();">
                                <img src="${p.mainImage || CONFIG.products.defaultImage}" alt="${p.name}" class="suggestion-img">
                                <span class="suggestion-name">${p.name}</span>
                            </div>
                        `).join('');
                    }
                }
            });
            
            elements.searchModalInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const query = elements.searchModalInput.value.trim();
                    if (query) {
                        handleSearch(query);
                        closeSearchModal();
                    }
                }
            });
        }
        
        if (elements.placeOrderBtn) elements.placeOrderBtn.addEventListener('click', placeOrder);
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeCartDrawer();
                closeSearchModal();
                closeSidebar();
            }
        });
    }
    

    
    // ==================== GLOBAL FUNCTIONS ====================
    window.addToCart = addToCart;
    window.removeFromCart = removeFromCart;
    window.updateCartQuantity = updateCartQuantity;
    window.openCartDrawer = openCartDrawer;
    window.closeCartDrawer = closeCartDrawer;
    window.handleSearch = handleSearch;
    window.openSearchModal = openSearchModal;
    window.closeSearchModal = closeSearchModal;
    window.setCategory = setCategory;
    window.placeOrder = placeOrder;
    window.viewProductDetail = viewProductDetail;
    window.showToast = showToast;
    window.closeSidebar = closeSidebar;
    window.toggleViewAll = toggleViewAll;
    window.handleMobileSearch = function(query) {
        handleSearch(query);
        closeSearchModal();
    };
    window.allProducts = state.products;
})();

// ==================== DARK MODE FUNCTIONALITY ====================
(function initDarkMode() {
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    if (!darkModeToggle) return;
    
    const savedMode = localStorage.getItem('darkMode');
    
    if (savedMode === 'enabled') {
        document.body.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
    
    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        
        if (document.body.classList.contains('dark-mode')) {
            localStorage.setItem('darkMode', 'enabled');
            darkModeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
        } else {
            localStorage.setItem('darkMode', 'disabled');
            darkModeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
        }
    });
})();
// ==================== FIX: Make sure addToCart is globally available ====================
window.addToCart = window.addToCart || function(productId, quantity) {
    console.log('addToCart called from product-detail page:', productId, quantity);
    
    // Try to get products from multiple sources
    let products = window.state?.products || window.allProducts || [];
    
    if (products.length === 0) {
        const cached = localStorage.getItem('adnan_products');
        if (cached) {
            try {
                products = JSON.parse(cached);
                console.log('Loaded products from cache for addToCart');
            } catch(e) {}
        }
    }
    
    const product = products.find(p => p.id == productId);
    if (!product) {
        console.error('Product not found:', productId);
        window.showToast('Product not found', 'error');
        return;
    }
    
    if (product.stock <= 0) {
        window.showToast(`${product.name} is out of stock!`, 'error');
        return;
    }
    
    // Get existing cart
    let cart = JSON.parse(localStorage.getItem('adnan_deals_cart') || '[]');
    const existingItem = cart.find(item => item.id == productId);
    
    if (existingItem) {
        if (existingItem.quantity + quantity > product.stock) {
            window.showToast(`Only ${product.stock} items available!`, 'warning');
            return;
        }
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.mainImage,
            quantity: quantity,
            maxStock: product.stock
        });
    }
    
    localStorage.setItem('adnan_deals_cart', JSON.stringify(cart));
    
    // Update cart display if on home page
    if (document.querySelector('.cart-count')) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    }
    
    window.showToast(`${product.name} added to cart!`, 'success');
    
    // Animate cart icon
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        cartIcon.classList.add('animate-bounce');
        setTimeout(() => cartIcon.classList.remove('animate-bounce'), 500);
    }
};
 