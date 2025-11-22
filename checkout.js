/*Name: Kerona Gayle
ID 2305771*/

/* 
   Purpose:
   - Reads the cart saved in localStorage.
   - Calculates final order totals (subtotal, discount, tax, total).
   - Fills in the checkout summary section.
   - Saves order data to localStorage when user submits shipping form.
    */

   const CART_KEY = "fitfemme_cart";
   const ORDER_KEY = "fitfemme_order";
   
   /* Load stored cart from localStorage */
   function readCart() {
     return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
   }
   
   /* Save final order so invoice page can load it */
   function saveOrder(order) {
     localStorage.setItem(ORDER_KEY, JSON.stringify(order));
   }
   
   /* Format numbers for display */
   function format(n) { return Number(n || 0).toFixed(2); }
   
   
   /* 
      Cart Totals Calculation (same logic as cart.js)
     */
   
   function calculateFromCart(cart) {
     const TAX_RATE = 0.15;
     const DISCOUNT_THRESHOLD = 100;
     const DISCOUNT_RATE = 0.10;
     let subtotal = 0, discount = 0, tax = 0, grandTotal = 0;
   
     const items = cart.map(it => {
       const s = it.price * it.qty;
       const d = s > DISCOUNT_THRESHOLD ? s * DISCOUNT_RATE : 0;
       const t = (s - d) * TAX_RATE;
       const total = s - d + t;
   
       subtotal += s;
       discount += d;
       tax += t;
       grandTotal += total;
   
       return { ...it, s, d, t, total };
     });
   
     return { items, subtotal, discount, tax, grandTotal };
   }
   
   
   /* 
      Fill out the order summary on the checkout page
     */
   
   function fillSummary() {
     const cart = readCart();
     const calc = calculateFromCart(cart);
   
     document.getElementById("co-sub").textContent = format(calc.subtotal);
     document.getElementById("co-tax").textContent = format(calc.tax);
     document.getElementById("co-total").textContent = format(calc.grandTotal);
   }
   
   
   /* 
      Shipping Form Submission
      Saves order, clears cart, and redirects to invoice.
     */
   
   document.addEventListener("DOMContentLoaded", () => {
     fillSummary();
   
     const form = document.getElementById("shipping-form");
     if (!form) return;
   
     form.addEventListener("submit", e => {
       e.preventDefault();
   
       const cart = readCart();
       if (!cart.length) return alert("Cart is empty.");
   
       const calc = calculateFromCart(cart);
   
       // Build final order object
       const order = {
         id: `ORD-${Date.now()}`,
         date: new Date().toISOString(),
         cart: calc.items,
         totals: {
           subtotal: calc.subtotal,
           discount: calc.discount,
           tax: calc.tax,
           grandTotal: calc.grandTotal
         },
         shipping: {
           name: form["name"].value,
           address: form["address"].value,
           amountPaid: parseFloat(form["amount"].value) || 0
         }
       };
   
       saveOrder(order);
       localStorage.removeItem(CART_KEY); // clear cart after successful order
   
       alert("Order placed! Redirecting to invoice...");
       location.href = "invoice.html";
     });
   });
   