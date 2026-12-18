/* Product data: the "database" of the store. */

function makeProduct(id, name, category, price, discount, rating, image, description, extra) {
  return {
    id: id,
    name: name,
    category: category,
    price: price,        // original price in EGP
    discount: discount,  // percentage, 0 means no discount
    rating: rating,      // out of 5
    image: "images/products/" + image + ".jpg",
    images: [
      "images/products/" + image + ".jpg",
      "images/products/" + image + "-2.jpg",
      "images/products/" + image + "-3.jpg"
    ],
    description: description,
    featured: extra === "featured",
    bestSeller: extra === "best"
  };
}



const PRODUCTS = [
  makeProduct(1, "Apple iPhone 18 Pro 256GB", "Phones & Tablets", 119999, 2, 4.9, "smartphone", "Apple's latest flagship smartphone featuring the A20 Pro chip, advanced triple-camera system, ProMotion display, premium titanium design and next-generation iOS experience.", "featured"),
  makeProduct(2, "Samsung Galaxy Tab S11 256GB", "Phones & Tablets", 57499, 10, 4.7, "tablet", "Premium 11-inch Dynamic AMOLED 2X tablet featuring 12GB RAM, 256GB storage, S Pen support, powerful performance and an immersive display for productivity and entertainment.", ""),
  makeProduct(3, "Anker Power Bank 20000mAh", "Phones & Tablets", 2000, 30, 4.7, "powerbank", "High-capacity portable charger featuring 20000mAh battery capacity, fast charging technology, multiple charging ports and intelligent power management for smartphones and tablets.", "best"),
  makeProduct(4, "Sony WH-1000XM6 Wireless Headphones", "Electronics", 15899, 32, 4.9, "headphones", "Premium wireless noise-cancelling headphones featuring Sony's advanced QN3 processor, adaptive noise cancellation, high-resolution audio, crystal-clear calls and up to 30 hours of battery life.", "best"),
  makeProduct(5, "Apple MacBook Air M5 13-inch", "Electronics", 73999, 27, 4.9, "laptop", "Apple MacBook Air powered by the M5 chip, featuring a 13-inch Liquid Retina display, 16GB unified memory, 512GB SSD, exceptional battery efficiency and macOS.", "featured"),
  makeProduct(6, "Apple Watch Series 12 GPS", "Electronics", 28999, 27, 4.8, "smartwatch", "Apple's latest smartwatch featuring advanced health monitoring, heart-rate tracking, activity rings, sleep insights, GPS connectivity and seamless integration with iPhone.", "best"),
  makeProduct(7, "Adidas Essentials Cotton T-Shirt", "Fashion", 1299, 0, 4.4, "tshirt", "Classic Adidas casual T-shirt made from soft cotton fabric, featuring a comfortable regular fit, iconic Adidas branding and a versatile everyday design.", ""),
  makeProduct(8, "Adidas Ultraboost 5X Running Shoes", "Fashion", 11999, 0, 4.8, "sneakers", "Premium running shoes featuring responsive Light BOOST cushioning, a breathable Primeknit upper, excellent energy return and a comfortable design for everyday running.", "featured"),
  makeProduct(9, "Samsonite Guardit 2.0 Laptop Backpack", "Fashion", 4370, 45, 4.6, "backpack", "Professional 15.6-inch laptop backpack featuring a padded laptop compartment, organized storage pockets, durable fabric and ergonomic shoulder straps.", "best"),
  makeProduct(10, "Philips 3000 Series Blender HR2041", "Home & Kitchen", 2348, 5, 4.5, "blender", "Philips countertop blender featuring a 450W motor, 1-liter jar, ProBlend technology and efficient blending performance for smoothies, sauces and everyday recipes.", ""),
  makeProduct(11, "De'Longhi Dedica Espresso Machine EC685", "Home & Kitchen", 11999, 12, 4.8, "coffeemaker", "Compact espresso and cappuccino machine featuring a 15-bar pressure pump, 1350W power, stainless-steel body and manual milk frother for professional-style coffee at home.", "featured"),
  makeProduct(12, "Tefal Unlimited Non-Stick Cookware", "Home & Kitchen", 3500, 30, 4.5, "cookware", "Premium Tefal non-stick cookware featuring durable scratch-resistant coating, Thermo-Signal heat indicator, even heat distribution and easy-clean cooking surfaces.", ""),
  makeProduct(13, "Dior Sauvage Eau de Toilette 100ml", "Beauty", 8180, 0, 4.8, "perfume", "Original Dior men's fragrance featuring fresh bergamot, spicy Sichuan pepper and warm woody notes, delivering a distinctive and long-lasting masculine scent.", ""),
  makeProduct(14, "The Ordinary Suggested Hydration Routine Set", "Beauty", 1999, 23, 4.6, "skincare", "Skincare routine set designed to support daily hydration and skin care, featuring selected The Ordinary formulations for maintaining soft, smooth and hydrated skin.", ""),
  makeProduct(15, "Dyson Supersonic Nural Hair Dryer HD16", "Beauty", 22499, 0, 4.8, "hairdryer", "Advanced Dyson hair dryer featuring intelligent heat control, scalp-protect mode, Nural sensor technology, multiple styling attachments and powerful airflow for fast drying.", ""),
  makeProduct(16, "Adidas FIFA World Cup 26 League Ball", "Sports", 3599, 26, 4.8, "football", "Officially licensed FIFA World Cup 2026 League football featuring a modern Trionda-inspired design, durable construction and reliable performance for training and recreational matches.", ""),
  makeProduct(17, "Domyos 5kg Hex Dumbbell", "Sports", 1599, 0, 4.7, "dumbbell", "Professional-style 5kg hexagonal dumbbell featuring a durable construction, non-slip grip and anti-roll design, suitable for strength training and home workouts.", ""),
  makeProduct(18, "Kimjaly 5mm Yoga Mat", "Sports", 1999, 0, 4.6, "yogamat", "Comfortable 5mm exercise mat featuring a non-slip surface, supportive cushioning and lightweight construction, ideal for yoga, stretching and home fitness.", "")
];



const CATEGORIES = [
  { name: "Phones & Tablets", image: "images/products/smartphone.jpg" },
  { name: "Electronics", image: "images/products/laptop.jpg" },
  { name: "Fashion", image: "images/products/tshirt.jpg" },
  { name: "Home & Kitchen", image: "images/products/blender.jpg" },
  { name: "Beauty", image: "images/products/perfume.jpg" },
  { name: "Sports", image: "images/products/football.jpg" }
];

function findProduct(id) {
  return PRODUCTS.find(function (product) {
    return product.id === Number(id);
  });
}

/* Price after discount */
function finalPrice(product) {
  return Math.round(product.price * (1 - product.discount / 100));
}

function formatPrice(value) {
  return "EGP " + value.toLocaleString("en-US");
}

/* Real photos: put laptop.jpg (and optionally laptop-2.jpg, laptop-3.jpg) in images/products.
 
/* Automatic image format detection */
document.addEventListener("error", function (event) {
  const img = event.target;

  if (img.tagName !== "IMG") return;

  const src = img.getAttribute("src");
  if (!src) return;

  const match = src.match(/^(.*)\.(jpg|jpeg|png|webp|svg)$/i);
  if (!match) return;

  const basePath = match[1];
  const currentExt = match[2].toLowerCase();

  const extensions = ["jpg", "jpeg", "png", "webp", "svg"];

  const tried = img.dataset.triedExtensions
    ? img.dataset.triedExtensions.split(",")
    : [];

  if (!tried.includes(currentExt)) {
    tried.push(currentExt);
  }

  img.dataset.triedExtensions = tried.join(",");

  const nextExt = extensions.find(ext => !tried.includes(ext));

  if (nextExt) {
    img.src = basePath + "." + nextExt;
    return;
  }

  // Hide thumbnail if no image format exists
  const thumbnail = img.closest(".thumbnails button");

  if (thumbnail) {
    thumbnail.classList.add("hidden");
  } else {
    img.style.visibility = "hidden";
  }

}, true);
