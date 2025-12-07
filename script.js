// Pizza Menu Data
const pizzas = [
    {
        id: 1,
        name: 'Margherita',
        emoji: '🍕',
        price: 9.99,
        category: 'vegetarian',
        description: 'Fresh mozzarella, basil, tomato sauce'
    },
    {
        id: 2,
        name: 'Pepperoni',
        emoji: '🍕',
        price: 11.99,
        category: 'meat',
        description: 'Classic pepperoni pizza with extra cheese'
    },
    {
        id: 3,
        name: 'Vegetarian Delight',
        emoji: '🍕',
        price: 10.99,
        category: 'vegetarian',
        description: 'Bell peppers, mushrooms, onions, olives'
    },
    {
        id: 4,
        name: 'Meat Lover',
        emoji: '🍕',
        price: 13.99,
        category: 'meat',
        description: 'Pepperoni, sausage, bacon, and ham'
    },
    {
        id: 5,
        name: 'BBQ Chicken',
        emoji: '🍕',
        price: 12.99,
        category: 'meat',
        description: 'Grilled chicken, BBQ sauce, red onion'
    },
    {
        id: 6,
        name: 'Hawaiian',
        emoji: '🍕',
        price: 11.99,
        category: 'specialty',
        description: 'Pineapple, ham, and cheese on tomato base'
    },
    {
        id: 7,
        name: 'Four Cheese',
        emoji: '🍕',
        price: 11.99,
        category: 'vegetarian',
        description: 'Mozzarella, cheddar, feta, parmesan'
    },
    {
        id: 8,
        name: 'Spinach & Feta',
        emoji: '🍕',
        price: 10.99,
        category: 'vegetarian',
        description: 'Creamy spinach, feta cheese, garlic'
    },
    {
        id: 9,
        name: 'Supreme',
        emoji: '🍕',
        price: 14.99,
        category: 'specialty',
        description: 'Pepperoni, sausage, vegetables, extra cheese'
    },
    {
        id: 10,
        name: 'Buffalo Chicken',
        emoji: '🍕',
        price: 12.99,
        category: 'meat',
        description: 'Spicy buffalo sauce, chicken, blue cheese'
    },
    {
        id: 11,
        name: 'Mediterranean',
        emoji: '🍕',
        price: 11.99,
        category: 'specialty',
        description: 'Olives, tomatoes, artichokes, feta, spinach'
    },
    {
        id: 12,
        name: 'Philly Cheesesteak',
        emoji: '🍕',
        price: 13.99,
        category: 'meat',
        description: 'Sliced beef, peppers, onions, provolone'
    }
];

// Shopping Cart
let cart = [];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    displayPizzas('all');
    setupFilterButtons();
    loadCartFromStorage();
    updateCartUI();
});

// Display Pizzas
function displayPizzas(category) {
    const pizzaGrid = document.getElementById('pizzaGrid');
    pizzaGrid.innerHTML = '';

    const filteredPizzas = category === 'all' 
        ? pizzas 
        : pizzas.filter(pizza => pizza.category === category);

    filteredPizzas.forEach(pizza => {
        const card = document.createElement('div');
        card.className = 'pizza-card';
        card.innerHTML = `
            <div class="pizza-image">${pizza.emoji}</div>
            <div class="pizza-info">
                <div class="pizza-name">${pizza.name}</div>
                <span class="pizza-category">${pizza.category}</span>
                <p class="pizza-description">${pizza.description}</p>
                <div class="pizza-footer">
                    <span class="pizza-price">$${pizza.price.toFixed(2)}</span>
                    <button class="add-btn" onclick="openPizzaModal(${pizza.id})">View</button>
                </div>
            </div>
        `;
        pizzaGrid.appendChild(card);
    });
}

// Setup Filter Buttons
function setupFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            // Filter pizzas
            const category = this.getAttribute('data-filter');
            displayPizzas(category);
        });
    });
}

// Current Pizza for Modal
let currentPizza = null;

// Open Pizza Modal
function openPizzaModal(pizzaId) {
    currentPizza = pizzas.find(p => p.id === pizzaId);
    if (!currentPizza) return;

    const modal = document.getElementById('pizzaModal');
    document.getElementById('modalImage').textContent = currentPizza.emoji;
    document.getElementById('modalTitle').textContent = currentPizza.name;
    document.getElementById('modalDescription').textContent = currentPizza.description;
    document.getElementById('modalPrice').textContent = currentPizza.price.toFixed(2);
    document.getElementById('quantityInput').value = 1;

    modal.style.display = 'block';
}

// Close Pizza Modal
function closePizzaModal() {
    document.getElementById('pizzaModal').style.display = 'none';
}

// Increase Quantity
function increaseQuantity() {
    const input = document.getElementById('quantityInput');
    if (input.value < 10) {
        input.value = parseInt(input.value) + 1;
    }
}

// Decrease Quantity
function decreaseQuantity() {
    const input = document.getElementById('quantityInput');
    if (input.value > 1) {
        input.value = parseInt(input.value) - 1;
    }
}

// Add to Cart from Modal
function addToCartFromModal() {
    if (!currentPizza) return;

    const quantity = parseInt(document.getElementById('quantityInput').value);
    addToCart(currentPizza.id, quantity);
    closePizzaModal();
}

// Add to Cart
function addToCart(pizzaId, quantity) {
    const pizza = pizzas.find(p => p.id === pizzaId);
    if (!pizza) return;

    // Check if pizza already in cart
    const existingItem = cart.find(item => item.id === pizzaId);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: pizzaId,
            name: pizza.name,
            price: pizza.price,
            quantity: quantity
        });
    }

    saveCartToStorage();
    updateCartUI();
    showNotification('Added to cart!');
}

// Update Cart UI
function updateCartUI() {
    const cartCount = document.querySelector('.cart-count');
    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalQuantity;

    const cartItemsContainer = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty. Start ordering!</p>';
        updateCartSummary();
        return;
    }

    let html = '';
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        html += `
            <div class="cart-item">
                <div class="item-details">
                    <div class="item-name">${item.name}</div>
                    <div class="item-price">$${item.price.toFixed(2)}</div>
                </div>
                <div class="item-quantity">
                    <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <input type="number" value="${item.quantity}" readonly>
                    <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                <div style="min-width: 80px; text-align: right;">
                    <div style="font-weight: bold; color: #d32f2f;">$${itemTotal.toFixed(2)}</div>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `;
    });

    cartItemsContainer.innerHTML = html;
    updateCartSummary();
}

// Update Item Quantity
function updateQuantity(pizzaId, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(pizzaId);
        return;
    }

    const item = cart.find(i => i.id === pizzaId);
    if (item) {
        item.quantity = newQuantity;
        saveCartToStorage();
        updateCartUI();
    }
}

// Remove from Cart
function removeFromCart(pizzaId) {
    cart = cart.filter(item => item.id !== pizzaId);
    saveCartToStorage();
    updateCartUI();
}

// Update Cart Summary
function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const delivery = cart.length > 0 ? 3.00 : 0;
    const total = subtotal + tax + delivery;

    document.getElementById('subtotal').textContent = '$' + subtotal.toFixed(2);
    document.getElementById('tax').textContent = '$' + tax.toFixed(2);
    document.getElementById('delivery').textContent = '$' + delivery.toFixed(2);
    document.getElementById('total').textContent = '$' + total.toFixed(2);
}

// Clear Cart
function clearCart() {
    if (cart.length === 0) {
        alert('Cart is already empty!');
        return;
    }
    if (confirm('Are you sure you want to clear your cart?')) {
        cart = [];
        saveCartToStorage();
        updateCartUI();
        showNotification('Cart cleared!');
    }
}

// Checkout
function checkout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = total * 0.1;
    const finalTotal = total + tax + 3.00;

    alert(`Thank you for your order!\n\nOrder Summary:\n- Subtotal: $${total.toFixed(2)}\n- Tax (10%): $${tax.toFixed(2)}\n- Delivery: $3.00\n- Total: $${finalTotal.toFixed(2)}\n\nYour pizza will be delivered in 30 minutes or less!`);
    
    cart = [];
    saveCartToStorage();
    updateCartUI();
}

// Local Storage
function saveCartToStorage() {
    localStorage.setItem('pizzaCart', JSON.stringify(cart));
}

function loadCartFromStorage() {
    const saved = localStorage.getItem('pizzaCart');
    if (saved) {
        cart = JSON.parse(saved);
    }
}

// Notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background-color: #4caf50;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 2000;
        animation: slideInRight 0.3s;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('pizzaModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}
