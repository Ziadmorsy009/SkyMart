/* Form validation: register, login and checkout */

const USERS_KEY = "skymart_users";

/* Each rule returns an error message, or "" when the value is valid */
const RULES = {
  fullName: function (value) {
    return /^[\p{L}][\p{L} .'-]{2,}$/u.test(value) ? "" : "Enter your full name (letters only, at least 3).";
  },
  email: function (value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? "" : "Enter a valid email, like name@example.com.";
  },
  phone: function (value) {
    return /^01[0125][0-9]{8}$/.test(value) ? "" : "Enter an 11-digit Egyptian mobile number, like 01012345678.";
  },
  address: function (value) {
    return value.length >= 10 ? "" : "Enter your address (at least 10 characters).";
  },
  password: function (value) {
    return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(value) ? "" : "At least 8 characters, with a letter and a number.";
  }
};

function showError(input, message) {
  document.getElementById(input.id + "-error").textContent = message;
  input.classList.toggle("invalid", message !== "");
  input.setAttribute("aria-invalid", message !== "");
}

/* Validates the given fields; returns true only if all are valid */
function validateForm(form, rules) {
  let isValid = true;
  Object.keys(rules).forEach(function (name) {
    const input = form.elements[name];
    const isPassword = input.type === "password";
    const value = isPassword ? input.value : input.value.trim();
    const message = value === "" ? "This field is required." : rules[name](value);
    showError(input, message);
    if (message && isValid) {
      input.focus();
      isValid = false;
    }
  });
  return isValid;
}

function showMessage(text, type) {
  const box = document.getElementById("form-message");
  box.textContent = text;
  box.className = "message " + type;
}

/* Passwords are not stored as plain text. A real site must do this on a server. */
async function hashPassword(password) {
  if (!window.crypto || !window.crypto.subtle) return btoa(encodeURIComponent(password));
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(bytes)).map(function (b) {
    return b.toString(16).padStart(2, "0");
  }).join("");
}

function getUsers() {
  const users = readStorage(USERS_KEY, []);
  return Array.isArray(users) ? users : [];
}

/* Remove the error as soon as the user starts correcting a field */
document.querySelectorAll("form[novalidate]").forEach(function (form) {
  form.addEventListener("input", function (event) {
    if (event.target.classList.contains("invalid")) showError(event.target, "");
  });
});

/* ---------- Registration ---------- */
const registerForm = document.getElementById("register-form");
if (registerForm) {
  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const valid = validateForm(registerForm, {
      fullName: RULES.fullName,
      email: RULES.email,
      phone: RULES.phone,
      password: RULES.password,
      confirmPassword: function (value) {
        return value === registerForm.elements.password.value ? "" : "Passwords do not match.";
      }
    });
    if (!valid) return showMessage("Please fix the errors below.", "fail");

    const data = registerForm.elements;
    const email = data.email.value.trim().toLowerCase();
    const users = getUsers();
    if (users.some(function (u) { return u.email === email; })) {
      return showMessage("This email is already registered. Try logging in.", "fail");
    }

    users.push({
      name: data.fullName.value.trim(),
      email: email,
      phone: data.phone.value.trim(),
      password: await hashPassword(data.password.value)
    });
    if (!writeStorage(USERS_KEY, users)) {
      return showMessage("Your browser is blocking storage, so the account was not saved.", "fail");
    }
    registerForm.reset();
    showMessage("Account created successfully! Redirecting to login...", "success");
    setTimeout(function () { window.location.href = "login.html"; }, 1500);
  });
}

/* ---------- Login ---------- */
const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const valid = validateForm(loginForm, {
      email: RULES.email,
      password: function () { return ""; }  // only required
    });
    if (!valid) return showMessage("Please fix the errors below.", "fail");

    const email = loginForm.elements.email.value.trim().toLowerCase();
    const password = await hashPassword(loginForm.elements.password.value);
    const user = getUsers().find(function (u) {
      return u.email === email && u.password === password;
    });
    if (!user) return showMessage("Wrong email or password.", "fail");

    writeStorage("skymart_session", { name: user.name, email: user.email, phone: user.phone });
    showMessage("Welcome back, " + user.name + "! Redirecting...", "success");
    setTimeout(function () { window.location.href = "index.html"; }, 1200);
  });
}

/* ---------- Checkout ---------- */
const checkoutForm = document.getElementById("checkout-form");
if (checkoutForm) {
  let orderPlaced = false;

  function renderOrderSummary() {
    if (orderPlaced) return;
    const cart = getCart();
    document.getElementById("checkout-empty").classList.toggle("hidden", cart.length > 0);
    document.getElementById("checkout-content").classList.toggle("hidden", cart.length === 0);
    document.getElementById("order-items").innerHTML = cart.map(function (item) {
      const product = findProduct(item.id);
      return `<li class="row"><span>${product.name} × ${item.quantity}</span><span>${formatPrice(finalPrice(product) * item.quantity)}</span></li>`;
    }).join("");
    showSummary();
  }

  // Fill the form from the logged-in account
  const session = readStorage("skymart_session", null);
  if (session) {
    checkoutForm.elements.fullName.value = session.name || "";
    checkoutForm.elements.email.value = session.email || "";
    checkoutForm.elements.phone.value = session.phone || "";
  }

  checkoutForm.addEventListener("change", function () {
    const online = checkoutForm.elements.payment.value === "Simulated Online Payment";
    document.getElementById("online-note").classList.toggle("hidden", !online);
  });

  checkoutForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (getCart().length === 0) return renderOrderSummary();
    const valid = validateForm(checkoutForm, {
      fullName: RULES.fullName,
      email: RULES.email,
      phone: RULES.phone,
      address: RULES.address
    });
    if (!valid) return;

    const total = formatPrice(getCartTotals().total);
    const orderNumber = "SM-" + Date.now().toString().slice(-8);
    const name = checkoutForm.elements.fullName.value.trim();
    const payment = checkoutForm.elements.payment.value;

    orderPlaced = true;
    saveCart([]);

    const box = document.getElementById("order-confirmation");
    box.innerHTML = `<h2>✅ Order placed successfully!</h2><p></p><p></p><a class="btn" href="products.html">Continue Shopping</a>`;
    const lines = box.querySelectorAll("p");
    // textContent keeps what the user typed from being read as HTML
    lines[0].textContent = "Thank you, " + name + ". Your order number is " + orderNumber + ".";
    lines[1].textContent = "Total: " + total + " — Payment: " + payment;
    box.classList.remove("hidden");
    document.getElementById("checkout-content").classList.add("hidden");
    box.scrollIntoView();
  });

  renderOrderSummary();
  window.addEventListener("storage", renderOrderSummary);
  window.addEventListener("pageshow", renderOrderSummary);
}
