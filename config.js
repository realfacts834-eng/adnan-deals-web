// ============================================
// ADNAN DEALS - PROFESSIONAL E-COMMERCE CONFIGURATION
// Version: 3.0.0 (Ultimate Edition with New Categories)
// Author: Adnan Deals
// Last Updated: March 2026
// ============================================

const CONFIG = (function() {
    'use strict';
    
    // ==================== GOOGLE SHEETS CONFIGURATION ====================
    const SHEET_ID = "1a3sLTunksZE5XnYeO4pjFaj-GVUoCxHmrHRBgJ7sg9c";
    const SHEET_NAME = "Sheet1";
    
    // Google Sheets API URLs (Multiple fallback methods)
    const API_URLS = {
        // Method 1: Google Visualization API (Most reliable)
        gviz: `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=${SHEET_NAME}`,
        
        // Method 2: CSV Export (Fallback)
        csv: `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0`,
        
        // Method 3: JSONP Alternative
        jsonp: `https://spreadsheets.google.com/feeds/list/${SHEET_ID}/1/public/values?alt=json`
    };
    
    // ==================== BUSINESS INFORMATION ====================
    const BUSINESS = {
        name: "Adnan Deals",
        tagline: "Your Trusted Shopping Partner",
        description: "Quality products at best prices with fast delivery across Pakistan",
        logo: "assets/images/logo.png",
        favicon: "assets/images/favicon.ico",
        
        // Contact Details
        phone: "03324046775",
        whatsapp: "923324046775",
        email: "adnansdeals@gmail.com",
        
        // EasyPaisa Details
        easypaisa: {
            number: "03348006033",
            name: "Naveed Ullah"
        },
        
        // Social Media Links
        social: {
            facebook: "https://www.facebook.com/profile.php?id=61579342658528",
            instagram: "",
            twitter: "",
            youtube: ""
        },
        
        // Address
        address: {
            city: "Pakistan",
            country: "Pakistan"
        }
    };
    
    // ==================== CATEGORIES ====================
    const CATEGORIES = [
        { id: "all", name: "All Products", icon: "fa-solid fa-cubes", color: "#1e3a8a" },
        { id: "Kitchen & Dining", name: "Kitchen & Dining", icon: "fa-solid fa-utensils", color: "#f97316" },
        { id: "Kids & Toys", name: "Kids & Toys", icon: "fa-solid fa-child", color: "#10b981" },
        { id: "Home & Lifestyle", name: "Home & Lifestyle", icon: "fa-solid fa-house", color: "#8b5cf6" },
        { id: "Gadgets & Electronics", name: "Gadgets & Electronics", icon: "fa-solid fa-microchip", color: "#3b82f6" },
        { id: "Health & Beauty", name: "Health & Beauty", icon: "fa-solid fa-spa", color: "#ec489a" },
        { id: "Mobile Accessories", name: "Mobile Accessories", icon: "fa-solid fa-mobile-alt", color: "#14b8a6" },
        { id: "Fashion & Apparel", name: "Fashion & Apparel", icon: "fa-solid fa-shirt", color: "#f43f5e" },
        { id: "Hot Selling / Offers", name: "Hot Selling", icon: "fa-solid fa-fire", color: "#ef4444" }
    ];
    
    // ==================== HERO BANNERS ====================
    const BANNERS = [
        {
            id: 1,
            image: "assets/images/banner1.png",
            title: "Big Sale! Up to 50% Off",
            subtitle: "Limited time offer",
            buttonText: "Shop Now",
            buttonLink: "#",
            color: "#1e3a8a"
        },
        {
            id: 2,
            image: "assets/images/banner2.png",
            title: "New Collection 2026",
            subtitle: "Latest arrivals",
            buttonText: "Explore Now",
            buttonLink: "#",
            color: "#f97316"
        },
        {
            id: 3,
            image: "assets/images/banner3.png",
            title: "Free Delivery",
            subtitle: "On all orders across Pakistan",
            buttonText: "Order Now",
            buttonLink: "#",
            color: "#10b981"
        }
    ];
    
    // ==================== PRODUCT SETTINGS ====================
    const PRODUCTS_SETTINGS = {
        itemsPerPage: 20,
        defaultImage: "https://via.placeholder.com/500x500?text=Adnan+Deals",
        imagePlaceholder: "assets/images/placeholder.png",
        currency: "₨",
        currencyCode: "PKR",
        defaultRating: 4.0,
        outOfStockMessage: "Out of Stock",
        lowStockThreshold: 5
    };
    
    // ==================== CART SETTINGS ====================
    const CART_SETTINGS = {
        maxQuantity: 99,
        minQuantity: 1,
        saveToLocalStorage: true,
        localStorageKey: "adnan_deals_cart"
    };
    
    // ==================== ORDER SETTINGS ====================
    const ORDER_SETTINGS = {
        whatsappNumber: BUSINESS.whatsapp,
        orderPrefix: "🛍️ NEW ORDER - Adnan Deals",
        includeEasyPaisa: true,
        requireName: true,
        requirePhone: true,
        requireAddress: true,
        requireCity: true,
        requireLandmark: true
    };
    
    // ==================== SHIPPING SETTINGS ====================
    const SHIPPING = {
        freeDelivery: true,
        deliveryTime: "2-4 business days",
        deliveryMessage: "🚚 Free Delivery • Estimated 2-4 Days",
        internationalShipping: false
    };
    
    // ==================== UI SETTINGS ====================
    const UI_SETTINGS = {
        theme: "light",
        primaryColor: "#1e3a8a",
        secondaryColor: "#f97316",
        accentColor: "#10b981",
        dangerColor: "#ef4444",
        warningColor: "#f59e0b",
        darkColor: "#1e293b",
        lightColor: "#f8fafc",
        
        animations: {
            enabled: true,
            duration: 300,
            heartbeat: true,
            pulse: true,
            shimmer: true,
            ripple: true
        },
        
        toastDuration: 3000,
        skeletonCount: 10
    };
    
    // ==================== RESPONSIVE BREAKPOINTS ====================
    const BREAKPOINTS = {
        mobile: 640,
        tablet: 768,
        desktop: 1024,
        wide: 1280
    };
    
    // ==================== FOOTER CONTENT ====================
    const FOOTER = {
        aboutText: "Adnan Deals is your trusted online shopping destination offering quality products at competitive prices with fast delivery across Pakistan.",
        quickLinks: [
            { name: "About Us", url: "about.html" },
            { name: "Contact Us", url: "contact.html" },
            { name: "Privacy Policy", url: "privacy.html" },
            { name: "Terms & Conditions", url: "terms.html" },
            { name: "Return Policy", url: "return.html" }
        ],
        paymentMethods: [
            { name: "Cash on Delivery", icon: "fa-solid fa-money-bill-wave" },
            { name: "EasyPaisa", icon: "fa-solid fa-mobile-alt" },
            { name: "JazzCash", icon: "fa-solid fa-mobile-alt" }
        ],
        copyrightYear: new Date().getFullYear(),
        copyrightText: "Adnan Deals. All Rights Reserved."
    };
    
    // ==================== SEO & META ====================
    const META = {
        title: "Adnan Deals - Online Shopping Store Pakistan",
        description: "Shop the best products at Adnan Deals. Kitchen & Dining, Kids & Toys, Home & Lifestyle, Gadgets & Electronics, Health & Beauty, Mobile Accessories, Fashion & Apparel with free delivery across Pakistan.",
        keywords: "online shopping, ecommerce, pakistan, kitchen, toys, home, gadgets, health, beauty, mobile accessories, fashion, deals, Adnan Deals",
        author: "Adnan Deals",
        viewport: "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=yes"
    };
    
    // ==================== API CONFIGURATION ====================
    const API_CONFIG = {
        timeout: 10000,
        retryAttempts: 3,
        retryDelay: 1000,
        cacheProducts: true,
        cacheDuration: 300000 // 5 minutes
    };
    
    // ==================== HELPER FUNCTIONS ====================
    function getSheetId() {
        return SHEET_ID;
    }
    
    function getApiUrl(method = 'gviz') {
        return API_URLS[method] || API_URLS.gviz;
    }
    
    function getCategoryById(id) {
        return CATEGORIES.find(cat => cat.id === id) || CATEGORIES[0];
    }
    
    function getBannerById(id) {
        return BANNERS.find(banner => banner.id === id) || BANNERS[0];
    }
    
    function formatPrice(price) {
        return `${PRODUCTS_SETTINGS.currency} ${Number(price).toLocaleString()}`;
    }
    
    function getDiscountPercentage(original, current) {
        if (!original || original <= current) return 0;
        return Math.round(((original - current) / original) * 100);
    }
    
    // ==================== EXPORT CONFIG ====================
    return {
        // Core
        sheetId: SHEET_ID,
        sheetName: SHEET_NAME,
        apiUrls: API_URLS,
        getApiUrl,
        getSheetId,
        
        // Business
        business: BUSINESS,
        
        // Categories
        categories: CATEGORIES,
        getCategoryById,
        
        // Banners
        banners: BANNERS,
        getBannerById,
        
        // Settings
        products: PRODUCTS_SETTINGS,
        cart: CART_SETTINGS,
        order: ORDER_SETTINGS,
        shipping: SHIPPING,
        ui: UI_SETTINGS,
        api: API_CONFIG,
        
        // Footer
        footer: FOOTER,
        
        // SEO
        meta: META,
        
        // Breakpoints
        breakpoints: BREAKPOINTS,
        
        // Helpers
        formatPrice,
        getDiscountPercentage,
        
        // Version
        version: "3.0.0",
        buildDate: "2026-03-27"
    };
})();

// Make config available globally
if (typeof window !== 'undefined') {
    window.CONFIG = CONFIG;
}

// For Node.js environment (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}