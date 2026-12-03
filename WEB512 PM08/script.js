// 1. Product data. Each id matches a button on products.html.
const products = [
    { id: "headphones", name: "Wireless headphones", price: 499 },
    { id: "watch", name: "Smart watch", price: 699 },
    { id: "speaker", name: "Portable speaker", price: 349 },
    { id: "bag", name: "Everyday backpack", price: 399 },
    { id: "lamp", name: "Desk lamp", price: 249 },
    { id: "bottle", name: "Reusable bottle", price: 179 },
];
// localStorage keeps the cart when you move to another page or refresh.
// Only product IDs and quantities are saved; form details are not saved.
let cart = [];
try {
    const savedCart = JSON.parse(localStorage.getItem("swiftmart-cart")) || [];
    if (Array.isArray(savedCart)) {
        cart = savedCart.filter(function (item) {
            return item && products.some(product => product.id === item.id)
                && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99;
        });
    }
} catch (error) {
    cart = []; // Invalid saved data should not break the website.
}
// 2. Small helper functions avoid repeating the same code.
function money(amount) {
    return "R" + amount.toFixed(2);
}
let notificationTimer;
function notify(message) {
    document.getElementById("notification").textContent = message;
    clearTimeout(notificationTimer);
    notificationTimer = setTimeout(function () {
        document.getElementById("notification").textContent = "";
    }, 3500);
}
function saveCart() {
    try {
        localStorage.setItem("swiftmart-cart", JSON.stringify(cart));
    } catch (error) {
        notify("Browser storage is unavailable. Your cart may not carry to another page.");
    }
    updateCartCount();
}
function itemCount() {
    let count = 0;
    cart.forEach(function (item) { count += item.quantity; });
    return count;
}
function updateCartCount() {
    document.querySelectorAll(".cart-count").forEach(function (badge) {
        badge.textContent = itemCount();
    });
}
// 3. Add to cart. Repeated clicks increase the existing quantity.
document.querySelectorAll(".add-button").forEach(function (button) {
    button.addEventListener("click", function () {
        const id = button.dataset.product;
        const existingItem = cart.find(function (item) { return item.id === id; });
        if (existingItem) {
            if (existingItem.quantity >= 99) { notify("Maximum 99 of each product."); return; }
            existingItem.quantity += 1;
        } else {
            cart.push({ id: id, quantity: 1 });
        }
        saveCart();
        notify("Added to your cart.");
    });
});
// 4. This function runs only if the current page has a cart container.
function displayCart() {
    const container = document.getElementById("cart-items");
    if (!container) { return; }
    container.innerHTML = "";
    let total = 0;
    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart"><h2>Your cart is empty.</h2><p>Visit Products to find something you like.</p></div>';
    }
    cart.forEach(function (item) {
        const product = products.find(function (product) { return product.id === item.id; });
        total += product.price * item.quantity;
        const row = document.createElement("article");
        row.className = "cart-row";
        // Values below come from the fixed product list, never from form input.
        row.innerHTML = `
            <img src="images/${product.id}.svg" alt="${product.name}">
            <div class="cart-details"><h2>${product.name}</h2><p>${money(product.price)} each</p>
            <div class="quantity-controls">
                <button type="button" data-action="minus" aria-label="Decrease ${product.name} quantity">−</button>
                <span>${item.quantity}</span>
                <button type="button" data-action="plus" aria-label="Increase ${product.name} quantity">+</button>
                <button type="button" class="remove" data-action="remove" aria-label="Remove ${product.name}">Remove</button>
            </div></div><strong>${money(product.price * item.quantity)}</strong>`;
        row.querySelectorAll("button").forEach(function (button) {
            button.addEventListener("click", function () {
                const action = button.dataset.action;
                if (action === "plus") {
                    if (item.quantity >= 99) { notify("Maximum 99 of each product."); return; }
                    item.quantity += 1;
                }
                if (action === "minus") { item.quantity -= 1; }
                if (action === "remove" || item.quantity === 0) {
                    cart = cart.filter(function (cartItem) { return cartItem.id !== item.id; });
                }
                // Display a personalised order confirmation message.
document.getElementById("order-result").textContent =
    "Thank you, " + name + "! Your order for " + count +
    " item(s) has been confirmed. You should receive an order confirmation in your email shortly.";
                saveCart();
                displayCart(); // Rebuild rows and totals after a change.
            });
        });
        container.appendChild(row);
    });
    document.getElementById("summary-count").textContent = itemCount();
    document.getElementById("cart-total").textContent = money(total);
    document.getElementById("order-button").disabled = cart.length === 0;
}
// 5. Reject spaces-only text. HTML handles missing values and email format.
// input events clear custom errors as soon as the user edits the field.
document.querySelectorAll("input, textarea").forEach(function (field) {
    function checkSpaces() {
        field.setCustomValidity(field.value && !field.value.trim() ? "Please enter text, not only spaces." : "");
    }
    field.addEventListener("input", checkSpaces);
    field.addEventListener("change", checkSpaces);
});
const contactForm = document.getElementById("contact-form");
if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
        event.preventDefault(); // Keep the browser on this page.
        if (!contactForm.reportValidity()) { return; }
        document.getElementById("contact-result").textContent = "Your message passed validation.";
        // Keep the message visible so the user can still copy it.
    });
}
const checkoutForm = document.getElementById("checkout-form");
if (checkoutForm) {
    checkoutForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!checkoutForm.reportValidity() || cart.length === 0) { return; }
        const count = itemCount();
        // textContent treats the customer's name as text, not HTML code.
        const name = document.getElementById("order-name").value.trim();
        document.getElementById("order-result").textContent = "Thank you, " + name + ". Your order for " + count + " item(s) is complete locally.";
        cart = [];
        saveCart();
        displayCart();
        checkoutForm.reset();
    });
}
updateCartCount();
displayCart();
