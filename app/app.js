// Campus Tickets. Test this app from the outside, through the browser, like a user would.
(function () {
  const on = (n) => (window.__BUGS__ || []).includes(n);

  const events = [
    { id: "indie", name: "Indie Night at The Commons", date: "Fri, Apr 10 · 8:00 PM", price: 18, seats: 40 },
    { id: "jazz", name: "Campus Jazz Ensemble", date: "Sat, Apr 11 · 7:30 PM", price: 12, seats: 5 },
    { id: "fling", name: "Spring Fling Headliner", date: "Sat, Apr 18 · 9:00 PM", price: 35, seats: 0 },
  ];
  const FEE = 2.5;
  const MAX = on(1) ? 7 : 6;

  let current = null;
  let discountRate = 0;
  let codeApplied = false;

  const $ = (id) => document.getElementById(id);
  const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2);
  const show = (view) => {
    for (const v of ["events-view", "checkout-view", "confirmation-view"]) $(v).hidden = v !== view;
  };

  function renderEvents() {
    $("event-list").innerHTML = "";
    for (const e of events) {
      const li = document.createElement("li");
      li.className = "event";
      const soldOut = e.seats <= 0;
      li.innerHTML = `<div><h3>${e.name}</h3><p>${e.date} · ${money(e.price)}</p>
        <p data-testid="seats-${e.id}">${soldOut ? '<span class="soldout">Sold out</span>' : `${e.seats} seats left`}</p></div>`;
      const btn = document.createElement("button");
      btn.textContent = "Buy";
      btn.className = "primary";
      btn.setAttribute("aria-label", `Buy: ${e.name}`);
      btn.disabled = soldOut && !on(4);
      btn.addEventListener("click", () => startCheckout(e));
      li.appendChild(btn);
      $("event-list").appendChild(li);
    }
  }

  function startCheckout(e) {
    current = e;
    discountRate = 0;
    codeApplied = false;
    $("checkout-title").textContent = e.name;
    $("quantity").value = "1";
    $("code").value = "";
    $("email").value = "";
    $("code-message").textContent = "";
    $("email-error").textContent = "";
    show("checkout-view");
    update();
  }

  function quantity() {
    const q = Number($("quantity").value);
    return Number.isInteger(q) ? q : NaN;
  }

  function update() {
    const q = quantity();
    let error = "";
    if (!(q >= 1 && q <= MAX)) error = "Choose between 1 and 6 tickets";
    else if (q > current.seats && !(on(4) && current.seats <= 0)) error = `Only ${current.seats} seats left`;
    $("quantity-error").textContent = error;
    $("checkout").disabled = Boolean(error);

    const n = error ? 0 : q;
    const subtotal = current.price * n;
    const discount = subtotal * discountRate;
    const fees = on(3) ? (n > 0 ? FEE : 0) : FEE * n;
    $("subtotal").textContent = money(subtotal);
    $("discount").textContent = discount ? "−" + money(discount) : money(0);
    $("fees").textContent = money(fees);
    $("total").textContent = money(subtotal - discount + fees);
    return { q: n, total: subtotal - discount + fees };
  }

  $("quantity").addEventListener("input", update);

  $("apply-code").addEventListener("click", () => {
    const code = $("code").value.trim().toUpperCase();
    if (code !== "STUDENT10") {
      $("code-message").textContent = "Code not recognized";
    } else if (codeApplied && !on(2)) {
      $("code-message").textContent = "Code already applied";
    } else {
      discountRate = codeApplied ? 0.2 : 0.1;
      codeApplied = true;
      $("code-message").textContent = "STUDENT10 applied: 10% off tickets";
    }
    update();
  });

  $("checkout-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const { q, total } = update();
    if (!q) return;
    const email = $("email").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      $("email-error").textContent = "Enter a valid email";
      return;
    }
    $("email-error").textContent = "";
    if (!on(5)) current.seats -= q;
    $("order-number").textContent = "TIX-" + String(Math.floor(1000 + Math.random() * 9000));
    $("confirmed-event").textContent = current.name;
    $("confirmed-quantity").textContent = String(q);
    $("confirmed-total").textContent = money(total);
    show("confirmation-view");
  });

  $("back-from-checkout").addEventListener("click", () => { renderEvents(); show("events-view"); });
  $("back-to-events").addEventListener("click", () => { renderEvents(); show("events-view"); });

  renderEvents();
})();
