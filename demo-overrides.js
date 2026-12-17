if (window.CAFE_DATA && Array.isArray(window.CAFE_DATA.recipes)) {
  const dosa = window.CAFE_DATA.recipes.find((r) => r.slug === "masala-roast-dosa");
  if (dosa) {
    dosa.time = "10 min";
    dosa.timeLong = "10 minutes";
  }
  const coffee = window.CAFE_DATA.recipes.find((r) => r.slug === "brass-davara-filter-coffee");
  if (coffee) {
    coffee.time = "5 min";
    coffee.timeLong = "5 minutes";
  }

  const INR_PRICES = {
    "ghee-podi-idli": 65,
    "masala-roast-dosa": 90,
    "brass-davara-filter-coffee": 30,
    "crispy-medu-vada": 45,
    "ven-pongal-sambar": 65,
    "rameshwaram-tiffin-platter": 135
  };
  window.CAFE_DATA.recipes.forEach((r) => {
    if (INR_PRICES[r.slug] !== undefined) {
      r.price = INR_PRICES[r.slug];
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // Replace "Recipes & Menu" / "Recipes & menu" with "Menu" across header, mobile nav, and footer
  const replaceMenuText = (selector) => {
    document.querySelectorAll(selector).forEach((el) => {
      el.innerHTML = el.innerHTML
        .replace(/Recipes\s*(?:&amp;|&)\s*Menu/gi, (m) =>
          m === m.toUpperCase() ? "MENU" : "Menu"
        )
        .replace(/Find a dish or recipe/gi, "Find a dish")
        .replace(/All dishes\s*(?:&amp;|&)\s*recipes/gi, "All dishes")
        .replace(/Back to recipes\s*(?:&amp;|&)\s*menu/gi, "Back to menu")
        .replace(/Explore our recipes\s*(?:&amp;|&)\s*menu/gi, "Explore our menu");
    });
  };

  // Run after app.js mounts header & footer
  setTimeout(() => {
    replaceMenuText(".desktop-nav a, #mobile-nav a, .footer-links a, main a, main label");
    if (document.title.includes("Recipes & Menu")) {
      document.title = document.title.replace("Recipes & Menu", "Menu");
    }

    // Add "Owner" link in footer with 4-digit PIN (8789) modal -> /owner
    const footerLinks = document.querySelector(".footer-links");
    if (footerLinks && !document.getElementById("footer-owner-link")) {
      const ownerLink = document.createElement("a");
      ownerLink.id = "footer-owner-link";
      ownerLink.href = "#owner";
      ownerLink.textContent = "Owner";
      footerLinks.appendChild(ownerLink);

      const pinModal = document.createElement("div");
      pinModal.id = "owner-pin-modal";
      pinModal.style.cssText =
        "position:fixed; inset:0; background:rgba(20,8,10,0.78); z-index:999; display:none; align-items:center; justify-content:center; padding:20px;";
      pinModal.innerHTML = `
        <div style="background:#FFFDF8; color:#2A1215; max-width:340px; width:100%; padding:28px; border-radius:12px; border:2px solid #F7E3A1; box-shadow:0 16px 40px rgba(0,0,0,0.28); text-align:center;">
          <span class="eyebrow" style="color:#B50E2A;">Owner Access</span>
          <h3 style="font-size:28px; margin:8px 0 14px;">ENTER 4-DIGIT PIN</h3>
          <form id="owner-pin-form" style="display:flex; flex-direction:column; gap:12px;">
            <input id="owner-pin-input" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off" style="height:48px; text-align:center; font-size:22px; letter-spacing:0.35em; border-radius:8px; border:1.5px solid hsl(var(--border)); background:#fff; color:#2A1215;">
            <div id="owner-pin-err" style="font-size:12px; font-weight:700; color:#E9380B; min-height:16px;"></div>
            <div style="display:flex; gap:10px;">
              <button type="button" id="owner-pin-cancel" class="pill-button butter" style="flex:1; min-height:42px; padding:10px;">Cancel</button>
              <button type="submit" class="pill-button green" style="flex:1; min-height:42px; padding:10px;">Open →</button>
            </div>
          </form>
        </div>
      `;
      document.body.appendChild(pinModal);

      const pinInput = document.getElementById("owner-pin-input");
      const pinErr = document.getElementById("owner-pin-err");

      ownerLink.addEventListener("click", (e) => {
        e.preventDefault();
        pinErr.textContent = "";
        pinInput.value = "";
        pinModal.style.display = "flex";
        setTimeout(() => pinInput.focus(), 50);
      });
      document.getElementById("owner-pin-cancel").addEventListener("click", () => {
        pinModal.style.display = "none";
      });
      pinModal.addEventListener("click", (e) => {
        if (e.target === pinModal) pinModal.style.display = "none";
      });
      document.getElementById("owner-pin-form").addEventListener("submit", (e) => {
        e.preventDefault();
        if (pinInput.value.trim() === "8789") {
          window.location.href = "/owner";
        } else {
          pinErr.textContent = "Incorrect PIN. Please try again.";
          pinInput.value = "";
          pinInput.focus();
        }
      });
    }

    // Convert all $ prices to ₹ on cart.html and menu.html (including dynamic +/- updates)
    const convertCartToRupees = () => {
      const cartRoot = document.getElementById("cart-root");
      if (cartRoot) {
        cartRoot.querySelectorAll(".cart-line div, .cart-summary h2").forEach((el) => {
          if (el.children.length === 0 && el.textContent.includes("$")) {
            el.textContent = el.textContent.replace(/\$(\d+)(?:\.00)?/g, "₹$1");
          }
        });
      }
      document.querySelectorAll(".menu-price").forEach((el) => {
        if (el.textContent.includes("$")) {
          el.textContent = el.textContent.replace(/\$(\d+)(?:\.00)?/g, "₹$1");
        }
      });
    };

    convertCartToRupees();
    const cartRootEl = document.getElementById("cart-root");
    if (cartRootEl) {
      const showPersistentTicket = (ticket) => {
        if (!ticket) return;
        let card = document.getElementById("customer-ticket-card");
        if (!card) {
          card = document.createElement("section");
          card.id = "customer-ticket-card";
          card.style.cssText =
            "max-width: 1080px; margin: 36px auto 0; padding: 28px 32px; border-radius: 10px; background: var(--marigold-soft, #F7E3A1); border: 2px solid var(--crimson, #B50E2A); box-shadow: 0 10px 26px rgba(42,18,21,0.1);";
          cartRootEl.parentNode.insertBefore(card, cartRootEl);
        }
        card.innerHTML = `
          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; margin-bottom:12px;">
            <span class="eyebrow" style="color: var(--crimson, #B50E2A);">Order Confirmed · Firing on the Tawa</span>
            <span style="font-family: var(--display-font); font-size: 28px; color: var(--crimson, #B50E2A);">${ticket.orderId}</span>
          </div>
          <p style="margin-bottom:12px;">Show this ticket ID at the counter at <strong>श्री Rameshwaram Cafe</strong>. Ready in 15–20 minutes.</p>
          <div style="font-size:14px; font-weight:600;">
            ${(ticket.items || []).map((it) => `${it.qty}× ${it.title} (₹${it.price * it.qty})`).join(" · ")}
            &nbsp;|&nbsp; <strong>Total Payout: ₹${ticket.total}</strong>
          </div>
        `;
      };

      const savedTicket = sessionStorage.getItem("rameshwaram_last_ticket");
      if (savedTicket) {
        try { showPersistentTicket(JSON.parse(savedTicket)); } catch {}
      }

      new MutationObserver(convertCartToRupees).observe(cartRootEl, { childList: true, subtree: true });
      cartRootEl.addEventListener("click", (e) => {
        const btn = e.target.closest("#checkout-btn");
        if (!btn || !window.CAFE_CART) return;
        const items = window.CAFE_CART.get();
        if (!items.length) return;
        const total = items.reduce((s, it) => s + it.price * it.qty, 0);
        fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items, total })
        })
          .then((r) => r.json())
          .then((data) => {
            if (data.ticket) {
              sessionStorage.setItem("rameshwaram_last_ticket", JSON.stringify(data.ticket));
              showPersistentTicket(data.ticket);
            }
          })
          .catch(() => {});
      }, true);
    }

    // Update "Order pickup · $..." on recipe detail pages to exact ₹ menu price
    const orderPickupBtn = document.querySelector('.recipe-detail-copy a[href="menu.html"]');
    if (orderPickupBtn && window.CAFE_DATA) {
      const slug = new URLSearchParams(window.location.search).get("slug") || "ghee-podi-idli";
      const match = window.CAFE_DATA.recipes.find((r) => r.slug === slug);
      if (match) {
        orderPickupBtn.textContent = `Order pickup · ₹${match.price}`;
      }
    }

    // Integrate Dhanbad address & contact number (9113137033) across footer, booking, and pickup pages
    const CAFE_ADDRESS = "Godavari Complex, Rani Bandh, Dhaiya, Dhanbad, Jharkhand 826004";
    const CAFE_PHONE = "9113137033";

    const footerTagline = document.querySelector(".site-footer .footer-tagline");
    if (footerTagline && !document.getElementById("footer-contact-info")) {
      const contactEl = document.createElement("div");
      contactEl.id = "footer-contact-info";
      contactEl.style.cssText =
        "max-width: 780px; margin: -20px auto 40px; padding: 24px 28px; border-radius: 12px; background: rgba(42, 18, 21, 0.24); border: 1.5px solid rgba(247, 227, 161, 0.45); display: flex; flex-direction: column; align-items: center; gap: 12px;";
      contactEl.innerHTML = `
        <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Rameshwaram Cafe, " + CAFE_ADDRESS)}" target="_blank" rel="noopener" aria-label="Open Rameshwaram Cafe location in Google Maps" style="font-family: var(--label-font); font-size: 11px; font-weight: 800; letter-spacing: 0.18em; text-transform: uppercase; color: var(--butter); display: inline-flex; align-items: center; gap: 7px; text-decoration: none; cursor: pointer;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          Visit Us · Dhanbad
        </a>
        <div style="font-family: var(--body-font); font-size: clamp(17px, 2.2vw, 22px); font-weight: 600; color: #FFFDF8; line-height: 1.45;">
          ${CAFE_ADDRESS}
        </div>
        <a id="footer-call-btn" href="tel:+91${CAFE_PHONE}" style="display: inline-flex; align-items: center; gap: 8px; padding: 11px 22px; border-radius: 999px; background: var(--butter); color: #2A1215; font-family: var(--label-font); font-size: 13px; font-weight: 800; letter-spacing: 0.08em; text-decoration: none; box-shadow: 0 4px 12px rgba(20, 8, 10, 0.2);">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          Call ${CAFE_PHONE}
        </a>
      `;
      footerTagline.insertAdjacentElement("afterend", contactEl);
      const callBtn = document.getElementById("footer-call-btn");
      if (callBtn) {
        callBtn.addEventListener("click", () => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(CAFE_PHONE).catch(() => {});
          }
        });
      }
    }

    document.querySelectorAll(".book-hero-card p, .slot-picker .eyebrow, .butter-banner p").forEach((el) => {
      if (el.textContent.includes("Indiranagar")) {
        el.innerHTML = el.innerHTML
          .replace(/Rameshwaram Cafe,\s*100 Feet Road,\s*Indiranagar/gi, `Rameshwaram Cafe, ${CAFE_ADDRESS}`)
          .replace(/Rameshwaram Cafe,\s*Indiranagar/gi, `Rameshwaram Cafe, ${CAFE_ADDRESS}`)
          .replace(/Indiranagar/gi, `${CAFE_ADDRESS} · Call: ${CAFE_PHONE}`);
      }
    });

    // Upgrade "Save me a seat" newsletter button with glossy slider animation
    const seatBtn = document.querySelector("#newsletter-form button[type='submit']");
    if (seatBtn && !seatBtn.classList.contains("seat-slider-btn")) {
      seatBtn.className = "seat-slider-btn";
      seatBtn.innerHTML = `
        <span class="slider" aria-hidden="true">
          <svg class="icon-arrow" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="6" cy="12" r="1.5" />
            <circle cx="10" cy="12" r="1.5" />
            <circle cx="14" cy="12" r="1.5" />
            <circle cx="18" cy="12" r="1.5" />
            <circle cx="14" cy="8" r="1.5" />
            <circle cx="10" cy="4" r="1.5" />
            <circle cx="14" cy="16" r="1.5" />
            <circle cx="10" cy="20" r="1.5" />
          </svg>
          <svg class="icon-seat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </span>
        <span class="text">Save me a seat</span>
      `;
    }

    // Append Full Cafe Menu section after the 6 signature dishes on recipes.html
    const recipesMain = document.querySelector(".recipes-main");
    if (recipesMain && !document.getElementById("full-menu-section")) {
      const FULL_MENU = [
        {
          id: "combos",
          title: "Signature Combos",
          subtitle: "Value meals served hot with fresh sambar and three varieties of chutney.",
          items: [
            { name: "Classic Morning Combo", price: 75, desc: "2 Steamed Idlis + 1 Medu Vada + 1 Authentic Filter Coffee", img: "assets/south-indian-feast.jpg" },
            { name: "Ghee Podi Feast Combo", price: 110, desc: "1 Ghee Podi Thatte Idli + 1 Medu Vada + 1 Authentic Filter Coffee", img: "assets/ghee-podi-idli.jpg" },
            { name: "Mini Tiffin Combo", price: 135, desc: "1 Steamed Idli + 1 Medu Vada + 1 Mini Masala Dosa + 1 Kesari Bath + 1 Filter Coffee", img: "assets/south-indian-feast.jpg" },
            { name: "Dosa & Coffee Duo", price: 105, desc: "1 Ghee Roast Masala Dosa + 1 Authentic Filter Coffee", img: "assets/dosa-coffee-duo.jpg" },
            { name: "Chai & Crunch Snack Combo", price: 65, desc: "2 Medu Vadas (or 2 Masala Vadas) + 1 Masala Chai", img: "assets/masala-chai.jpg" }
          ]
        },
        {
          id: "idlis",
          title: "Steaming Idlis",
          subtitle: "Served hot with signature sambar and three varieties of fresh chutney.",
          items: [
            { name: "Plain Steamed Idli (2 Pcs)", price: 40, desc: "Soft, fluffy, classic steamed rice-lentil cakes.", img: "assets/plain-steamed-idli.jpg" },
            { name: "Ghee Podi Idli (2 Pcs)", price: 65, desc: "Steamed idlis generously coated in pure ghee and spicy roasted lentil gunpowder (podi).", img: "assets/ghee-podi-idli.jpg" },
            { name: "Thatte Idli (1 Pc)", price: 45, desc: "Large, flat, plate-sized traditional Karnataka-style soft idli topped with butter or ghee.", img: "assets/thatte-idli.jpg" },
            { name: "Ghee Podi Thatte Idli (1 Pc)", price: 70, desc: "Plate-sized soft idli loaded with aromatic ghee and fiery podi masala.", img: "assets/ghee-podi-idli.jpg" },
            { name: "Mini Button Idli Sambar Dip (14 Pcs)", price: 65, desc: "Bite-sized idlis dunked in piping hot, flavorful sambar with a drizzle of ghee.", img: "assets/ghee-podi-idli.jpg" },
            { name: "Rava Idli (1 Pc)", price: 55, desc: "Savory semolina idli tempered with mustard seeds, curry leaves, cashews, and grated carrots.", img: "assets/plain-steamed-idli.jpg" }
          ]
        },
        {
          id: "vadas",
          title: "Crispy Vadas",
          subtitle: "Golden-fried to perfection—crispy outside and airy inside.",
          items: [
            { name: "Medu Vada (2 Pcs)", price: 45, desc: "Classic savory urad dal doughnuts flavored with black pepper, ginger, and curry leaves.", img: "assets/filter-coffee.jpg" },
            { name: "Sambar Vada (2 Pcs)", price: 55, desc: "Crispy medu vadas soaked in rich, aromatic sambar and garnished with fresh coriander.", img: "demo-crops/sambar-vada.jpg" },
            { name: "Curd Vada / Dahi Vada (2 Pcs)", price: 65, desc: "Soft vadas dipped in chilled, creamy seasoned yogurt, topped with boondi and mild spices.", img: "assets/curd-vada.jpg" },
            { name: "Masala Vada / Dal Vada (2 Pcs)", price: 45, desc: "Crunchy chana dal fritters spiced with green chilies, onions, and fennel seeds.", img: "assets/masala-chai.jpg" }
          ]
        },
        {
          id: "dosas",
          title: "Signature Dosas",
          subtitle: "Roasted on a seasoned griddle with your choice of pure ghee or white butter.",
          items: [
            { name: "Plain Dosa", price: 55, desc: "Thin, crispy golden crepe served with sambar and chutneys.", img: "assets/hero-dosa.jpg" },
            { name: "Masala Dosa", price: 70, desc: "Crispy dosa stuffed with mildly spiced, turmeric-tempered mashed potato and onion filling.", img: "assets/hero-dosa.jpg" },
            { name: "Ghee Roast Masala Dosa", price: 90, desc: "Extra-crispy dosa roasted generously in pure cow ghee with flavorful potato masala.", img: "assets/hero-dosa.jpg" },
            { name: "Ghee Podi Masala Dosa", price: 100, desc: "Our signature bestseller; crispy ghee dosa layered with spicy podi powder and potato filling.", img: "assets/hero-dosa.jpg" },
            { name: "Benne (Butter) Masala Dosa", price: 95, desc: "Rich, spongy-yet-crisp Davangere-style dosa loaded with fresh white butter.", img: "demo-crops/benne-masala-dosa.jpg" },
            { name: "Open Butter Masala Dosa", price: 95, desc: "Thick, soft-centered dosa cooked open-faced with melted butter, podi, and potato masala.", img: "demo-crops/open-butter-masala-dosa.jpg" },
            { name: "Mysore Masala Dosa", price: 90, desc: "Crispy dosa smeared with fiery red garlic-chili Mysore chutney and stuffed with potato masala.", img: "assets/hero-dosa.jpg" },
            { name: "Onion Rava Masala Dosa", price: 95, desc: "Lace-crispy semolina and rice crepe studded with caramelized onions, chilies, and cumin.", img: "demo-crops/onion-rava-dosa.jpg" },
            { name: "Set Dosa (3 Pcs)", price: 80, desc: "Soft, spongy, thick dosas served in a set of three with vegetable sagu and coconut chutney.", img: "demo-crops/benne-masala-dosa.jpg" },
            { name: "Paneer Masala Dosa", price: 110, desc: "Crispy dosa filled with spiced grated cottage cheese, onions, and fresh herbs.", img: "demo-crops/paneer-masala-dosa.jpg" }
          ]
        },
        {
          id: "uttapams",
          title: "Uttapams & More",
          subtitle: "Hearty South Indian tiffin classics for any time of day.",
          items: [
            { name: "Plain Uttapam", price: 60, desc: "Thick, soft, golden rice-lentil pancake.", img: "assets/uttapam.jpg" },
            { name: "Onion Tomato Uttapam", price: 75, desc: "Topped generously with finely chopped onions, juicy tomatoes, green chilies, and coriander.", img: "assets/uttapam.jpg" },
            { name: "Ghee Podi Uttapam", price: 85, desc: "Soft uttapam infused with pure ghee and roasted lentil spice powder.", img: "assets/uttapam.jpg" },
            { name: "Ven Pongal", price: 65, desc: "Comforting, creamy rice and moong dal dish tempered with ghee, black pepper, cumin, and cashews.", img: "demo-crops/ven-pongal.jpg" },
            { name: "Khara Bath (Upma)", price: 45, desc: "Savory semolina cooked with mixed vegetables, ghee, and aromatic South Indian spices.", img: "assets/chow-chow-bath.jpg" },
            { name: "Kesari Bath", price: 50, desc: "Traditional sweet semolina pudding infused with saffron, cardamom, ghee, and roasted dry fruits.", img: "demo-crops/rava-kesari.jpg" },
            { name: "Chow Chow Bath", price: 85, desc: "The iconic breakfast combo pairing spicy Khara Bath with sweet Kesari Bath.", img: "assets/chow-chow-bath.jpg" },
            { name: "Bisi Bele Bath", price: 75, desc: "Wholesome, tangy rice and lentil medley cooked with vegetables, tamarind, and signature spices.", img: "demo-crops/bisi-bele-bath.jpg" },
            { name: "Curd Rice", price: 60, desc: "Cooling tempered yogurt rice garnished with pomegranate seeds, mustard seeds, and curry leaves.", img: "demo-crops/curd-rice.jpg" }
          ]
        },
        {
          id: "beverages",
          title: "Beverages & Filter Coffee",
          subtitle: "Traditional brass-davara brews and cooling cafe refreshments.",
          items: [
            { name: "Authentic Filter Coffee", price: 30, desc: "Traditional brass-davara decoction coffee with frothy, farm-fresh milk.", img: "demo-crops/authentic-filter-coffee.jpg" },
            { name: "Ghee Jaggery Filter Coffee", price: 35, desc: "Traditional filter coffee sweetened with organic jaggery.", img: "demo-crops/jaggery-filter-coffee.jpg" },
            { name: "Masala Chai", price: 25, desc: "Strong brewed tea infused with crushed ginger and green cardamom.", img: "demo-crops/masala-chai-only.jpg" },
            { name: "Badam Milk (Hot / Cold)", price: 50, desc: "Creamy saffron-almond milk garnished with chopped nuts.", img: "demo-crops/badam-milk.jpg" },
            { name: "Spiced Buttermilk (Neer Mor)", price: 30, desc: "Refreshing churned yogurt drink tempered with ginger, green chili, and curry leaves.", img: "demo-crops/spiced-buttermilk.jpg" },
            { name: "Fresh Lime Soda (Sweet / Salted)", price: 40, desc: "Chilled, zesty refreshment.", img: "demo-crops/fresh-lime-soda.jpg" }
          ]
        },
        {
          id: "breakfast-specials",
          title: "Breakfast Specials",
          subtitle: "Timing: 7:00 AM to 10:00 AM · 4:00 PM to 10:00 PM",
          menuPage: "/menu-pages/page-1.jpg",
          items: [
            { name: "Sambar Idly (2 Pcs)", price: 90, desc: "Steamed soft idli cakes dipped in piping hot sambar.", img: "assets/plain-steamed-idli.jpg" },
            { name: "Rava Kesari", price: 100, desc: "Lip-smacking South Indian sweet made with rava, sugar, and ghee.", img: "demo-crops/rava-kesari.jpg" },
            { name: "Rava Kichadi", price: 90, desc: "Colourful South Indian rava kichadi prepared with vegetables and generous ghee.", img: "assets/chow-chow-bath.jpg" },
            { name: "Idiyappam Kurma", price: 100, desc: "Steamed rice flour string hoppers served with vegetable kurma.", img: "demo-crops/idiyappam-kurma.jpg" },
            { name: "14 Idly", price: 120, desc: "14 pcs mini ghee idlis immersed in delicious lentil gravy garnished with ghee and sambar.", img: "demo-crops/14-idly.jpg" },
            { name: "Ghee Pongal", price: 100, desc: "Lentils and rice tempered with spices and nuts in hot ghee, served with chutney and sambar.", img: "demo-crops/ven-pongal.jpg" },
            { name: "Poori Masala", price: 100, desc: "Hot puffed pooris served with boiled crumbled potato masala in mild, flavourful gravy.", img: "demo-crops/poori-masala.jpg" }
          ]
        },
        {
          id: "dosa-corner-specials",
          title: "Dosa Corner Specials",
          subtitle: "Timing: 7:00 AM to 11:00 AM · 4:00 PM to 11:00 PM",
          menuPage: "/menu-pages/page-3.jpg",
          items: [
            { name: "Onion Uthappam", price: 160, desc: "Healthy uthappam topped with tomatoes, onion, capsicum, and coriander.", img: "assets/uttapam.jpg" },
            { name: "Podi Uthappam", price: 170, desc: "Tasty uthappam topped with spicy urad dal, curry leaves, and dry red chilli podi.", img: "assets/uttapam.jpg" },
            { name: "Paper Dosai", price: 180, desc: "Water-thin crispy paper roast made from fermented rice-lentil batter.", img: "assets/hero-dosa.jpg" },
            { name: "Paper Masala Dosai", price: 200, desc: "Extra-long crispy paper roast stuffed with potato masala, served with sambar and chutneys.", img: "assets/hero-dosa.jpg" },
            { name: "Spl. Paneer Dosai", price: 200, desc: "Crispy dosa filled with spiced grated paneer, served with sambar and chutneys.", img: "assets/hero-dosa.jpg" },
            { name: "Spl. Mushroom Dosai", price: 200, desc: "Crispy dosa stuffed with savoury spiced mushroom filling.", img: "assets/hero-dosa.jpg" },
            { name: "Spl. Dosa of the Day", price: 200, desc: "Chef’s daily special dosa such as Mysore Masala, Mushroom, or Paneer Dosa.", img: "assets/hero-dosa.jpg" },
            { name: "Butter Dosa", price: 180, desc: "Crisp yet soft-textured dosa roasted with rich butter.", img: "assets/hero-dosa.jpg" },
            { name: "Onion Dosa", price: 155, desc: "Delectable South Indian dosa filled with caramelised onions and coconut chutney.", img: "assets/hero-dosa.jpg" },
            { name: "Rava Dosa", price: 160, desc: "Aromatic crispy rava dosa made with cumin, ginger, semolina, coriander, and green chillies.", img: "demo-crops/rava-dosa.jpg" },
            { name: "Rava Masala Dosa", price: 180, desc: "Crispy rava dosa laced with cumin and black pepper, stuffed with potato masala.", img: "demo-crops/rava-masala-dosa.jpg" },
            { name: "Onion Rava Dosa", price: 170, desc: "Crispy onion rava dosa with semolina, coriander, and green chillies.", img: "demo-crops/onion-rava-dosa.jpg" },
            { name: "Kal Dosa Vadacurry", price: 175, desc: "Fluffy kal dosa served with traditional spiced vadacurry and coconut chutney.", img: "demo-crops/kal-dosa-vadacurry.jpg" }
          ]
        },
        {
          id: "soups",
          title: "Soups",
          subtitle: "Timing: 12:00 PM to 11:00 PM",
          menuPage: "/menu-pages/page-2.jpg",
          items: [
            { name: "Tomato Soup", price: 130, desc: "Juicy pulp tomatoes and aromatic fresh basil in a vibrant tomato basil soup.", img: "demo-crops/tomato-soup.jpg" },
            { name: "Veg. Manchow Soup", price: 140, desc: "Hearty Indo-Chinese vegetable soup topped with crispy noodles.", img: "demo-crops/veg-manchow-soup.jpg" },
            { name: "Hot & Sour Veg Soup", price: 140, desc: "Spicy, tangy piping-hot soup loaded with mixed vegetables.", img: "demo-crops/hot-sour-soup.jpg" },
            { name: "Cream of Mushroom Soup", price: 150, desc: "Rich and flavourful appetising soup made with mushrooms and heavy cream.", img: "demo-crops/cream-mushroom-soup.jpg" },
            { name: "Sweet Corn Veg. Soup", price: 140, desc: "Mild, comforting sweet corn vegetable soup with fresh veggies and minimal spices.", img: "demo-crops/sweet-corn-soup.jpg" }
          ]
        },
        {
          id: "basmathi",
          title: "Basmathi Spl",
          subtitle: "Timing: 11:30 AM to 4:00 PM · 7:00 PM to 11:30 PM",
          menuPage: "/menu-pages/page-4.jpg",
          items: [
            { name: "Cashew Peas Pulao", price: 320, desc: "Fragrant basmati rice cooked with cashews, green peas, and aromatic spices.", img: "demo-crops/cashew-peas-pulao.jpg" },
            { name: "Paneer Pulao", price: 300, desc: "Basmati rice cooked with freshly ground pulao masala, onions, herbs, and paneer.", img: "demo-crops/paneer-pulao.jpg" },
            { name: "Jeera Rice", price: 250, desc: "Fluffy, perfectly cooked basmati rice tempered with cumin.", img: "demo-crops/jeera-rice.jpg" },
            { name: "Mushroom Biryani", price: 300, desc: "Traditional biryani featuring marinated mushrooms cooked with fragrant rice and spices.", img: "demo-crops/mushroom-biryani.jpg" },
            { name: "Veg. Pulao", price: 270, desc: "Fluffy, flavourful rice with an assortment of vegetables and mild spices.", img: "demo-crops/veg-pulao.jpg" },
            { name: "Paneer Biryani", price: 330, desc: "Delectable Indian rice dish made with paneer, fragrant basmati rice, and biryani spices.", img: "demo-crops/paneer-biryani.jpg" },
            { name: "Mushroom Pulao", price: 300, desc: "Pulao made with white button mushrooms, basmati rice, coconut milk, and herbs.", img: "demo-crops/mushroom-pulao.jpg" },
            { name: "Spl. Biryani", price: 300, desc: "Flavourful rice with succulent vegetables, Indian spices, and generous ghee.", img: "demo-crops/spl-biryani.jpg" }
          ]
        },
        {
          id: "tandoori",
          title: "Tandoori",
          subtitle: "Freshly baked clay-oven rotis, naans, kulchas & parathas.",
          menuPage: "/menu-pages/page-9.jpg",
          items: [
            { name: "Roti", price: 70, desc: "Round whole-wheat flatbread baked in a clay tandoor.", img: "demo-crops/butter-roti.jpg" },
            { name: "Butter Roti", price: 80, desc: "Round wheat flatbread drizzled with a rich dollop of butter.", img: "demo-crops/butter-roti.jpg" },
            { name: "Plain Naan", price: 70, desc: "Traditional refined-flour bread baked in a clay tandoor.", img: "demo-crops/butter-naan.jpg" },
            { name: "Butter Naan", price: 80, desc: "Soft tandoori naan brushed generously with butter.", img: "demo-crops/butter-naan.jpg" },
            { name: "Phulka (2)", price: 60, desc: "Soft, puffed whole-wheat flatbread roasted directly on flame.", img: "demo-crops/butter-roti.jpg" },
            { name: "Tandoori Paratha", price: 100, desc: "Flaky whole-wheat bread cooked crisp in a clay tandoor.", img: "demo-crops/tandoori-paratha.jpg" },
            { name: "Stuffed Kulcha", price: 90, desc: "Soft leavened bread stuffed with spiced filling and glazed with melted butter.", img: "demo-crops/stuffed-kulcha.jpg" },
            { name: "Stuffed Paratha", price: 115, desc: "Wheat flatbread stuffed with spiced vegetables.", img: "demo-crops/stuffed-paratha.jpg" },
            { name: "Garlic Naan", price: 90, desc: "Tandoori naan layered with roasted garlic and butter.", img: "demo-crops/garlic-naan.jpg" },
            { name: "Cheese Paratha", price: 135, desc: "Cheesy stuffed paratha with a balanced blend of spices.", img: "demo-crops/cheese-paratha.jpg" },
            { name: "Aloo Paratha", price: 110, desc: "Flatbread stuffed with mashed spiced potatoes.", img: "demo-crops/aloo-paratha.jpg" },
            { name: "Paneer Paratha", price: 140, desc: "Flatbread stuffed with grated spiced paneer.", img: "demo-crops/paneer-paratha.jpg" }
          ]
        },
        {
          id: "starters",
          title: "Starters",
          subtitle: "Timing: 11:30 AM to 4:00 PM · 7:00 PM to 11:00 PM (Tandoori & Indo-Chinese)",
          menuPage: "/menu-pages/page-7.jpg",
          items: [
            { name: "Achaari Paneer Tikka", price: 280, desc: "Cottage cheese cubes marinated in tangy pickling spices and grilled.", img: "demo-crops/paneer-tikka.jpg" },
            { name: "Mushroom Tikka", price: 280, desc: "Mushrooms marinated in spices, herbs, and yogurt, grilled to perfection.", img: "demo-crops/mushroom-tikka.jpg" },
            { name: "Hariyali Paneer Tikka", price: 280, desc: "Paneer cubes marinated in fresh green herb-chutney paste and grilled.", img: "demo-crops/paneer-tikka.jpg" },
            { name: "Paneer Tikka", price: 280, desc: "Marinated paneer cubes cooked to perfection in a clay oven.", img: "demo-crops/paneer-tikka.jpg" },
            { name: "Veg. Spring Roll", price: 270, desc: "Crispy golden Indo-Chinese rolls stuffed with vegetables, served with tomato ketchup.", img: "demo-crops/veg-spring-roll.jpg" },
            { name: "Paneer Manchurian (Dry / Gravy)", price: 300, desc: "Crispy paneer tossed in savoury Indo-Chinese Manchurian sauce.", img: "demo-crops/paneer-manchurian.jpg" },
            { name: "Gobi Manchurian (Dry / Gravy)", price: 280, desc: "Crispy cauliflower fritters tossed in classic Manchurian sauce.", img: "demo-crops/gobi-manchurian.jpg" },
            { name: "Mushroom Manchurian (Dry / Gravy)", price: 300, desc: "Crispy fried mushrooms tossed with onion, capsicum, and Manchurian sauce.", img: "demo-crops/mushroom-manchurian.jpg" },
            { name: "Baby Corn Pepper Fry", price: 300, desc: "Baby corn and bell peppers cooked in a cracked black pepper masala.", img: "demo-crops/babycorn-pepper-fry.jpg" },
            { name: "Chilly Paneer (Dry / Gravy)", price: 310, desc: "Crispy paneer cubes tossed in a spicy, salty, and sweet chilli sauce.", img: "demo-crops/chilly-paneer.jpg" },
            { name: "Mushroom Pepper Fry", price: 300, desc: "Halved button mushrooms marinated and tossed in a pepper-based spice fry.", img: "demo-crops/mushroom-pepper-fry.jpg" },
            { name: "Veg. Manchurian (Dry / Gravy)", price: 280, desc: "Fried veggie balls in a spicy, sweet, and tangy Indo-Chinese sauce.", img: "demo-crops/veg-manchurian.jpg" },
            { name: "Gobi 65", price: 250, desc: "Crisp cauliflower florets tossed with South Indian 65 spices.", img: "demo-crops/gobi-65.jpg" },
            { name: "Honey Chilly Gobi", price: 300, desc: "Cauliflower florets in honey chilli sauce sprinkled with sesame seeds.", img: "demo-crops/honey-chilly-gobi.jpg" },
            { name: "Paneer 65", price: 300, desc: "Cube-cut cottage cheese tossed in spicy masala and tempered with curry leaves.", img: "demo-crops/paneer-65.jpg" },
            { name: "Baby Corn 65", price: 300, desc: "Crisp baby corn coated in spiced batter and served with fried curry leaves.", img: "demo-crops/chilly-babycorn.jpg" },
            { name: "Chilly Babycorn", price: 300, desc: "Crunchy, crispy baby corn tossed in flavourful chilli sauce.", img: "demo-crops/chilly-babycorn.jpg" }
          ]
        },
        {
          id: "chinese",
          title: "Chinese Items",
          subtitle: "Wok-tossed Indo-Chinese noodles, fried rice & chilli specials.",
          menuPage: "/menu-pages/page-5.jpg",
          items: [
            { name: "Chilli Idly", price: 180, desc: "Crispy deep-fried idli tossed in spicy Indo-Chinese gravy.", img: "demo-crops/chilli-idly.jpg" },
            { name: "Schezwan Fried Rice", price: 280, desc: "Spicy fried rice tossed with carrots, beans, spring onion, and Schezwan sauce.", img: "demo-crops/schezwan-fried-rice.jpg" },
            { name: "Chilli Parotta", price: 200, desc: "Flaky parotta tossed with capsicum, onions, and traditional chilli spices.", img: "demo-crops/parotta-kuruma.jpg" },
            { name: "Mushroom Fried Rice", price: 280, desc: "Long-grain basmati rice wok-tossed with mushrooms and scallions.", img: "demo-crops/mushroom-fried-rice.jpg" },
            { name: "Veg. Fried Rice", price: 260, desc: "Flavourful fried rice tossed with crisp vegetables and Chinese sauces.", img: "demo-crops/mushroom-fried-rice.jpg" },
            { name: "Mushroom Noodles", price: 270, desc: "Flavourful stir-fried noodles tossed with mushrooms and veggies.", img: "demo-crops/mushroom-noodles.jpg" },
            { name: "Veg. Noodles", price: 260, desc: "Spicy boiled noodles stir-fried with vegetables in Chinese sauces.", img: "demo-crops/schezwan-noodles.jpg" },
            { name: "Schezwan Noodles", price: 270, desc: "Hot and spicy noodles with chilli garlic flavour and veggies in Schezwan sauce.", img: "demo-crops/schezwan-noodles.jpg" },
            { name: "Paneer Fried Rice", price: 280, desc: "Fried rice tossed with chunks of soft paneer and sautéed veggies.", img: "demo-crops/mushroom-fried-rice.jpg" },
            { name: "Paneer Noodles", price: 270, desc: "Mildly spiced noodles with sautéed veggies and tender paneer.", img: "demo-crops/paneer-noodles.jpg" }
          ]
        },
        {
          id: "lunch",
          title: "Lunch & Thalis",
          subtitle: "Timing: 11:30 AM to 4:00 PM",
          menuPage: "/menu-pages/page-6.jpg",
          items: [
            { name: "Chappathi (2 Nos)", price: 100, desc: "Soft unleavened whole-wheat flatbread served with aromatic vegetable curry.", img: "demo-crops/chappathi.jpg" },
            { name: "Sambar Rice", price: 100, desc: "Piping-hot lentil rice with veggies, generous ghee, and coriander leaves.", img: "demo-crops/sambar-rice.jpg" },
            { name: "Parotta Kuruma (2)", price: 120, desc: "Flaky parottas paired with thick spicy coconut-based vegetable kuruma.", img: "demo-crops/parotta-kuruma.jpg" },
            { name: "Variety Rice", price: 100, desc: "Chef’s daily selection of traditional South Indian variety rice.", img: "demo-crops/variety-rice.jpg" },
            { name: "Mini Lunch", price: 180, desc: "Bisibelebath, special variety rice, curd rice, poriyal, pickle, pappad, and sweet.", img: "demo-crops/mini-lunch.jpg" },
            { name: "Veg. Dum Biriyani", price: 260, desc: "Aromatic dum biryani with vegetables, basmati rice, saffron, and whole spices.", img: "demo-crops/veg-dum-biriyani.jpg" },
            { name: "Spl. North Indian Thali", price: 300, desc: "Sweet, roti, dhal fry, paneer butter masala, aloo jeera, sabzi, veg biryani, and onion raita.", img: "demo-crops/north-indian-thali.jpg" },
            { name: "South Indian Meals (Limited)", price: 200, desc: "Rice, sambar, karakozhambu, rasam, curd, buttermilk, 2 curries, poriyal, pickle, pappad.", img: "demo-crops/south-indian-meals.jpg" },
            { name: "Spl. South Indian Thali", price: 280, desc: "Sweet, soup, chapathi, veg kuruma, gobi 65, rice, sambar, rasam, curd, buttermilk, dessert.", img: "demo-crops/south-indian-thali.jpg" }
          ]
        },
        {
          id: "north-indian",
          title: "North Indian",
          subtitle: "Timing: 11:30 AM to 4:00 PM · 7:00 PM to 11:30 PM",
          menuPage: "/menu-pages/page-10.jpg",
          items: [
            { name: "Mushroom Paneer Masala", price: 340, desc: "Mushrooms and paneer in a rich, aromatic tomato-onion gravy.", img: "demo-crops/mushroom-paneer-masala.jpg" },
            { name: "Dhal Palak", price: 280, desc: "Wholesome lentils simmered with fresh spinach and herbs.", img: "demo-crops/dhal-palak.jpg" },
            { name: "Babycorn Mushroom Masala", price: 320, desc: "Mixed vegetables, mushrooms, and baby corn stir-fried in masala gravy.", img: "demo-crops/babycorn-mushroom-masala.jpg" },
            { name: "Aloo Palak", price: 280, desc: "Fork-tender potatoes in a smooth, lightly spiced creamy spinach sauce.", img: "demo-crops/aloo-palak.jpg" },
            { name: "Navratna Kurma", price: 340, desc: "Rich kurma made with nine mixed vegetables and dry fruits.", img: "demo-crops/navratna-kurma.jpg" },
            { name: "Matar Paneer", price: 320, desc: "Green peas and paneer in a spiced tomato-based gravy.", img: "demo-crops/matar-paneer.jpg" },
            { name: "Cashew Masala", price: 340, desc: "Roasted cashew nuts cooked in a creamy, aromatic curry.", img: "demo-crops/cashew-masala.jpg" },
            { name: "Mixed Vegetable", price: 300, desc: "Beans, cauliflower, and carrots in a classic spiced gravy.", img: "demo-crops/mixed-vegetable.jpg" },
            { name: "Paneer Bhurji", price: 340, desc: "Scrambled cottage cheese stir-fried with onions, tomatoes, and spices.", img: "demo-crops/paneer-bhurji.jpg" },
            { name: "Shahi Paneer", price: 340, desc: "Rich, creamy Mughlai-style paneer curry.", img: "demo-crops/shahi-paneer.jpg" },
            { name: "Dhal Fry", price: 260, desc: "Toor dal tempered with onions, tomatoes, spices, and herbs.", img: "demo-crops/dhal-fry.jpg" },
            { name: "Mushroom Masala", price: 320, desc: "Button mushrooms in a spiced onion-tomato Punjabi gravy.", img: "demo-crops/mushroom-masala.jpg" },
            { name: "Paneer Butter Masala", price: 280, desc: "Soft paneer dunked in a creamy, silky, buttery tomato curry.", img: "demo-crops/paneer-butter-masala.jpg" },
            { name: "Cashew Peas Masala", price: 340, desc: "Rich, textured curry of cashews and green peas.", img: "demo-crops/cashew-peas-masala.jpg" },
            { name: "Kadai Paneer", price: 320, desc: "Paneer and bell peppers cooked with freshly ground kadai spices.", img: "demo-crops/kadai-paneer.jpg" },
            { name: "Palak Paneer", price: 300, desc: "Paneer cubes in a smooth, spiced spinach gravy.", img: "demo-crops/palak-paneer.jpg" },
            { name: "Dhal Tadka", price: 280, desc: "Yellow lentils finished with an aromatic ghee tempering.", img: "demo-crops/dhal-tadka.jpg" },
            { name: "Malai Koftha", price: 320, desc: "Soft paneer-potato koftas in a creamy cashew gravy.", img: "demo-crops/malai-koftha.jpg" },
            { name: "Paneer Tikka Masala", price: 340, desc: "Grilled marinated paneer cooked in a rich tomato-butter-cashew gravy.", img: "demo-crops/paneer-tikka-masala.jpg" },
            { name: "Aloo Gobi Masala", price: 280, desc: "Potatoes and cauliflower in onion-tomato-bell pepper masala.", img: "demo-crops/aloo-gobi-masala.jpg" },
            { name: "Aloo Jeera Fry", price: 260, desc: "Vibrantly spiced cumin-tempered potatoes.", img: "demo-crops/aloo-jeera-fry.jpg" },
            { name: "Kadai Mushroom", price: 320, desc: "Mushrooms with onion-tomato base, bell peppers, and kadai masala.", img: "demo-crops/kadai-mushroom.jpg" },
            { name: "Kadai Mixed Vegetable", price: 300, desc: "Assorted veggies in a rich kadai spice and cream gravy.", img: "demo-crops/kadai-mixed-veg.jpg" }
          ]
        },
        {
          id: "sandwich-pizza",
          title: "Sandwich & Pizza",
          subtitle: "Freshly toasted cafe sandwiches & crispy cheese toast.",
          menuPage: "/menu-pages/page-9.jpg",
          items: [
            { name: "Vegetable Sandwich", price: 110, desc: "Freshly layered assorted garden vegetables between soft bread.", img: "demo-crops/veg-sandwich.jpg" },
            { name: "Cheese Sandwich", price: 120, desc: "Juicy sandwich layered with crisp veggies and melted cheese.", img: "demo-crops/cheese-sandwich.jpg" },
            { name: "Chilli Cheese Toast", price: 140, desc: "Toasted bread topped with melted cheese, chillies, and fresh veggies.", img: "demo-crops/chilli-cheese-toast.jpg" },
            { name: "Mixed Grilled Sandwich", price: 140, desc: "Golden grilled sandwich packed with spiced veggies and cheese.", img: "demo-crops/mixed-grilled-sandwich.jpg" }
          ]
        },
        {
          id: "traditional",
          title: "Traditional Items",
          subtitle: "Timing: 4:00 PM to 8:30 PM",
          menuPage: "/menu-pages/page-11.jpg",
          items: [
            { name: "Dhal Poli", price: 50, desc: "Rich chana dal-stuffed sweet flatbread.", img: "demo-crops/dhal-poli.jpg" },
            { name: "Bonda (2)", price: 55, desc: "Fried fluffy urad dal fritters with spices and coconut chunks.", img: "demo-crops/bonda.jpg" },
            { name: "Coconut Poli", price: 50, desc: "Sweet flatbread filled with aromatic jaggery and coconut.", img: "demo-crops/coconut-poli.jpg" },
            { name: "Kara Aappam", price: 55, desc: "Spiced bite-sized paniyaram with veggies, served with sambar and chutney.", img: "demo-crops/kara-aappam.jpg" },
            { name: "Kara Kozhukattai", price: 55, desc: "Steamed rice-flour dumplings tempered with Indian spices.", img: "demo-crops/kara-kozhukattai.jpg" },
            { name: "Sweet Aappam", price: 55, desc: "Soft sweet dumplings made with rice flour, jaggery, coconut, and cardamom.", img: "demo-crops/sweet-aappam.jpg" },
            { name: "Sweet Kozhukattai", price: 55, desc: "Steamed modak stuffed with sweetened dal and coconut.", img: "demo-crops/sweet-kozhukattai.jpg" },
            { name: "Aappam Coconut Milk", price: 90, desc: "Lacy soft hopper paired with sweetened coconut milk.", img: "demo-crops/aappam-coconut-milk.jpg" },
            { name: "Bajji (2)", price: 55, desc: "Crispy fritters made with raw banana, capsicum, onion, or potato.", img: "demo-crops/bajji.jpg" },
            { name: "Adai Aviyal", price: 125, desc: "Thick, protein-rich lentil pancake served with traditional aviyal curry.", img: "demo-crops/adai-aviyal.jpg" },
            { name: "Chola Poori", price: 135, desc: "Big fluffy fried bread served with spiced channa masala.", img: "demo-crops/chola-poori.jpg" }
          ]
        },
        {
          id: "chaats",
          title: "Chaats",
          subtitle: "Timing: 11:30 AM to 10:00 PM",
          menuPage: "/menu-pages/page-13.jpg",
          items: [
            { name: "Cutlet", price: 40, desc: "Crispy deep-fried patties of mashed potatoes, veggies, and spices.", img: "demo-crops/cutlet.jpg" },
            { name: "Aloo Tokiri", price: 120, desc: "Crispy potato basket filled with tangy chaat toppings.", img: "demo-crops/aloo-tokiri.jpg" },
            { name: "Samosa", price: 40, desc: "Crispy pastries filled with spiced potatoes and green peas.", img: "demo-crops/samosa.jpg" },
            { name: "Sev Poori", price: 120, desc: "Papdi topped with potatoes, moong, chutneys, onions, tomatoes, and sev.", img: "demo-crops/sev-poori.jpg" },
            { name: "Kachori", price: 40, desc: "Crispy puffed kachori with spicy moong lentil stuffing.", img: "demo-crops/kachori.jpg" },
            { name: "Dahi Poori", price: 120, desc: "Hollow puris stuffed with potatoes, sprouts, creamy curd, and tangy chutneys.", img: "demo-crops/dahi-poori.jpg" },
            { name: "Pani Poori", price: 80, desc: "Crispy puris filled with sprouts and chilled mint-flavoured water.", img: "demo-crops/pani-poori.jpg" },
            { name: "Chenna Samosa", price: 120, desc: "Crushed samosa topped with spiced chickpea gravy.", img: "demo-crops/chenna-samosa.jpg" },
            { name: "Dahi Pappadi Chat", price: 120, desc: "Crisp wafers topped with potatoes, moong, chutneys, and sweetened yogurt.", img: "demo-crops/dahi-pappadi-chat.jpg" },
            { name: "Dahi Bhel Poori", price: 120, desc: "Bhel poori finished with creamy dahi, tangy and spicy sauces.", img: "demo-crops/dahi-bhel-poori.jpg" },
            { name: "Masala Poori", price: 120, desc: "Piping-hot crushed puris with special masala, onions, and sev.", img: "demo-crops/masala-poori.jpg" },
            { name: "Pav Bhaji", price: 135, desc: "Soft buttery pav buns served with spicy mashed vegetable bhaji.", img: "demo-crops/pav-bhaji.jpg" },
            { name: "Bhel Poori", price: 120, desc: "Tangy and sweet puffed rice tossed with veggies, chutneys, and sev.", img: "demo-crops/bhel-poori.jpg" },
            { name: "Raj Kachori", price: 130, desc: "King-sized kachori filled with potatoes, sprouts, curd, and sev.", img: "demo-crops/raj-kachori.jpg" },
            { name: "Chenna Masala", price: 130, desc: "Spiced chickpeas simmered in tomato and Indian spice gravy.", img: "demo-crops/chenna-masala.jpg" },
            { name: "Cheese Pav Bhaji", price: 160, desc: "Buttery pav buns served with spicy bhaji topped with melted cheese.", img: "demo-crops/cheese-pav-bhaji.jpg" }
          ]
        },
        {
          id: "ice-creams",
          title: "Ice Creams & Milkshakes",
          subtitle: "Timing: 10:00 AM to 11:00 PM",
          menuPage: "/menu-pages/page-12.jpg",
          items: [
            { name: "Vanilla Ice Cream", price: 105, desc: "Rich, smooth, and creamy classic vanilla ice cream.", img: "demo-crops/vanilla-ice-cream.jpg" },
            { name: "Butter Scotch Ice Cream", price: 125, desc: "Creamy and crunchy frozen dessert flavoured with butterscotch.", img: "demo-crops/butter-scotch-ice-cream.jpg" },
            { name: "Strawberry Ice Cream", price: 105, desc: "Fruity pink frozen dessert flavoured with strawberry.", img: "demo-crops/strawberry-ice-cream.jpg" },
            { name: "Black Currant Ice Cream", price: 125, desc: "Rich textured frozen dessert with black currants.", img: "demo-crops/black-currant-ice-cream.jpg" },
            { name: "Mango Ice Cream", price: 105, desc: "Smooth frozen dessert flavoured with ripe mango.", img: "demo-crops/mango-ice-cream.jpg" },
            { name: "Icecream with Fruit Salad", price: 145, desc: "Fresh mixed fruit chunks served with creamy ice cream.", img: "demo-crops/fruit-salad-ice-cream.jpg" },
            { name: "Chocolate Ice Cream", price: 105, desc: "Ultra-rich chocolate frozen dessert.", img: "demo-crops/chocolate-ice-cream.jpg" },
            { name: "Pista Ice Cream", price: 115, desc: "Creamy ice cream loaded with finely chopped pistachios.", img: "demo-crops/pista-ice-cream.jpg" },
            { name: "Vanilla Milkshake", price: 135, desc: "Smooth vanilla ice cream, milk, and whipped cream.", img: "demo-crops/butter-scotch-milkshake.jpg" },
            { name: "Sweet Lassi", price: 125, desc: "Creamy, sweetened, and chilled yogurt beverage.", img: "demo-crops/butter-scotch-milkshake.jpg" },
            { name: "Mango Milkshake", price: 145, desc: "Thick milkshake blended with fresh ripe mangoes.", img: "demo-crops/mango-juice.jpg" },
            { name: "Spl. Falooda", price: 205, desc: "Thickened milk dessert with chilled vermicelli and rose syrup.", img: "demo-crops/spl-falooda.jpg" },
            { name: "Chocolate Milkshake", price: 145, desc: "Rich, creamy chocolate milkshake.", img: "demo-crops/chocolate-milkshake.jpg" },
            { name: "Strawberry Milkshake", price: 145, desc: "Fruity, chilled strawberry milkshake.", img: "demo-crops/strawberry-milkshake.jpg" },
            { name: "Pista Milkshake", price: 165, desc: "Creamy pistachio milkshake.", img: "demo-crops/pista-milkshake.jpg" },
            { name: "Butter Scotch Milkshake", price: 165, desc: "Rich butterscotch milkshake.", img: "demo-crops/butter-scotch-milkshake.jpg" }
          ]
        },
        {
          id: "fresh-juice",
          title: "Fresh Juice",
          subtitle: "Freshly pressed seasonal fruit juices & limeades.",
          menuPage: "/menu-pages/page-14.jpg",
          items: [
            { name: "Sweet Lime", price: 105, desc: "Refreshing sweet limeade sweetened to taste.", img: "demo-crops/sweet-lime-juice.jpg" },
            { name: "Apple", price: 135, desc: "Freshly pressed apple juice.", img: "demo-crops/apple-juice.jpg" },
            { name: "Pineapple", price: 105, desc: "Nutrient-rich fresh pineapple juice.", img: "demo-crops/pineapple-juice.jpg" },
            { name: "Fresh Lime", price: 80, desc: "Zesty fresh limeade.", img: "demo-crops/fresh-lime-juice.jpg" },
            { name: "Orange (Seasonal)", price: 115, desc: "Freshly squeezed seasonal orange juice.", img: "demo-crops/orange-juice.jpg" },
            { name: "Musk Melon", price: 100, desc: "Chilled seasonal musk melon juice.", img: "demo-crops/musk-melon-juice.jpg" },
            { name: "Grapes", price: 100, desc: "Freshly pressed grape juice.", img: "demo-crops/grapes-juice.jpg" },
            { name: "Water Melon", price: 100, desc: "Cool, hydrating fresh watermelon juice.", img: "demo-crops/water-melon-juice.jpg" },
            { name: "Mango", price: 105, desc: "Rich seasonal mango juice.", img: "demo-crops/mango-juice.jpg" }
          ]
        }
      ];

      const section = document.createElement("section");
      section.id = "full-menu-section";
      section.className = "full-menu-section";

      const renderCategories = (activeId) => {
        const catsToShow = activeId === "all" ? FULL_MENU : FULL_MENU.filter((c) => c.id === activeId);
        return catsToShow
          .map(
            (cat) => `
            <div class="menu-cat-block" data-cat="${cat.id}">
              <div class="menu-cat-header-bar">
                <div class="menu-cat-title-row">
                  <h3>${cat.title}</h3>
                  <p>${cat.subtitle}</p>
                </div>
              </div>
              <div class="full-menu-grid">
                ${cat.items
                  .map(
                    (item, idx) => `
                  <article class="full-menu-card">
                    <div>
                      <div class="full-menu-card-img">
                        <img src="${item.img}" alt="${item.name}" loading="lazy">
                        <span class="full-menu-price-pill">₹${item.price}</span>
                      </div>
                      <div class="full-menu-card-body">
                        <h4>${item.name}</h4>
                        <p>${item.desc}</p>
                      </div>
                    </div>
                    <div class="full-menu-card-footer">
                      <button type="button" class="full-menu-add-btn" data-cat-id="${cat.id}" data-item-idx="${idx}">
                        Add to basket · ₹${item.price}
                      </button>
                    </div>
                  </article>
                `
                  )
                  .join("")}
              </div>
            </div>
          `
          )
          .join("");
      };

      const totalCount = FULL_MENU.reduce((s, c) => s + c.items.length, 0);
      section.innerHTML = `
        <div class="full-menu-header">
          <span class="eyebrow">Fresh off the tawa · Served hot all day</span>
          <h2>OUR FULL <span class="tomato-text">TIFFIN MENU.</span></h2>
        </div>
        <div class="menu-cat-tabs" role="tablist" aria-label="Menu categories">
          <button type="button" class="menu-cat-tab is-active" data-tab="all">All (${totalCount})</button>
          ${FULL_MENU.map((c) => `<button type="button" class="menu-cat-tab" data-tab="${c.id}">${c.title} (${c.items.length})</button>`).join("")}
        </div>
        <div id="full-menu-categories">${renderCategories("all")}</div>
      `;

      recipesMain.appendChild(section);

      const catContainer = document.getElementById("full-menu-categories");
      const bindAddButtons = () => {
        catContainer.querySelectorAll(".full-menu-add-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const cat = FULL_MENU.find((c) => c.id === btn.dataset.catId);
            const item = cat && cat.items[Number(btn.dataset.itemIdx)];
            if (!item || !window.CAFE_CART) return;
            window.CAFE_CART.add({
              id: `${cat.id}-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
              title: item.name,
              price: item.price,
              meta: cat.title,
              image: item.img
            });
            const orig = btn.textContent;
            btn.textContent = "Added to basket ✓";
            btn.classList.add("is-added");
            setTimeout(() => {
              btn.textContent = orig;
              btn.classList.remove("is-added");
            }, 1100);
          });
        });
      };

      section.querySelectorAll(".menu-cat-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          section.querySelectorAll(".menu-cat-tab").forEach((t) => t.classList.remove("is-active"));
          tab.classList.add("is-active");
          catContainer.innerHTML = renderCategories(tab.dataset.tab);
          bindAddButtons();
        });
      });

      bindAddButtons();

      // Live autocomplete dropdown on #recipe-search across all 200+ dishes
      const searchInput = document.getElementById("recipe-search");
      const searchBox = searchInput && searchInput.closest(".search-box");
      if (searchInput && searchBox) {
        const acList = document.createElement("div");
        acList.className = "search-autocomplete";
        acList.setAttribute("role", "listbox");
        searchBox.appendChild(acList);

        const allDishes = [];
        FULL_MENU.forEach((cat) => {
          cat.items.forEach((item) => {
            allDishes.push({ name: item.name, catId: cat.id, catTitle: cat.title, price: `₹${item.price}` });
          });
        });

        const renderSuggestions = (q) => {
          const query = q.trim().toLowerCase();
          if (!query) {
            acList.classList.remove("is-open");
            acList.innerHTML = "";
            return;
          }
          const startsWith = [];
          const wordStarts = [];
          const contains = [];

          allDishes.forEach((d) => {
            const lower = d.name.toLowerCase();
            if (lower.startsWith(query)) startsWith.push(d);
            else if (lower.split(/\s+/).some((w) => w.startsWith(query))) wordStarts.push(d);
            else if (lower.includes(query)) contains.push(d);
          });

          const matches = [...startsWith, ...wordStarts, ...contains].slice(0, 14);
          if (matches.length === 0) {
            acList.classList.remove("is-open");
            acList.innerHTML = "";
            return;
          }

          acList.innerHTML = matches
            .map(
              (m) => `
              <button type="button" class="search-ac-item" data-name="${m.name}" data-cat="${m.catId}">
                <span class="search-ac-name">${m.name}</span>
                <span class="search-ac-meta">${m.catTitle} · ${m.price}</span>
              </button>
            `
            )
            .join("");
          acList.classList.add("is-open");

          acList.querySelectorAll(".search-ac-item").forEach((btn) => {
            btn.addEventListener("click", () => {
              searchInput.value = btn.dataset.name;
              acList.classList.remove("is-open");
              const targetTab = section.querySelector(`.menu-cat-tab[data-tab="${btn.dataset.cat}"]`);
              if (targetTab) targetTab.click();
              section.scrollIntoView({ behavior: "smooth", block: "start" });
            });
          });
        };

        searchInput.addEventListener("input", () => renderSuggestions(searchInput.value));
        searchInput.addEventListener("focus", () => {
          if (searchInput.value.trim()) renderSuggestions(searchInput.value);
        });
        document.addEventListener("click", (e) => {
          if (!searchBox.contains(e.target)) acList.classList.remove("is-open");
        });
        searchInput.addEventListener("keydown", (e) => {
          if (e.key === "Escape") acList.classList.remove("is-open");
        });
      }
    }
  }, 0);
});
