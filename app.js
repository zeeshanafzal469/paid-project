/* ==========================================================================
   APP — rendering + interaction wiring
   ========================================================================== */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function money(n) {
  return "Rs. " + Math.round(n).toLocaleString("en-PK");
}

function findAddOn(id) {
  return ADD_ONS.find((a) => a.id === id);
}

/* ---------------------------------------------------------------------- */
/* VIEW SWITCHING                                                          */
/* ---------------------------------------------------------------------- */
function showView(id) {
  $$(".view").forEach((v) => v.classList.remove("active"));
  $("#" + id).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------------------------------------------------------------------- */
/* TOAST                                                                   */
/* ---------------------------------------------------------------------- */
let toastTimer;
function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

/* ---------------------------------------------------------------------- */
/* STATIC CHROME: top bar, floating calls, category nav                   */
/* ---------------------------------------------------------------------- */
function renderChrome() {
  $("#hours-text").textContent = `${RESTAURANT_INFO.openTime} – ${RESTAURANT_INFO.closeTime}`;

  $("#floating-calls").innerHTML = RESTAURANT_INFO.phones
    .map(
      (p) => `<a class="call-btn" href="tel:${p.replace(/-/g, "")}"><span class="dot"></span>${p}</a>`
    )
    .join("");

  const navInner = $("#category-nav-inner");
  navInner.innerHTML =
    MENU.map((c) => `<button class="cat-tab" data-cat="${c.id}"><span class="ico">${c.icon}</span>${c.name}</button>`).join("") +
    `<button class="cat-tab" data-cat="deals"><span class="ico">🔥</span>Deals</button>`;

  $$(".cat-tab", navInner).forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.cat);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // Highlight active tab on scroll
  const sections = [...MENU.map((c) => c.id), "deals"];
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          $$(".cat-tab", navInner).forEach((b) => b.classList.remove("active"));
          const btn = navInner.querySelector(`[data-cat="${entry.target.id}"]`);
          if (btn) btn.classList.add("active");
        }
      });
    },
    { rootMargin: "-140px 0px -60% 0px", threshold: 0.01 }
  );
  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
}

/* ---------------------------------------------------------------------- */
/* MENU RENDERING                                                          */
/* ---------------------------------------------------------------------- */
function priceLabel(item) {
  if (item.variants) {
    const min = Math.min(...item.variants.map((v) => v.price));
    return `<span class="from">from</span>${money(min)}`;
  }
  return money(item.price);
}

function renderMenuSections() {
  const root = $("#menu-sections");
  root.innerHTML = MENU.map(
    (cat) => `
    <section class="menu-section" id="${cat.id}">
      <div class="section-head">
        <h2>${cat.icon} ${cat.name}</h2>
        <span class="count">${cat.items.length} items</span>
      </div>
      <div class="product-grid">
        ${cat.items
          .map(
            (item) => `
          <article class="product-card" data-cat="${cat.id}" data-item="${item.id}">
            <div class="product-top">
              <div>
                <div class="product-name">${item.name}</div>
                <p class="product-desc">${item.desc || ""}</p>
              </div>
              <div class="product-icon">${cat.icon}</div>
            </div>
            <div class="product-bottom">
              <span class="product-price">${priceLabel(item)}</span>
              <button class="add-btn" aria-label="Add ${item.name}">+</button>
            </div>
          </article>`
          )
          .join("")}
      </div>
    </section>`
  ).join("");

  $$(".product-card", root).forEach((card) => {
    card.addEventListener("click", () => {
      const cat = MENU.find((c) => c.id === card.dataset.cat);
      const item = cat.items.find((i) => i.id === card.dataset.item);
      openItemModal(item, cat.icon);
    });
  });
}

function renderDeals() {
  $("#deals-count").textContent = `${DEALS.length} combos`;
  $("#deals-grid").innerHTML = DEALS.map(
    (d) => `
    <article class="product-card deal-card" data-deal="${d.id}">
      <div class="deal-ribbon">DEAL</div>
      <div class="product-top">
        <div>
          <div class="product-name">${d.name.split(" + ")[0]}</div>
          <p class="deal-components">${d.name}</p>
        </div>
        <div class="product-icon">🔥</div>
      </div>
      <div class="product-bottom">
        <span class="product-price">${money(d.price)}</span>
        <button class="add-btn" aria-label="Add deal">+</button>
      </div>
    </article>`
  ).join("");

  $$("[data-deal]", $("#deals-grid")).forEach((card) => {
    card.addEventListener("click", () => {
      const deal = DEALS.find((d) => d.id === card.dataset.deal);
      Cart.addItem({
        productId: deal.id,
        name: deal.name,
        unitPrice: deal.price,
        quantity: 1,
        addOns: [],
      });
      showToast(`Added: ${deal.name.split(" + ")[0]} deal`);
    });
  });
}

/* ---------------------------------------------------------------------- */
/* ITEM CUSTOMIZE MODAL                                                    */
/* ---------------------------------------------------------------------- */
let modalState = null;

function openItemModal(item, icon) {
  modalState = {
    item,
    variant: item.variants ? item.variants[0] : null,
    addOns: [],
    qty: 1,
  };

  const overlay = $("#item-overlay");
  const modal = $("#item-modal");

  modal.innerHTML = `
    <div class="modal-header">
      <div>
        <h3>${icon ? icon + " " : ""}${item.name}</h3>
        <p>${item.desc || "Customize your order"}</p>
      </div>
      <button class="modal-close" id="modal-close-btn">✕</button>
    </div>
    <div class="modal-body">
      ${
        item.variants
          ? `<div class="modal-group">
              <div class="modal-group-label">Choose size</div>
              <div class="pill-row" id="variant-row">
                ${item.variants
                  .map(
                    (v, i) =>
                      `<button class="pill${i === 0 ? " selected" : ""}" data-label="${v.label}" data-price="${v.price}">${v.label} <span class="p">${money(v.price)}</span></button>`
                  )
                  .join("")}
              </div>
            </div>`
          : ""
      }
      ${
        item.addOns && item.addOns.length
          ? `<div class="modal-group">
              <div class="modal-group-label">Add-ons</div>
              ${item.addOns
                .map((aid) => {
                  const a = findAddOn(aid);
                  return `<div class="addon-row">
                    <label><input type="checkbox" data-addon="${a.id}" /> ${a.name}</label>
                    <span class="addon-price">+${money(a.price)}</span>
                  </div>`;
                })
                .join("")}
            </div>`
          : ""
      }
      <div class="modal-group">
        <div class="modal-group-label">Quantity</div>
        <div class="stepper">
          <button id="qty-minus">−</button>
          <span id="qty-val">1</span>
          <button id="qty-plus">+</button>
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-primary btn-block" id="add-to-cart-btn">Add to cart · <span class="total" id="modal-total">${money(item.variants ? item.variants[0].price : item.price)}</span></button>
    </div>
  `;

  overlay.classList.add("open");

  $("#modal-close-btn").addEventListener("click", closeItemModal);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeItemModal();
  });

  if (item.variants) {
    $$(".pill", modal).forEach((pill) => {
      pill.addEventListener("click", () => {
        $$(".pill", modal).forEach((p) => p.classList.remove("selected"));
        pill.classList.add("selected");
        modalState.variant = { label: pill.dataset.label, price: Number(pill.dataset.price) };
        updateModalTotal();
      });
    });
  }

  $$("[data-addon]", modal).forEach((cb) => {
    cb.addEventListener("change", () => {
      const addOn = findAddOn(cb.dataset.addon);
      if (cb.checked) {
        modalState.addOns.push(addOn);
      } else {
        modalState.addOns = modalState.addOns.filter((a) => a.id !== addOn.id);
      }
      updateModalTotal();
    });
  });

  $("#qty-minus").addEventListener("click", () => {
    modalState.qty = Math.max(1, modalState.qty - 1);
    $("#qty-val").textContent = modalState.qty;
    updateModalTotal();
  });
  $("#qty-plus").addEventListener("click", () => {
    modalState.qty += 1;
    $("#qty-val").textContent = modalState.qty;
    updateModalTotal();
  });

  $("#add-to-cart-btn").addEventListener("click", () => {
    const unitPrice = modalState.variant ? modalState.variant.price : item.price;
    Cart.addItem({
      productId: item.id,
      name: item.name,
      variantLabel: modalState.variant ? modalState.variant.label : null,
      unitPrice,
      quantity: modalState.qty,
      addOns: modalState.addOns,
    });
    showToast(`Added ${modalState.qty} × ${item.name} to cart`);
    closeItemModal();
    openCartDrawer();
  });
}

function updateModalTotal() {
  const unit = modalState.variant ? modalState.variant.price : modalState.item.price;
  const addOnSum = modalState.addOns.reduce((a, ao) => a + ao.price, 0);
  const total = (unit + addOnSum) * modalState.qty;
  $("#modal-total").textContent = money(total);
}

function closeItemModal() {
  $("#item-overlay").classList.remove("open");
  modalState = null;
}

/* ---------------------------------------------------------------------- */
/* CART DRAWER                                                             */
/* ---------------------------------------------------------------------- */
function openCartDrawer() {
  $("#cart-drawer").classList.add("open");
  $("#drawer-overlay").classList.add("open");
}
function closeCartDrawer() {
  $("#cart-drawer").classList.remove("open");
  $("#drawer-overlay").classList.remove("open");
}

function renderCartDrawer() {
  const items = Cart.getItems();
  $("#cart-badge").textContent = Cart.itemCount();

  const body = $("#cart-body");
  if (!items.length) {
    body.innerHTML = `<div class="empty-state"><div class="ico">🧺</div>Your cart is empty.<br/>Add something delicious.</div>`;
  } else {
    body.innerHTML = items
      .map((i) => {
        const addOnText = i.addOns.length ? i.addOns.map((a) => a.name).join(", ") : "";
        const meta = [i.variantLabel, addOnText].filter(Boolean).join(" · ");
        return `
        <div class="cart-line" data-id="${i.cartItemId}">
          <div class="cart-line-info">
            <div class="cart-line-name">${i.name}</div>
            <div class="cart-line-meta">${meta || "Regular"}</div>
            <div class="cart-line-bottom">
              <div class="stepper">
                <button class="qty-dec">−</button>
                <span>${i.quantity}</span>
                <button class="qty-inc">+</button>
              </div>
              <span class="cart-line-price">${money(Cart.lineTotal(i))}</span>
            </div>
          </div>
          <button class="remove-link">Remove</button>
        </div>`;
      })
      .join("");

    $$(".cart-line", body).forEach((line) => {
      const id = line.dataset.id;
      const item = items.find((i) => i.cartItemId === id);
      $(".qty-inc", line).addEventListener("click", () => Cart.updateQuantity(id, item.quantity + 1));
      $(".qty-dec", line).addEventListener("click", () => Cart.updateQuantity(id, item.quantity - 1));
      $(".remove-link", line).addEventListener("click", () => Cart.removeItem(id));
    });
  }

  const t = Cart.totals();
  const footer = $("#cart-footer");
  footer.innerHTML = `
    <div class="summary-row"><span>Subtotal</span><span class="val">${money(t.subtotal)}</span></div>
    <div class="summary-row"><span>GST / Tax (16%)</span><span class="val">${money(t.tax)}</span></div>
    <div class="summary-row"><span>Delivery charge</span><span class="val">${money(t.delivery)}</span></div>
    <div class="summary-row total"><span>Total</span><span class="val">${money(t.grandTotal)}</span></div>
    <button class="btn btn-primary btn-block" style="margin-top:14px" id="go-checkout-btn" ${items.length ? "" : "disabled"}>Checkout</button>
  `;
  const goBtn = $("#go-checkout-btn");
  if (goBtn) goBtn.addEventListener("click", goToCheckout);
}

/* ---------------------------------------------------------------------- */
/* CHECKOUT                                                                 */
/* ---------------------------------------------------------------------- */
let selectedPaymentMethod = "COD";

function goToCheckout() {
  if (!Cart.getItems().length) return;
  closeCartDrawer();
  renderCheckoutSummary();
  showView("view-checkout");
}

function renderCheckoutSummary() {
  const items = Cart.getItems();
  $("#checkout-summary-lines").innerHTML = items
    .map((i) => {
      const meta = [i.variantLabel, ...i.addOns.map((a) => a.name)].filter(Boolean).join(" · ");
      return `<div class="ticket-list"><div class="row"><span class="n">${i.quantity} × ${i.name}${meta ? " (" + meta + ")" : ""}</span><span class="v">${money(Cart.lineTotal(i))}</span></div></div>`;
    })
    .join("");

  const t = Cart.totals();
  $("#co-subtotal").textContent = money(t.subtotal);
  $("#co-tax").textContent = money(t.tax);
  $("#co-delivery").textContent = money(t.delivery);
  $("#co-total").textContent = money(t.grandTotal);
}

function validateCheckoutForm() {
  let valid = true;
  const name = $("#cust-name").value.trim();
  const phone = $("#cust-phone").value.trim();
  const address = $("#cust-address").value.trim();

  const setInvalid = (fieldId, bad) => {
    $("#" + fieldId).classList.toggle("invalid", bad);
    if (bad) valid = false;
  };

  setInvalid("field-name", name.length < 2);
  setInvalid("field-phone", !/^[\d+\-\s]{7,15}$/.test(phone));
  setInvalid("field-address", address.length < 8);

  return valid;
}

function wireCheckout() {
  $$(".pay-option").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".pay-option").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedPaymentMethod = btn.dataset.method;
    });
  });

  $("#back-to-menu-btn").addEventListener("click", () => showView("view-home"));

  $("#place-order-btn").addEventListener("click", () => {
    if (!validateCheckoutForm()) {
      showToast("Please fix the highlighted fields");
      return;
    }
    const customer = {
      name: $("#cust-name").value.trim(),
      phone: $("#cust-phone").value.trim(),
      address: $("#cust-address").value.trim(),
      notes: $("#cust-notes").value.trim(),
    };
    const order = Order.place({
      customer,
      items: Cart.getItems(),
      totals: Cart.totals(),
      paymentMethod: selectedPaymentMethod,
    });
    Cart.clear();
    renderTrackingView(order);
    startOrderSimulation();
    showView("view-tracking");
  });
}

/* ---------------------------------------------------------------------- */
/* ORDER TRACKING                                                          */
/* ---------------------------------------------------------------------- */
const STAGE_SEQUENCE = ["PLACED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];
const STAGE_DELAYS_MS = { PLACED: 6000, PREPARING: 18000, OUT_FOR_DELIVERY: 22000 };
let simTimer = null;

function renderTrackingView(order) {
  $("#track-order-id").textContent = `Order #${order.id} · ${new Date(order.placedAt).toLocaleTimeString()}`;
  $("#track-items").innerHTML = order.items
    .map((i) => {
      const meta = [i.variantLabel, ...i.addOns.map((a) => a.name)].filter(Boolean).join(" · ");
      return `<div class="row"><span class="n">${i.quantity} × ${i.name}${meta ? " (" + meta + ")" : ""}</span><span class="v">${money(Cart.lineTotal(i))}</span></div>`;
    })
    .join("");

  $("#tk-subtotal").textContent = money(order.totals.subtotal);
  $("#tk-tax").textContent = money(order.totals.tax);
  $("#tk-delivery").textContent = money(order.totals.delivery);
  $("#tk-total").textContent = money(order.totals.grandTotal);

  $("#track-address").textContent = `Delivering to: ${order.customer.address}`;
  $("#track-call-btn").href = "tel:" + RESTAURANT_INFO.phones[0].replace(/-/g, "");

  updateStepperUI(order.status);
}

function updateStepperUI(status) {
  const idx = STAGE_SEQUENCE.indexOf(status);
  $$(".step").forEach((stepEl) => {
    const stageIdx = STAGE_SEQUENCE.indexOf(stepEl.dataset.stage);
    stepEl.classList.remove("done", "current");
    if (stageIdx < idx) stepEl.classList.add("done");
    else if (stageIdx === idx) stepEl.classList.add("current");
  });
  const pct = (idx / (STAGE_SEQUENCE.length - 1)) * 100;
  $("#rail-fill").style.width = pct + "%";
}

function startOrderSimulation() {
  clearTimeout(simTimer);
  const advance = () => {
    const order = Order.getActive();
    if (!order) return;
    const idx = STAGE_SEQUENCE.indexOf(order.status);
    if (idx >= STAGE_SEQUENCE.length - 1) return; // DELIVERED
    const next = STAGE_SEQUENCE[idx + 1];
    const updated = Order.updateStatus(next);
    updateStepperUI(updated.status);
    showToast(stageMessage(next));
    if (STAGE_DELAYS_MS[next]) {
      simTimer = setTimeout(advance, STAGE_DELAYS_MS[next]);
    }
  };
  simTimer = setTimeout(advance, STAGE_DELAYS_MS.PLACED);
}

function stageMessage(stage) {
  return {
    PREPARING: "👨‍🍳 Your food is being prepared",
    OUT_FOR_DELIVERY: "🛵 Your order is out for delivery",
    DELIVERED: "✅ Order delivered — enjoy your meal!",
  }[stage] || "";
}

$("#new-order-btn").addEventListener("click", () => {
  Order.clearActive();
  clearTimeout(simTimer);
  showView("view-home");
});

/* ---------------------------------------------------------------------- */
/* INIT                                                                     */
/* ---------------------------------------------------------------------- */
function init() {
  renderChrome();
  renderMenuSections();
  renderDeals();
  wireCheckout();

  Cart.subscribe(renderCartDrawer);
  renderCartDrawer();

  $("#cart-open-btn").addEventListener("click", openCartDrawer);
  $("#cart-close-btn").addEventListener("click", closeCartDrawer);
  $("#drawer-overlay").addEventListener("click", closeCartDrawer);
  $("#hero-order-btn").addEventListener("click", () => {
    document.getElementById(MENU[0].id).scrollIntoView({ behavior: "smooth" });
  });

  // Resume an in-progress order (survives refresh)
  const activeOrder = Order.getActive();
  if (activeOrder && activeOrder.status !== "DELIVERED") {
    renderTrackingView(activeOrder);
    startOrderSimulation();
    showView("view-tracking");
  } else if (activeOrder && activeOrder.status === "DELIVERED") {
    renderTrackingView(activeOrder);
    showView("view-tracking");
  }
}

document.addEventListener("DOMContentLoaded", init);
