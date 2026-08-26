// ==========================================
// CONFIG
// Use the SAME host (127.0.0.1 or localhost)
// as your frontend page, otherwise cookies
// sent via credentials:"include" will break.
// ==========================================
const API = "http://127.0.0.1:8080/api/cart";

// ==========================================
// ADD TO CART
// ==========================================
async function addToCart(id, name, price) {
    console.log("ADD TO CART:", id, name, price);

    const item = {
        productId: Number(id),
        productName: String(name),
        price: Number(price),
        quantity: 1
    };

    try {
        const response = await fetch(API + "/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            credentials: "include",
            body: JSON.stringify(item)
        });

        console.log("STATUS:", response.status);

        const responseText = await response.text();
        console.log("BACKEND RESPONSE:", responseText);

        if (!response.ok) {
            throw new Error("HTTP " + response.status + " : " + responseText);
        }

        alert(name + " added to cart successfully!");
        await loadCart();

    } catch (error) {
        console.error("ADD TO CART ERROR:", error);

        // "Failed to fetch" specifically = server unreachable or CORS blocked it
        if (error.message === "Failed to fetch") {
            alert(
                "Could not reach the server.\n\n" +
                "Check that:\n" +
                "1. Backend is running on " + API + "\n" +
                "2. CORS is enabled on backend for this page's origin\n" +
                "3. Frontend and backend use the same host (127.0.0.1 vs localhost)"
            );
        } else {
            alert("Unable to add product.\n\n" + error.message);
        }
    }
}

// ==========================================
// LOAD CART
// ==========================================
async function loadCart() {
    try {
        const response = await fetch(API, {
            method: "GET",
            credentials: "include",
            headers: { "Accept": "application/json" }
        });

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const cart = await response.json();
        console.log("CART:", cart);

        const cartItems = document.getElementById("cartItems");
        const cartTotal = document.getElementById("cartTotal");
        const cartCount = document.getElementById("cartCount");

        if (!cartItems || !cartTotal || !cartCount) {
            console.error("Cart HTML elements missing");
            return;
        }

        if (!cart || cart.length === 0) {
            cartItems.innerHTML = `
                <div class="empty-cart">
                    <h3>🛒 Your cart is empty</h3>
                    <p>Add products to your cart.</p>
                </div>
            `;
            cartTotal.innerText = "0.00";
            cartCount.innerText = "0";
            return;
        }

        let total = 0;
        let count = 0;
        let html = "";

        cart.forEach(item => {
            const price = Number(item.price) || 0;
            const quantity = Number(item.quantity) || 0;
            const itemTotal = price * quantity;

            total += itemTotal;
            count += quantity;

            html += `
                <div class="cart-item">
                    <h4>${item.productName}</h4>
                    <p>Price: ₹${price.toFixed(2)}</p>
                    <p>Quantity: ${quantity}</p>
                    <p>Total: ₹${itemTotal.toFixed(2)}</p>
                    <button onclick="removeFromCart(${item.id})">Remove</button>
                </div>
                <hr>
            `;
        });

        cartItems.innerHTML = html;
        cartTotal.innerText = total.toFixed(2);
        cartCount.innerText = count;

    } catch (error) {
        console.error("LOAD CART ERROR:", error);
    }
}

// ==========================================
// REMOVE
// ==========================================
async function removeFromCart(id) {
    try {
        const response = await fetch(API + "/" + id, {
            method: "DELETE",
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Remove failed");
        }

        await loadCart();

    } catch (error) {
        console.error(error);
        alert("Unable to remove item");
    }
}

// ==========================================
// CLEAR
// ==========================================
async function clearCart() {
    try {
        const response = await fetch(API + "/clear", {
            method: "DELETE",
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Clear failed");
        }

        await loadCart();

    } catch (error) {
        console.error(error);
    }
}

// ==========================================
// OPEN / CLOSE CART
// ==========================================
function openCart() {
    const cartBox = document.getElementById("cartBox");
    if (!cartBox) {
        console.error("cartBox not found");
        return;
    }
    cartBox.style.display = "block";
    loadCart();
}

function closeCart() {
    const cartBox = document.getElementById("cartBox");
    if (cartBox) {
        cartBox.style.display = "none";
    }
}

// ==========================================
// CHECKOUT
// ==========================================
function checkout() {
    alert("Checkout feature coming soon!");
}

// ==========================================
// PAGE LOAD
// ==========================================
document.addEventListener("DOMContentLoaded", function () {
    console.log("Cart JS loaded");
    loadCart();
});