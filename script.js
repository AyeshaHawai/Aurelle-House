document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const opened = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(opened));
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }));
  }

  // Gentle reveal as sections enter the viewport.
  const revealTargets = document.querySelectorAll(".section-pad, .feature-section, .quote-band, .page-hero, .menu-item, .values-section, .reservation-card, .review-grid");
  revealTargets.forEach(el => el.classList.add("reveal"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealTargets.forEach(el => observer.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add("visible"));
  }

  // Menu filters.
  const filterButtons = document.querySelectorAll(".filter-btn");
  const menuItems = document.querySelectorAll(".menu-item");
  filterButtons.forEach(button => button.addEventListener("click", () => {
    filterButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    menuItems.forEach(item => {
      item.hidden = filter !== "all" && item.dataset.category !== filter;
    });
  }));

  // Demo order bag. Shared between pages in this browser.
  const CART_KEY = "aurelle-house-demo-cart";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch { cart = []; }
  const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} };
  const money = value => Number(value).toLocaleString("en-IN");
  const countEls = document.querySelectorAll(".cart-count, .cart-count-inline");
  const totalEls = document.querySelectorAll(".cart-total-value");
  const itemsBox = document.querySelector(".cart-items");
  const panel = document.querySelector(".cart-panel");
  const overlay = document.querySelector(".cart-overlay");
  const toast = document.querySelector(".toast");
  let toastTimer;
  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
  }
  function updateCart() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    countEls.forEach(el => el.textContent = count);
    totalEls.forEach(el => el.textContent = money(total));
    if (!itemsBox) return;
    if (!cart.length) {
      itemsBox.innerHTML = '<p class="empty-cart">Your bag is waiting for something lovely.</p>';
      return;
    }
    itemsBox.innerHTML = cart.map(item => `
      <div class="cart-line">
        <div><h4>${item.name}</h4><small>₹ ${money(item.price)} each</small></div>
        <div class="quantity"><button data-action="minus" data-id="${item.id}" aria-label="Decrease ${item.name}">−</button><b>${item.qty}</b><button data-action="plus" data-id="${item.id}" aria-label="Increase ${item.name}">+</button></div>
      </div>`).join("");
  }
  function openCart() {
    if (!panel || !overlay) return;
    panel.classList.add("open"); overlay.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
  }
  function closeCart() {
    if (!panel || !overlay) return;
    panel.classList.remove("open"); overlay.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
  }
  document.querySelectorAll(".cart-trigger").forEach(btn => btn.addEventListener("click", openCart));
  document.querySelector(".cart-close")?.addEventListener("click", closeCart);
  overlay?.addEventListener("click", closeCart);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });

  document.querySelectorAll(".add-btn").forEach(button => button.addEventListener("click", () => {
    const card = button.closest(".menu-item");
    const id = card.dataset.id;
    const existing = cart.find(item => item.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id, name: card.dataset.name, price: Number(card.dataset.price), qty: 1 });
    saveCart(); updateCart(); notify(`${card.dataset.name} added to your bag`);
  }));
  itemsBox?.addEventListener("click", e => {
    const button = e.target.closest("button[data-action]");
    if (!button) return;
    const item = cart.find(row => row.id === button.dataset.id);
    if (!item) return;
    if (button.dataset.action === "plus") item.qty++;
    else item.qty--;
    cart = cart.filter(row => row.qty > 0);
    saveCart(); updateCart();
  });
  document.querySelector(".checkout-btn")?.addEventListener("click", () => {
    if (!cart.length) { notify("Your bag is empty."); return; }
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    notify(`Demo order ready · total ₹ ${money(total)} · no payment taken`);
    closeCart();
  });
  updateCart();

  // Reservation demo form.
  const reservationForm = document.querySelector("#reservation-form");
  if (reservationForm) {
    const dateInput = reservationForm.querySelector('input[name="date"]');
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split("T")[0];
    dateInput.min = localDate;
    reservationForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!reservationForm.reportValidity()) return;
      reservationForm.hidden = true;
      const success = document.querySelector(".form-success");
      success.hidden = false;
      success.scrollIntoView({ behavior: "smooth", block: "center" });
      const guest = reservationForm.elements.guest.value.trim();
      success.querySelector("h3").textContent = `Thank you, ${guest}.`;
    });
    document.querySelector(".reset-reservation")?.addEventListener("click", () => {
      reservationForm.reset(); reservationForm.hidden = false;
      document.querySelector(".form-success").hidden = true;
      dateInput.min = localDate;
    });
  }

  document.querySelectorAll(".back-top").forEach(link => link.addEventListener("click", e => {
    e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" });
  }));
});
// Countdown to the next Friday 8 PM
const countdownBox = document.getElementById("countdown");
if (countdownBox) {
    const tick = () => {
        const now = new Date(), next = new Date();
        next.setDate(now.getDate() + ((5 - now.getDay() + 7) % 7));
        next.setHours(20, 0, 0, 0);
        if (next <= now) next.setDate(next.getDate() + 7);
        const s = Math.floor((next - now) / 1000);
        countdownBox.innerHTML = [["DAYS", s / 86400], ["HOURS", s / 3600 % 24], ["MINS", s / 60 % 60], ["SECS", s % 60]]
            .map(([label, n]) => `<div><b>${String(Math.floor(n)).padStart(2, "0")}</b>${label}</div>`).join("");
    };
    tick();
    setInterval(tick, 1000);
}
