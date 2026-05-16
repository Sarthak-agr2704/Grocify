let cart = [];
let total = 0;

const products = [
    {
        
        name: "Apples",
        price: 2,
        image: "images/apple.jpg",
        category: "Fruits"
    },
    {
        name: "Tomatoes",
        price: 1.5,
        image: "images/tomato.jpg",
        category: "Vegetables"
    },
    {
        name: "Milk",
        price: 1,
        image: "images/milk.jpg",
        category: "Dairy"
    },
    {
        name: "Rice",
        price: 6,
        image: "images/rice.jpg",
        category: "Grains"
    },
    {
        name: "Sugar",
        price: 3,
        image: "images/sugar.jpg",
        category: "Grains"
    }

];

function filterProducts(category) {
    const productList = document.getElementById("product-list");
    productList.innerHTML = "";

    const filtered = category === "All" 
        ? products 
        : products.filter(p => p.category === category);

    displayProducts(filtered);

    // Update recommended based on same category
    displayRecommended(category !== "All" ? category : null);
}


// SEARCH PRODUCTS
const searchBar = document.getElementById("search-bar");
if(searchBar){
    searchBar.addEventListener("input", () => {
        const query = searchBar.value.toLowerCase();
        const filtered = products.filter(p => p.name.toLowerCase().includes(query));
        displayProducts(filtered);
    });
}

// SORT PRODUCTS
function sortProducts(option){
    let sorted = [...products]; // copy array
    if(option === "price-low-high"){
        sorted.sort((a,b) => a.price - b.price);
    } else if(option === "price-high-low"){
        sorted.sort((a,b) => b.price - a.price);
    } else if(option === "newest"){
        sorted.reverse(); // assuming newest products are added at end
    }
    displayProducts(sorted);
}

// REUSABLE FUNCTION TO DISPLAY PRODUCTS
function displayProducts(productArray){
    const productList = document.getElementById("product-list");
    if(!productList) return;
    productList.innerHTML = "";

    productArray.forEach(product => {
        const div = document.createElement("div");
        div.className = "product-card";

        div.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>$${product.price}</p>
            <button onclick="addToCart('${product.name}', ${product.price})">Add to Cart</button>
        `;

        productList.appendChild(div);
    });
}



document.addEventListener("DOMContentLoaded", () => {
    const productList = document.getElementById("product-list");
    if (!productList) return;

    products.forEach(product => {
        const div = document.createElement("div");
        div.className = "product-card";

        div.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>$${product.price}</p>
            <button onclick="addToCart('${product.name}', ${product.price})">
                Add to Cart
            </button>
        `;

        productList.appendChild(div);
    });
});




function addToCart(product, price) {
    const existing = cart.find(item => item.product === product);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ product, price, quantity: 1 });
    }
    updateCart();
}

// Define available coupons
const coupons = {
    "FRESH10": 10,  // 10% off
    "SAVE20": 20,   // 20% off
    "WELCOME5": 5   // 5% off
};

let appliedDiscount = 0;

function applyCoupon(){
    const code = document.getElementById("coupon-code").value.toUpperCase();
    const messageEl = document.getElementById("coupon-message");

    if(coupons[code]){
        appliedDiscount = coupons[code];
        messageEl.textContent = `Coupon applied! ${appliedDiscount}% off`;
        updateCart();
    } else {
        appliedDiscount = 0;
        messageEl.textContent = "Invalid coupon code";
        updateCart();
    }
}

// UPDATE CART FUNCTION (modify existing)
function updateCart() {
    const cartItems = document.getElementById("cart-items");
    const totalEl = document.getElementById("total");
    cartItems.innerHTML = "";
    let subtotal = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;

        const li = document.createElement("li");
        li.innerHTML = `
            ${item.product} - $${item.price} x 
            <input type="number" value="${item.quantity}" min="1" onchange="changeQuantity('${item.product}', this.value)">
        `;
        cartItems.appendChild(li);
    });

    // Apply discount
    let discountAmount = (appliedDiscount / 100) * subtotal;
    total = subtotal - discountAmount;

    totalEl.textContent = total.toFixed(2);
}




function changeQuantity(product, qty) {
    const item = cart.find(i => i.product === product);
    if (item) {
        item.quantity = parseInt(qty);
        updateCart();
    }
}

function updateStatus(email, date, status){
    let users = JSON.parse(localStorage.getItem("users")) || [];
    users.forEach(u => {
        if(u.email === email){
            u.orders.forEach(o => {
                if(o.date === date){
                    o.status = status;
                }
            });
        }
    });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Order status updated");
}





function checkout() {
    console.log("Checkout clicked"); // DEBUG

    if (cart.length === 0) {
        alert("Cart is empty!");
        return;
    }

    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });

    let discountAmount = (appliedDiscount / 100) * subtotal;
    let finalTotal = subtotal - discountAmount;

    const deliveryMethodEl = document.querySelector('input[name="delivery"]:checked');
    if (!deliveryMethodEl) {
        alert("Please select delivery method");
        return;
    }
    const deliveryMethod = deliveryMethodEl.value;

    const addressField = document.getElementById("delivery-address");
    const address =
        deliveryMethod === "Home Delivery"
            ? (addressField ? addressField.value : "")
            : "Store Pickup";

    if (deliveryMethod === "Home Delivery" && address.trim() === "") {
        alert("Please enter delivery address");
        return;
    }

    const couponInput = document.getElementById("coupon-code");
    const couponName = couponInput && couponInput.value
        ? couponInput.value.toUpperCase()
        : "None";

    let proceed = confirm(`Total: $${finalTotal.toFixed(2)}\nProceed to payment?`);
    if (!proceed) return;

    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
        alert("Please login first");
        window.location.href = "login.html";
        return;
    }

    const order = {
        date: new Date().toLocaleString(),
        items: [...cart],
        subtotal: subtotal.toFixed(2),
        discount: discountAmount.toFixed(2),
        total: finalTotal.toFixed(2),
        coupon: couponName,
        delivery: deliveryMethod,
        address: address,
        status: "Placed"
    };

    currentUser.orders = currentUser.orders || [];
    currentUser.orders.push(order);

    let users = JSON.parse(localStorage.getItem("users")) || [];
    users = users.map(u => u.email === currentUser.email ? currentUser : u);

    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(currentUser));

    console.log("Redirecting to payment page"); // DEBUG
    window.location.href = "payment.html";
}





function displayRecommended(category = null) {
    const recommendedList = document.getElementById("recommended-list");
    if (!recommendedList) return;
    recommendedList.innerHTML = "";

    // Pick top 3 products or filter by category if provided
    let recommended = [...products];

    // Example: recommend products from same category if category provided
    if (category) {
        recommended = recommended.filter(p => p.category === category);
    }

    // For demo, pick first 3 products
    recommended.slice(0,3).forEach(product => {
        const div = document.createElement("div");
        div.className = "product-card";

        div.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h4>${product.name}</h4>
            <p>$${product.price}</p>
            <button onclick="addToCart('${product.name}', ${product.price})">
                Add to Cart
            </button>
        `;
        recommendedList.appendChild(div);
    });
}

// Display recommended products on page load
document.addEventListener("DOMContentLoaded", () => {
    displayRecommended();
});

function toggleOrderDetails(index) {
    const details = document.getElementById(`details-${index}`);
    const icon = document.getElementById(`icon-${index}`);
    if(details.style.display === "none"){
        details.style.display = "block";
        icon.textContent = "▲";
    } else {
        details.style.display = "none";
        icon.textContent = "▼";
    }
}

document.querySelectorAll('input[name="delivery"]').forEach(radio => {
    radio.addEventListener("change", () => {
        document.getElementById("address-section").style.display =
            radio.value === "Home Delivery" && radio.checked ? "block" : "none";
    });
});
