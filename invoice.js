/*Name: Kerona Gayle
ID 2305771*/

/* 
   Purpose:
   - Loads final order details saved by checkout.js.
   - Displays customer info, item list, totals, and invoice date.
    */

   const ORDER_KEY = "fitfemme_order";

   /* Format numbers for display */
   function format(n) { return Number(n || 0).toFixed(2); }
   
   
   document.addEventListener("DOMContentLoaded", () => {
     /* Always display the current date on invoice */
     document.getElementById("date").textContent = new Date().toLocaleDateString();
   
     const raw = localStorage.getItem(ORDER_KEY);
     const order = raw ? JSON.parse(raw) : null;
   
     /* If no order exists (user visited invoice manually) */
     if (!order) {
       document.getElementById("invoice-body").innerHTML =
         "<tr><td colspan='4'>No order found. Please complete checkout first.</td></tr>";
       return;
     }
   
     /* Fill customer information */
     const ship = order.shipping || {};
     document.getElementById("cust-name").textContent = ship.name || "";
     document.getElementById("cust-address").textContent = ship.address || "";
   
     /* Render ordered items */
     const tbody = document.getElementById("invoice-body");
     tbody.innerHTML = "";
     order.cart.forEach(it => {
       const tr = document.createElement("tr");
       tr.innerHTML = `
         <td>${it.name}</td>
         <td>${format(it.price)}</td>
         <td>${it.qty}</td>
         <td>${format(it.s)}</td>
       `;
       tbody.appendChild(tr);
     });
   
     /* Fill totals section */
     document.getElementById("subtotal").textContent = format(order.totals.subtotal);
     document.getElementById("discount").textContent = format(order.totals.discount);
     document.getElementById("tax").textContent = format(order.totals.tax);
     document.getElementById("grandTotal").textContent = format(order.totals.grandTotal);
   
     /* Invoice number */
     document.getElementById("invoice-no").textContent =
       order.id || `INV-${Date.now()}`;
   });
   