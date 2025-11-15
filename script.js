// ===================================
// SAMPLE BOOK DATA
// ===================================
const books = [
    {
        id: 1,
        title: "1984",
        author: "George Orwell",
        category: "Fiction",
        price: 15.99,
        image: "1984.webp"  // Changed from emoji to actual file
    },
    {
        id: 2,
        title: "Sapiens",
        author: "Yuval Noah Harari",
        category: "Non-Fiction",
        price: 18.99,
        image: "Sapiens.jpg"  // Changed from emoji to actual file
    },
    {
        id: 3,
        title: "The Hobbit",
        author: "J.R.R. Tolkien",
        category: "Fantasy",
        price: 14.99,
        image: "The Hobbit.webp"  // Changed from emoji to actual file
    },
    {
        id: 4,
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        category: "Science",
        price: 16.99,
        image: "BriefhistoryTime.jpg"  // Changed from emoji to actual file
    },
    {
        id: 5,
        title: "Steve Jobs",
        author: "Walter Isaacson",
        category: "Biography",
        price: 19.99,
        image: "Steve Jobs.jpg"  
    },
    {
        id: 6,
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        category: "Fiction",
        price: 12.99,
        image: "To Kill a Mockingbird.webp"  // Changed from emoji to actual file
    },
    {
        id: 7,
        title: "Thinking, Fast and Slow",
        author: "Daniel Kahneman",
        category: "Non-Fiction",
        price: 17.99,
        image: "Thinking, Fast and Slow.webp"  // Changed from emoji to actual file
    },
    {
        id: 8,
        title: "Harry Potter and the Sorcerer's Stone",
        author: "J.K. Rowling",
        category: "Fantasy",
        price: 13.99,
        image: "Harry Potter and the Sorcerer's Stone.jpg"  // Changed from emoji to actual file
    },
    {
        id: 9,
        title: "Cosmos",
        author: "Carl Sagan",
        category: "Science",
        price: 15.99,
        image: "Cosmos.jpg"  // Changed from emoji to actual file
    },
    {
        id: 10,
        title: "The Diary of a Young Girl",
        author: "Anne Frank",
        category: "Biography",
        price: 11.99,
        image: "The Diary of a Young Girl.jpg"  // Changed from emoji to actual file
    },
    {
        id: 11,
        title: "Pride and Prejudice",
        author: "Jane Austen",
        category: "Fiction",
        price: 10.99,
        image: "Pride and Prejudice.jpg"  // Changed from emoji to actual file
    },
    {
        id: 12,
        title: "Educated",
        author: "Tara Westover",
        category: "Biography",
        price: 16.99,
        image: "Educated.webp"  
    }
];

// ===================================
// GLOBAL STATE
// ===================================
let cart = [];
let filteredBooks = [...books];
let currentCategory = "all";

// ===================================
// DOM ELEMENTS
// ===================================
const booksContainer = document.getElementById("books-container");
const cartItemsList = document.getElementById("cart-items");
const totalPriceElement = document.getElementById("total-price");
const cartCountElement = document.getElementById("cart-count");
const cartSidebar = document.getElementById("cart-sidebar");
const cartToggleBtn = document.getElementById("cart-toggle");
const closeCartBtn = document.getElementById("close-cart");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchStatus = document.getElementById("search-status");
const categoryButtons = document.querySelectorAll(".category-btn");
const noResultsDiv = document.getElementById("no-results");
const notificationDiv = document.getElementById("notification");
const checkoutBtn = document.getElementById("checkout-btn");

// ===================================
// INITIALIZATION
// ===================================
document.addEventListener("DOMContentLoaded", () => {
    displayBooks(books);
    setupEventListeners();
});

// ===================================
// EVENT LISTENERS SETUP
// ===================================
function setupEventListeners() {
    // Cart toggle
    cartToggleBtn.addEventListener("click", toggleCart);
    closeCartBtn.addEventListener("click", toggleCart);
    
    // Search functionality
    searchForm.addEventListener("submit", handleSearchSubmit);
    searchInput.addEventListener("input", debounce(handleSearchInput, 300));
    
    // Category filters
    categoryButtons.forEach(btn => {
        btn.addEventListener("click", handleCategoryClick);
    });
    
    // Checkout button
    checkoutBtn.addEventListener("click", handleCheckout);
    
    // Close cart when clicking outside
    document.addEventListener("click", (e) => {
        if (cartSidebar.classList.contains("open") && 
            !cartSidebar.contains(e.target) && 
            !cartToggleBtn.contains(e.target)) {
            toggleCart();
        }
    });
    
    // Keyboard accessibility for cart
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && cartSidebar.classList.contains("open")) {
            toggleCart();
        }
    });
}

// ===================================
// DISPLAY BOOKS
// ===================================
function displayBooks(booksToDisplay) {
    booksContainer.innerHTML = "";
    
    if (booksToDisplay.length === 0) {
        noResultsDiv.style.display = "block";
        booksContainer.style.display = "none";
    } else {
        noResultsDiv.style.display = "none";
        booksContainer.style.display = "grid";
        
        booksToDisplay.forEach(book => {
            const bookCard = createBookCard(book);
            booksContainer.appendChild(bookCard);
        });
    }
}

// ===================================
// CREATE BOOK CARD
// ===================================
function createBookCard(book) {
    const card = document.createElement("article");
    card.className = "book-card";
    card.setAttribute("data-book-id", book.id);
    
    card.innerHTML = `
       
    <div>
        <img src="${book.image}" alt="Book cover of ${escapeHtml(book.title)}" class="book-image">
     </div>
    <h3 class="book-title">${escapeHtml(book.title)}</h3>
    <p class="book-author">by ${escapeHtml(book.author)}</p>
    <span class="book-category">${escapeHtml(book.category)}</span>
    <p class="book-price">$${book.price.toFixed(2)}</p>
    <button 
        class="add-to-cart-btn" 
        onclick="addToCart(${book.id})"
        aria-label="Add ${escapeHtml(book.title)} by ${escapeHtml(book.author)} to cart">
        Add to Cart
    </button>


    `;
    
    return card;
}

// ===================================
// SEARCH FUNCTIONALITY
// ===================================
function handleSearchSubmit(e) {
    e.preventDefault();
    performSearch(searchInput.value);
}

function handleSearchInput(e) {
    performSearch(e.target.value);
}

function performSearch(query) {
    const searchTerm = query.toLowerCase().trim();
    
    if (!searchTerm) {
        filteredBooks = currentCategory === "all" 
            ? [...books] 
            : books.filter(book => book.category === currentCategory);
        displayBooks(filteredBooks);
        announceSearchResults(filteredBooks.length, true);
        return;
    }
    
    const baseBooks = currentCategory === "all" 
        ? books 
        : books.filter(book => book.category === currentCategory);
    
    filteredBooks = baseBooks.filter(book => 
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm)
    );
    
    displayBooks(filteredBooks);
    announceSearchResults(filteredBooks.length, false, searchTerm);
}

function announceSearchResults(count, isCleared, searchTerm = "") {
    if (isCleared) {
        searchStatus.textContent = `Showing all ${count} books`;
    } else {
        searchStatus.textContent = `Found ${count} book${count !== 1 ? 's' : ''} matching "${searchTerm}"`;
    }
}

// Debounce utility function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// ===================================
// CATEGORY FILTERING
// ===================================
function handleCategoryClick(e) {
    const category = e.target.dataset.category;
    
    // Update active button
    categoryButtons.forEach(btn => btn.classList.remove("active"));
    e.target.classList.add("active");
    
    // Update current category
    currentCategory = category;
    
    // Filter books
    if (category === "all") {
        filteredBooks = [...books];
    } else {
        filteredBooks = books.filter(book => book.category === category);
    }
    
    // Clear search input
    searchInput.value = "";
    
    // Display filtered books
    displayBooks(filteredBooks);
    
    // Announce to screen readers
    searchStatus.textContent = `Showing ${filteredBooks.length} ${category} books`;
}

// ===================================
// SHOPPING CART FUNCTIONS
// ===================================
function addToCart(bookId) {
    const book = books.find(b => b.id === bookId);
    
    if (!book) return;
    
    const existingItem = cart.find(item => item.id === bookId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...book,
            quantity: 1
        });
    }
    
    updateCartUI();
    showNotification(`"${book.title}" added to cart`);
}

function removeFromCart(bookId) {
    const index = cart.findIndex(item => item.id === bookId);
    
    if (index !== -1) {
        const bookTitle = cart[index].title;
        cart.splice(index, 1);
        updateCartUI();
        showNotification(`"${bookTitle}" removed from cart`);
    }
}

function updateQuantity(bookId, newQuantity) {
    const item = cart.find(item => item.id === bookId);
    
    if (item) {
        if (newQuantity <= 0) {
            removeFromCart(bookId);
        } else {
            item.quantity = newQuantity;
            updateCartUI();
        }
    }
}

// ===================================
// CART UI UPDATE
// ===================================
function updateCartUI() {
    // Update cart count badge
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.textContent = totalItems;
    
    // Render cart items
    if (cart.length === 0) {
        cartItemsList.innerHTML = '<li class="empty-cart">Your cart is empty</li>';
        checkoutBtn.disabled = true;
    } else {
        cartItemsList.innerHTML = cart.map(item => `
            <li class="cart-item">
                <div class="item-info">
                    <div class="item-title">${escapeHtml(item.title)}</div>
                    <div class="item-author">by ${escapeHtml(item.author)}</div>
                </div>
                <div class="item-controls">
                    <button 
                        onclick="updateQuantity(${item.id}, ${item.quantity - 1})" 
                        aria-label="Decrease quantity of ${escapeHtml(item.title)}">
                        −
                    </button>
                    <span class="quantity" aria-label="Quantity">${item.quantity}</span>
                    <button 
                        onclick="updateQuantity(${item.id}, ${item.quantity + 1})" 
                        aria-label="Increase quantity of ${escapeHtml(item.title)}">
                        +
                    </button>
                </div>
                <div class="item-price" aria-label="Item total price">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
                <button 
                    onclick="removeFromCart(${item.id})" 
                    class="remove-btn" 
                    aria-label="Remove ${escapeHtml(item.title)} from cart">
                    ✕
                </button>
            </li>
        `).join('');
        checkoutBtn.disabled = false;
    }
    
    // Update total price
    const total = calculateTotal();
    totalPriceElement.textContent = total.toFixed(2);
}

// ===================================
// CALCULATE TOTAL
// ===================================
function calculateTotal() {
    return cart.reduce((total, item) => {
        return total + (item.price * item.quantity);
    }, 0);
}

// ===================================
// TOGGLE CART SIDEBAR
// ===================================
function toggleCart() {
    const isOpen = cartSidebar.classList.toggle("open");
    cartToggleBtn.setAttribute("aria-expanded", isOpen);
    cartSidebar.setAttribute("aria-hidden", !isOpen);
    
    if (isOpen) {
        // Focus on close button when cart opens
        closeCartBtn.focus();
    }
}

// ===================================
// NOTIFICATION SYSTEM
// ===================================
function showNotification(message) {
    notificationDiv.textContent = message;
    notificationDiv.classList.add("show");
    
    setTimeout(() => {
        notificationDiv.classList.remove("show");
    }, 3000);
}

// ===================================
// CHECKOUT HANDLER
// ===================================
function handleCheckout() {
    if (cart.length === 0) return;
    
    const total = calculateTotal();
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    alert(`Checkout Summary:\n\nTotal Items: ${itemCount}\nTotal Price: $${total.toFixed(2)}\n\nThank you for shopping at BookNook!`);
    
    // Clear cart after checkout
    cart = [];
    updateCartUI();
    toggleCart();
    showNotification("Order placed successfully! Thank you for your purchase.");
}

// ===================================
// UTILITY FUNCTIONS
// ===================================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===================================
// ACCESSIBILITY: Announce dynamic content
// ===================================
function announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    document.body.appendChild(announcement);
    
    setTimeout(() => {
        document.body.removeChild(announcement);
    }, 1000);
}

// ===================================
// SMOOTH SCROLLING FOR NAVIGATION
// ===================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#' || href === '#home') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ===================================
// PERFORMANCE: Lazy loading for images (if real images used)
// ===================================
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    observer.unobserve(img);
                }
            }
        });
    });
    
    // This would be used if we had real images
    // document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
}

// ===================================
// CONSOLE WELCOME MESSAGE
// ===================================
console.log('%c📚 Welcome to BookNook!', 'color: #e67e22; font-size: 20px; font-weight: bold;');
console.log('%cBuilt with HTML, CSS, and JavaScript', 'color: #3498db; font-size: 14px;');