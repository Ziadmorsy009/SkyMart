/* Page behaviour: product display, search, filter, sort and product details */

function productCard(product) {
  const hasDiscount = product.discount > 0;
  return `
    <article class="card product-card">
      ${hasDiscount ? `<span class="badge">-${product.discount}%</span>` : ""}
      <a href="product-details.html?id=${product.id}">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <h3>${product.name}</h3>
      </a>
      ${starRating(product.rating)}
      <p class="price">
        ${formatPrice(finalPrice(product))}
        ${hasDiscount ? `<del>${formatPrice(product.price)}</del>` : ""}
      </p>
      <button type="button" class="btn block" data-add="${product.id}">Add to Cart</button>
    </article>`;
}

function starRating(rating) {
  const full = Math.round(rating);
  return `<p class="rating" aria-label="Rated ${rating} out of 5">
    <span aria-hidden="true">${"★".repeat(full)}${"☆".repeat(5 - full)}</span> ${rating}
  </p>`;
}

function showProducts(containerId, products) {
  const container = document.getElementById(containerId);
  if (container) container.innerHTML = products.map(productCard).join("");
}

let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2000);
}

/* ---------- Home page ---------- */
function setupHomePage() {
  const categories = document.getElementById("categories");
  if (!categories) return;

  categories.innerHTML = CATEGORIES.map(function (category) {
    return `
      <a class="card category" href="products.html?category=${encodeURIComponent(category.name)}">
        <img src="${category.image}" alt="">
        <span>${category.name}</span>
      </a>`;
  }).join("");

  showProducts("featured", PRODUCTS.filter(function (p) { return p.featured; }));
  showProducts("best-sellers", PRODUCTS.filter(function (p) { return p.bestSeller; }));
}

/* ---------- Products page: search + filter + sort ---------- */
function setupProductsPage() {
  const list = document.getElementById("product-list");
  if (!list) return;

  const searchInput = document.getElementById("name-search");
  const categorySelect = document.getElementById("category-filter");
  const sortSelect = document.getElementById("sort-price");

  CATEGORIES.forEach(function (category) {
    categorySelect.add(new Option(category.name, category.name));
  });

  // Read ?search= and ?category= coming from other pages
  const params = new URLSearchParams(window.location.search);
  searchInput.value = params.get("search") || "";
  const wanted = params.get("category");
  if (CATEGORIES.some(function (c) { return c.name === wanted; })) {
    categorySelect.value = wanted;
  }

  function update() {
    const text = searchInput.value.trim().toLowerCase();
    const category = categorySelect.value;

    // filter() returns a new array, so sorting it does not change PRODUCTS
    const result = PRODUCTS.filter(function (product) {
      const matchesName = product.name.toLowerCase().includes(text);
      const matchesCategory = category === "all" || product.category === category;
      return matchesName && matchesCategory;
    });

    if (sortSelect.value === "low") {
      result.sort(function (a, b) { return finalPrice(a) - finalPrice(b); });
    }
    if (sortSelect.value === "high") {
      result.sort(function (a, b) { return finalPrice(b) - finalPrice(a); });
    }

    showProducts("product-list", result);
    document.getElementById("results-count").textContent =
      result.length === 0 ? "No products found. Try another search." : result.length + " products";
  }

  searchInput.addEventListener("input", update);
  categorySelect.addEventListener("change", update);
  sortSelect.addEventListener("change", update);
  update();
}

/* ---------- Product details page ---------- */
function setupDetailsPage() {
  const box = document.getElementById("product-details");
  if (!box) return;

  const product = findProduct(new URLSearchParams(window.location.search).get("id"));
  if (!product) {
    box.innerHTML = `<div class="empty"><p>Product not found.</p><a class="btn" href="products.html">Back to Products</a></div>`;
    document.getElementById("related-section").classList.add("hidden");
    return;
  }

  document.title = product.name + " | SkyMart";
  box.innerHTML = `
    <article class="details">
      <div class="gallery">
        <img id="main-image" src="${product.image}" alt="${product.name}">
        <div class="thumbnails">
          ${product.images.map(function (src, index) {
            return `<button type="button" data-src="${src}" class="${index === 0 ? "active" : ""}" aria-label="Show image ${index + 1}"><img src="${src}" alt=""></button>`;
          }).join("")}
        </div>
      </div>
      <div class="details-info">
        <p class="muted">${product.category}</p>
        <h1>${product.name}</h1>
        ${starRating(product.rating)}
        <p class="price big">
          ${formatPrice(finalPrice(product))}
          ${product.discount > 0 ? `<del>${formatPrice(product.price)}</del> <span class="save">${product.discount}% off</span>` : ""}
        </p>
        <p>${product.description}</p>
        <label for="quantity">Quantity</label>
        <div class="quantity">
          <button type="button" data-step="-1" aria-label="Decrease quantity">&minus;</button>
          <input type="number" id="quantity" value="1" min="1" max="${MAX_QUANTITY}">
          <button type="button" data-step="1" aria-label="Increase quantity">+</button>
        </div>
        <button type="button" class="btn" id="add-details">Add to Cart</button>
      </div>
    </article>`;

  const input = document.getElementById("quantity");
  input.addEventListener("change", function () { input.value = limitQuantity(input.value); });

  box.addEventListener("click", function (event) {
    const thumb = event.target.closest("button[data-src]");
    if (thumb) {
      document.getElementById("main-image").src = thumb.dataset.src;
      box.querySelectorAll("button[data-src]").forEach(function (b) {
        b.classList.toggle("active", b === thumb);
      });
    }
    const step = event.target.closest("button[data-step]");
    if (step) input.value = limitQuantity(Number(input.value) + Number(step.dataset.step));
  });

  document.getElementById("add-details").addEventListener("click", function () {
    addToCart(product.id, limitQuantity(input.value));
    showToast(product.name + " added to cart");
  });

  showProducts("related", PRODUCTS.filter(function (p) {
    return p.category === product.category && p.id !== product.id;
  }));
}

/* ---------- Shared by all pages ---------- */
function setupHeader() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  toggle.addEventListener("click", function () {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });

  // Show the user's name and a logout button after login
  const user = readStorage("skymart_session", null);
  if (user && user.name) {
    const item = document.getElementById("account-links");
    const greeting = document.createElement("span");
    greeting.textContent = "Hi, " + user.name.split(" ")[0] + " ";
    const logout = document.createElement("button");
    logout.type = "button";
    logout.className = "link-button";
    logout.textContent = "Logout";
    logout.addEventListener("click", function () {
      localStorage.removeItem("skymart_session");
      window.location.reload();
    });
    item.replaceChildren(greeting, logout);
  }
}

// "Add to Cart" buttons on all product cards
document.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-add]");
  if (!button) return;
  const product = findProduct(button.dataset.add);
  addToCart(product.id, 1);
  showToast(product.name + " added to cart");
});

// Refresh the cart if it changes in another tab or after pressing "Back"
function refreshCart() {
  updateCartCount();
  if (document.getElementById("cart-items")) renderCart();
}
window.addEventListener("storage", refreshCart);
window.addEventListener("pageshow", refreshCart);

setupHeader();
setupHomePage();
setupProductsPage();
setupDetailsPage();
setupCartPage();
updateCartCount();
