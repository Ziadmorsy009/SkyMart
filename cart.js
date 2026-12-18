/* Shopping cart: saved in Local Storage as [{ id, quantity }] */

const CART_KEY = "skymart_cart";
const MAX_QUANTITY = 10;
const SHIPPING_FEE = 60;
const FREE_SHIPPING_FROM = 2000;

/* Safe helpers: Local Storage can be blocked or hold broken data */
function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value === null ? fallback : value;
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

function getCart() {
  const cart = readStorage(CART_KEY, []);
  if (!Array.isArray(cart)) return [];
  return cart.filter(function (item) {
    return item && findProduct(item.id) && item.quantity > 0;
  });
}

function saveCart(cart) {
  writeStorage(CART_KEY, cart);
  updateCartCount();
}

/* Keeps a quantity a whole number between 1 and MAX_QUANTITY */
function limitQuantity(quantity) {
  const number = Math.floor(Number(quantity)) || 1;
  return Math.min(Math.max(number, 1), MAX_QUANTITY);
}

function addToCart(id, quantity) {
  const cart = getCart();
  const item = cart.find(function (entry) { return entry.id === id; });
  if (item) {
    item.quantity = limitQuantity(item.quantity + quantity);
  } else {
    cart.push({ id: id, quantity: limitQuantity(quantity) });
  }
  saveCart(cart);
}

function setQuantity(id, quantity) {
  const cart = getCart();
  cart.forEach(function (item) {
    if (item.id === id) item.quantity = limitQuantity(quantity);
  });
  saveCart(cart);
}

function removeFromCart(id) {
  saveCart(getCart().filter(function (item) { return item.id !== id; }));
}

function getCartTotals() {
  let count = 0;
  let subtotal = 0;
  getCart().forEach(function (item) {
    count += item.quantity;
    subtotal += finalPrice(findProduct(item.id)) * item.quantity;
  });
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  return { count: count, subtotal: subtotal, shipping: shipping, total: subtotal + shipping };
}

/* Number shown next to "Cart" in the navigation bar */
function updateCartCount() {
  const count = getCartTotals().count;
  document.querySelectorAll(".cart-count").forEach(function (badge) {
    badge.textContent = count;
  });
}

function showSummary() {
  const totals = getCartTotals();
  const values = {
    "summary-count": totals.count,
    "summary-subtotal": formatPrice(totals.subtotal),
    "summary-shipping": totals.shipping === 0 ? "Free" : formatPrice(totals.shipping),
    "summary-total": formatPrice(totals.total)
  };
  Object.keys(values).forEach(function (id) {
    const element = document.getElementById(id);
    if (element) element.textContent = values[id];
  });
}

/* ---------- Cart page ---------- */
function renderCart() {
  const list = document.getElementById("cart-items");
  const cart = getCart();

  document.getElementById("cart-empty").classList.toggle("hidden", cart.length > 0);
  document.getElementById("cart-content").classList.toggle("hidden", cart.length === 0);

  list.innerHTML = cart.map(function (item) {
    const product = findProduct(item.id);
    const price = finalPrice(product);
    return `
      <article class="card cart-item" data-id="${product.id}">
        <img src="${product.image}" alt="${product.name}">
        <div class="cart-info">
          <h3><a href="product-details.html?id=${product.id}">${product.name}</a></h3>
          <p class="muted">${formatPrice(price)} each</p>
          <div class="quantity">
            <button type="button" data-action="decrease" aria-label="Decrease quantity" ${item.quantity <= 1 ? "disabled" : ""}>&minus;</button>
            <span>${item.quantity}</span>
            <button type="button" data-action="increase" aria-label="Increase quantity" ${item.quantity >= MAX_QUANTITY ? "disabled" : ""}>+</button>
          </div>
        </div>
        <div class="cart-side">
          <strong>${formatPrice(price * item.quantity)}</strong>
          <button type="button" class="link-button" data-action="remove">Remove</button>
        </div>
      </article>`;
  }).join("");

  showSummary();
}

function setupCartPage() {
  const list = document.getElementById("cart-items");
  if (!list) return;

  // One listener for all buttons (event delegation)
  list.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.closest(".cart-item").dataset.id);
    const item = getCart().find(function (entry) { return entry.id === id; });
    const action = button.dataset.action;

    if (action === "remove") removeFromCart(id);
    if (action === "increase" && item) setQuantity(id, item.quantity + 1);
    if (action === "decrease" && item) setQuantity(id, item.quantity - 1);
    renderCart();
  });

  renderCart();
}
