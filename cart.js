/* ==========================================================================
   CART — persisted to localStorage, framework-free pub/sub store
   ========================================================================== */

const CART_KEY = "mv469-cart";
const ORDER_KEY = "mv469-active-order";

const Cart = (() => {
  let items = loadCart();
  let listeners = [];

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function save() {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    listeners.forEach((fn) => fn(items));
  }

  function addItem({ productId, name, variantLabel, unitPrice, quantity, addOns }) {
    items.push({
      cartItemId: crypto.randomUUID(),
      productId,
      name,
      variantLabel: variantLabel || null,
      unitPrice,
      quantity: quantity || 1,
      addOns: addOns || [], // [{id, name, price}]
    });
    save();
  }

  function removeItem(cartItemId) {
    items = items.filter((i) => i.cartItemId !== cartItemId);
    save();
  }

  function updateQuantity(cartItemId, quantity) {
    items = items.map((i) =>
      i.cartItemId === cartItemId ? { ...i, quantity: Math.max(1, quantity) } : i
    );
    save();
  }

  function clear() {
    items = [];
    save();
  }

  function lineTotal(item) {
    const addOnSum = item.addOns.reduce((a, ao) => a + ao.price, 0);
    return (item.unitPrice + addOnSum) * item.quantity;
  }

  function subtotal() {
    return items.reduce((sum, i) => sum + lineTotal(i), 0);
  }

  function totals() {
    const sub = subtotal();
    const tax = sub > 0 ? +(sub * RESTAURANT_INFO.taxRate).toFixed(0) : 0;
    const delivery = sub > 0 ? RESTAURANT_INFO.deliveryCharge : 0;
    const grandTotal = sub + tax + delivery;
    return { subtotal: sub, tax, delivery, grandTotal };
  }

  function itemCount() {
    return items.reduce((n, i) => n + i.quantity, 0);
  }

  function subscribe(fn) {
    listeners.push(fn);
    return () => (listeners = listeners.filter((f) => f !== fn));
  }

  function getItems() {
    return items;
  }

  return {
    addItem,
    removeItem,
    updateQuantity,
    clear,
    lineTotal,
    subtotal,
    totals,
    itemCount,
    subscribe,
    getItems,
  };
})();

/* ==========================================================================
   ORDER — persisted separately so tracking survives refresh
   ========================================================================== */

const Order = (() => {
  function place({ customer, items, totals, paymentMethod }) {
    const order = {
      id: "MV" + Math.floor(100000 + Math.random() * 900000),
      customer,
      items,
      totals,
      paymentMethod,
      status: "PLACED",
      placedAt: Date.now(),
    };
    localStorage.setItem(ORDER_KEY, JSON.stringify(order));
    return order;
  }

  function getActive() {
    try {
      const raw = localStorage.getItem(ORDER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function updateStatus(status) {
    const order = getActive();
    if (!order) return null;
    order.status = status;
    localStorage.setItem(ORDER_KEY, JSON.stringify(order));
    return order;
  }

  function clearActive() {
    localStorage.removeItem(ORDER_KEY);
  }

  return { place, getActive, updateStatus, clearActive };
})();
