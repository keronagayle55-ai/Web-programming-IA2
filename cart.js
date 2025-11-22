/* Name: Kerona Gayle
ID: 2305771
Individual Assignment 2*/
/* 
   Purpose:
   - Manages the shopping cart system.
   - Handles Add-to-Cart buttons, cart rendering, totals, discounts,
     tax calculations, quantity updates, and deletion.
   - Saves and loads cart data using localStorage.
*/

/* ---------- Global Cart Configuration ---------- */
const TAX_RATE = 0.15;               
const DISCOUNT_THRESHOLD = 100;      
const DISCOUNT_RATE = 0.10;          
const CART_KEY = "fitfemme_cart";    
const ORDER_KEY = "fitfemme_order";  

/* ---------- Utility Functions ---------- */
function readCart() {
  const raw = localStorage.getItem(CART_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function format(n) { 
  return Number(n).toFixed(2);
}

/* ---------- Core Cart Logic ---------- */
function addToCart(item) {
  const cart = readCart();
  const existing = cart.find(i => i.id === item.id);

  if (existing) {
    existing.qty += item.qty;
  } else {
    cart.push(item);
  }

  saveCart(cart);
  alert(`${item.name} added to cart`);

  if (document.getElementById('cart-body')) renderCart();
}

function calculateCartTotals(cart) {
  let subtotal = 0, discount = 0, tax = 0, grandTotal = 0;

  const rows = cart.map(item => {
    const itemSubtotal = item.price * item.qty;
    const itemDiscount = itemSubtotal > DISCOUNT_THRESHOLD ? itemSubtotal * DISCOUNT_RATE : 0;
    const itemTax = (itemSubtotal - itemDiscount) * TAX_RATE;
    const itemTotal = itemSubtotal - itemDiscount + itemTax;

    subtotal += itemSubtotal;
    discount += itemDiscount;
    tax += itemTax;
    grandTotal += itemTotal;

    return { ...item, itemSubtotal, itemDiscount, itemTax, itemTotal };
  });

  return { rows, subtotal, discount, tax, grandTotal };
}

function renderCart() {
  const tbody = document.getElementById('cart-body');
  if (!tbody) return;

  const cart = readCart();
  tbody.innerHTML = '';
  const calc = calculateCartTotals(cart);

  calc.rows.forEach(row => {
    const tr = document.createElement('tr');
    tr.dataset.id = row.id;

    tr.innerHTML = `
      <td>${escapeHTML(row.name)}</td>
      <td class="price">${format(row.price)}</td>
      <td>
        <input type="number" class="qty" min="1" value="${row.qty}">
      </td>
      <td class="subtotal">${format(row.itemSubtotal)}</td>
      <td class="discount">${format(row.itemDiscount)}</td>
      <td class="tax">${format(row.itemTax)}</td>
      <td class="total">${format(row.itemTotal)}</td>
      <td><button class="remove">Remove</button></td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('summary-subtotal').textContent = format(calc.subtotal);
  document.getElementById('summary-discount').textContent = format(calc.discount);
  document.getElementById('summary-tax').textContent = format(calc.tax);
  document.getElementById('summary-grandtotal').textContent = format(calc.grandTotal);

  tbody.querySelectorAll('.qty').forEach(input => {
    input.addEventListener('change', (e) => {
      const tr = e.target.closest('tr');
      const id = tr.dataset.id;
      const cart = readCart();
      const item = cart.find(i => i.id === id);
      item.qty = Math.max(1, parseInt(e.target.value) || 1);
      saveCart(cart);
      renderCart();
    });
  });

  tbody.querySelectorAll('.remove').forEach(btn => {
    btn.addEventListener('click', e => {
      const tr = e.target.closest('tr');
      const id = tr.dataset.id;
      let cart = readCart();
      cart = cart.filter(i => i.id !== id);
      saveCart(cart);
      renderCart();
    });
  });
}

/* ---------- Add-to-Cart buttons ---------- */
function wireAddButtons() {
  document.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = String(btn.dataset.id); // Ensure id is string
      const name = btn.dataset.name ||
        btn.closest('.product-card').querySelector('h3').textContent;

      // Strip non-numeric characters from price
      const priceText = btn.dataset.price ||
                        btn.closest('.product-card').querySelector('.price').textContent;
      const price = parseFloat(priceText.replace(/[^0-9.]/g, ''));

      addToCart({ id, name, price, qty: 1 });
    });
  });
}

/* ---------- Checkout button ---------- */
function wireProceedButton() {
  const p = document.getElementById('proceed-checkout');
  if (!p) return;

  p.addEventListener('click', () => {
    const cart = readCart();
    if (!cart.length) return alert("Your cart is empty.");
    location.href = "checkout.html";
  });
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

document.addEventListener('DOMContentLoaded', () => {
  wireAddButtons();
  wireProceedButton();
  renderCart();
});

window._fitfemme = { readCart, saveCart, addToCart, calculateCartTotals };
