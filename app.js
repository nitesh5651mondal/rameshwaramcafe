(function () {
  const CART_KEY = "rameshwaram_cafe_cart_v1";

  const ARROW_RIGHT = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;
  const ARROW_UP_RIGHT = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`;
  const CLOCK_ICON = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
  const BAG_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`;
  const MENU_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`;
  const CLOSE_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
  const MAIL_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;

  const GOPURAM_SVG = `
    <svg class="brand-gopuram" viewBox="0 0 64 72" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <!-- Kalasam / Top finials -->
      <path d="M18 4h28M22 4V2M28 4V2M36 4V2M42 4V2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <!-- Top barrel roof (Shikhara) -->
      <path d="M16 14h32l-4-8H20l-4 8Z" fill="currentColor"/>
      <rect x="24" y="8" width="16" height="4" rx="1" fill="#4A1D09"/>
      <!-- Tier 1 -->
      <path d="M13 26h38l-3-10H16l-3 10Z" fill="currentColor"/>
      <rect x="19" y="18" width="4" height="6" rx="2" fill="#4A1D09"/>
      <rect x="26" y="18" width="4" height="6" rx="2" fill="#4A1D09"/>
      <rect x="34" y="18" width="4" height="6" rx="2" fill="#4A1D09"/>
      <rect x="41" y="18" width="4" height="6" rx="2" fill="#4A1D09"/>
      <!-- Tier 2 -->
      <path d="M10 38h44l-3-10H13l-3 10Z" fill="currentColor"/>
      <rect x="16" y="30" width="5" height="6" rx="2.5" fill="#4A1D09"/>
      <rect x="25" y="30" width="5" height="6" rx="2.5" fill="#4A1D09"/>
      <rect x="34" y="30" width="5" height="6" rx="2.5" fill="#4A1D09"/>
      <rect x="43" y="30" width="5" height="6" rx="2.5" fill="#4A1D09"/>
      <!-- Tier 3 -->
      <path d="M7 51h50l-3-11H10l-3 11Z" fill="currentColor"/>
      <rect x="13" y="42" width="5" height="7" rx="2.5" fill="#4A1D09"/>
      <rect x="23" y="42" width="5" height="7" rx="2.5" fill="#4A1D09"/>
      <rect x="36" y="42" width="5" height="7" rx="2.5" fill="#4A1D09"/>
      <rect x="46" y="42" width="5" height="7" rx="2.5" fill="#4A1D09"/>
      <!-- Base & Central Gateway -->
      <path d="M4 64h56l-3-11H7l-3 11Z" fill="currentColor"/>
      <path d="M27 64V54a5 5 0 0 1 10 0v10H27Z" fill="#4A1D09"/>
      <rect x="11" y="55" width="5" height="7" rx="2.5" fill="#4A1D09"/>
      <rect x="48" y="55" width="5" height="7" rx="2.5" fill="#4A1D09"/>
      <!-- Plinth -->
      <rect x="2" y="66" width="60" height="3" rx="1.5" fill="currentColor"/>
    </svg>
  `;

  window.CAFE_ICONS = {
    ARROW_RIGHT,
    ARROW_UP_RIGHT,
    CLOCK_ICON,
    BAG_ICON,
    MAIL_ICON,
    GOPURAM_SVG
  };

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + (item.qty || 1), 0);
  }

  function updateCartBadge() {
    const count = getCartCount();
    document.querySelectorAll(".cart-badge").forEach((el) => {
      el.textContent = count;
      el.classList.toggle("is-empty", count === 0);
    });
    document.querySelectorAll(".cart-link").forEach((el) => {
      el.setAttribute("aria-label", `Open basket, ${count} items`);
    });
  }

  window.CAFE_CART = {
    get: getCart,
    save: saveCart,
    add(item) {
      const cart = getCart();
      const existing = cart.find((i) => i.id === item.id);
      if (existing) {
        existing.qty += item.qty || 1;
      } else {
        cart.push({ ...item, qty: item.qty || 1 });
      }
      saveCart(cart);
    },
    updateQty(id, delta) {
      let cart = getCart();
      cart = cart
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0);
      saveCart(cart);
    },
    remove(id) {
      saveCart(getCart().filter((i) => i.id !== id));
    }
  };

  function renderHeader() {
    const mount = document.getElementById("site-header-mount");
    if (!mount) return;
    const isHero = mount.dataset.overHero === "true";

    mount.innerHTML = `
      <header class="site-header ${isHero ? "over-hero" : "solid-header"}" id="site-header">
        <a href="index.html" class="brand-mark" aria-label="श्री Rameshwaram Cafe home">
          ${GOPURAM_SVG}
          <span class="brand-wordmark">
            <span class="brand-main">
              <span class="brand-shri">श्री</span>
              <span class="brand-name">Rameshwaram</span>
            </span>
            <span class="brand-sub-row">
              <span class="brand-line"></span>
              <span class="brand-cafe">Cafe</span>
              <span class="brand-line"></span>
            </span>
          </span>
        </a>
        <nav class="desktop-nav" aria-label="Primary navigation">
          <a href="recipes.html" class="nav-pill tomato">Recipes &amp; Menu</a>
          <a href="videos.html" class="nav-pill butter">Kitchen stories</a>
          <a href="menu.html" class="nav-pill cream">Order pickup</a>
          <a href="cookbook.html" class="nav-pill green">Pantry &amp; book ${ARROW_UP_RIGHT}</a>
        </nav>
        <div class="header-actions">
          <a href="book.html" class="nav-pill tomato">Book a table</a>
          <a href="cart.html" class="cart-link" aria-label="Open basket, 0 items">
            ${BAG_ICON}
            <span class="cart-badge is-empty">0</span>
          </a>
          <button type="button" class="mobile-toggle" id="mobile-toggle" aria-label="Open menu" aria-expanded="false">
            ${MENU_ICON}
          </button>
        </div>
      </header>
      <div class="mobile-nav" id="mobile-nav" aria-hidden="true">
        <a href="recipes.html">Recipes &amp; menu ${ARROW_UP_RIGHT}</a>
        <a href="videos.html">Kitchen stories ${ARROW_UP_RIGHT}</a>
        <a href="menu.html">Order pickup ${ARROW_UP_RIGHT}</a>
        <a href="book.html">Book a table ${ARROW_RIGHT}</a>
        <a href="cookbook.html">Pantry &amp; recipe book ${ARROW_UP_RIGHT}</a>
        <a href="index.html#about">Our story ${ARROW_RIGHT}</a>
        <a href="index.html#newsletter">Join our table ${ARROW_RIGHT}</a>
      </div>
    `;

    const header = document.getElementById("site-header");
    if (isHero) {
      const onScroll = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 40);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    const toggle = document.getElementById("mobile-toggle");
    const mobileNav = document.getElementById("mobile-nav");
    toggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      mobileNav.setAttribute("aria-hidden", String(!open));
      toggle.innerHTML = open ? CLOSE_ICON : MENU_ICON;
    });
    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileNav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.innerHTML = MENU_ICON;
      });
    });

    updateCartBadge();
  }

  function renderNewsletter() {
    const mount = document.getElementById("newsletter-mount");
    if (!mount) return;

    mount.innerHTML = `
      <section id="newsletter" class="newsletter-section">
        <span class="vertical-label">Fresh tiffin stories, straight to your inbox</span>
        <div class="newsletter-frame">
          <div class="newsletter-left">
            <span class="eyebrow">You’re invited</span>
            <h2>A SEAT AT<br>OUR TABLE.</h2>
            <p>Seasonal tiffin specials, home-brewing filter coffee notes, and first dibs on fresh podi batches. A warm note from Rameshwaram Cafe—never spam.</p>
            <p class="newsletter-note">Bring your appetite. We’ll pour the coffee.</p>
          </div>
          <form class="newsletter-form" id="newsletter-form" novalidate>
            <div style="color: var(--butter);">${MAIL_ICON}</div>
            <div class="form-field">
              <label for="nl-name">What should we call you? (optional)</label>
              <input id="nl-name" name="name" type="text" placeholder="Your first name">
            </div>
            <div class="form-field">
              <label for="nl-email">Your email address</label>
              <input id="nl-email" name="email" type="email" placeholder="you@example.com" required>
            </div>
            <label class="consent-row">
              <input type="checkbox" id="nl-consent" required>
              <span>I’d love recipes and cafe updates from Rameshwaram Cafe. Unsubscribe anytime. <a href="privacy.html">Privacy notes.</a></span>
            </label>
            <input type="text" name="website" class="honeypot" tabindex="-1" autocomplete="off">
            <button type="submit" class="pill-button butter full-width">
              Save me a seat ${ARROW_RIGHT}
            </button>
            <div class="form-feedback" id="nl-feedback" aria-live="polite"></div>
          </form>
        </div>
      </section>
    `;

    const form = document.getElementById("newsletter-form");
    const feedback = document.getElementById("nl-feedback");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (form.website.value) return;
      const email = document.getElementById("nl-email").value.trim();
      const consent = document.getElementById("nl-consent").checked;
      if (!email || !email.includes("@")) {
        feedback.textContent = "Please enter a valid email address.";
        return;
      }
      if (!consent) {
        feedback.textContent = "Please tick the consent box so we can send your updates.";
        return;
      }
      const name = document.getElementById("nl-name").value.trim();
      feedback.textContent = name
        ? `Pull up a chair, ${name}—you’re on the list!`
        : "Pull up a chair—you’re on the list!";
      form.reset();
    });
  }

  function renderFooter() {
    const mount = document.getElementById("site-footer-mount");
    if (!mount) return;
    mount.innerHTML = `
      <footer class="site-footer">
        <div class="footer-wordmark">श्री RAMESHWARAM CAFE</div>
        <p class="footer-tagline">Freshly ground. Roasted in pure ghee. Served with warmth.</p>
        <div class="footer-bottom">
          <div class="footer-brand-small">श्री Rameshwaram Cafe</div>
          <nav class="footer-links" aria-label="Footer navigation">
            <a href="recipes.html">Recipes &amp; Menu</a>
            <a href="menu.html">Order pickup</a>
            <a href="book.html">Book a table</a>
            <a href="videos.html">Kitchen stories ${ARROW_UP_RIGHT}</a>
            <a href="cookbook.html">Pantry &amp; Book</a>
            <a href="privacy.html">Privacy</a>
          </nav>
          <div class="footer-copy">© 2026 श्री Rameshwaram Cafe</div>
        </div>
      </footer>
    `;
  }

  window.renderRecipeCard = function (r) {
    return `
      <a href="recipe.html?slug=${encodeURIComponent(r.slug)}" class="recipe-card">
        <div class="recipe-thumb">
          <img src="${r.image}" alt="${r.alt}" loading="lazy">
          <span class="recipe-dot ${r.dot}"></span>
          <span class="recipe-open" aria-hidden="true">${ARROW_UP_RIGHT}</span>
        </div>
        <div class="recipe-meta">
          <span>${r.cuisine} · ${r.mealType}</span>
          <span class="recipe-meta-time">${CLOCK_ICON} ${r.time}</span>
        </div>
        <div class="recipe-title">${r.title}</div>
        <div class="recipe-subtitle">${r.subtitle}</div>
      </a>
    `;
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderNewsletter();
    renderFooter();
  });
})();
