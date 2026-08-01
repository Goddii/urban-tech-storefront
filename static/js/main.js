/* Urban Fit - vanilla JS (no dependencies) */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- Image fallback (broken CDN -> picsum) ---------- */
  window.imgFallback = function (img) {
    var src = img && img.src ? img.src : "";
    if (src.indexOf("picsum.photos") !== -1) return;
    var seed = (img.alt || "urbanfit").toLowerCase().replace(/\s+/g, "-");
    img.onerror = null;
    img.src =
      "https://picsum.photos/seed/" + seed + "/900/900" +
      (img.parentElement && img.parentElement.classList.contains("aspect-[3/4]")
        ? "?gravity=center"
        : "");
  };

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  window.showToast = function (message, linkHref, linkText) {
    if (!toastEl) return;
    toastEl.innerHTML = "";
    var text = document.createElement("span");
    text.textContent = message;
    toastEl.appendChild(text);
    if (linkHref && linkText) {
      var link = document.createElement("a");
      link.href = linkHref;
      link.textContent = linkText;
      toastEl.appendChild(link);
    }
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  };

  /* ---------- Cart count badge ---------- */
  function setCartCount(n) {
    var badge = document.getElementById("cart-count");
    if (!badge) return;
    badge.textContent = n;
    badge.hidden = n <= 0;
    badge.style.animation = "none";
    // nudge
    void badge.offsetWidth;
    badge.style.animation = "pop 0.35s var(--ease-out)";
  }

  /* ---------- Mobile menu ---------- */
  var menu = document.getElementById("mobile-menu");
  var overlay = document.querySelector("[data-menu-overlay]");
  var menuOpenBtn = document.querySelector("[data-menu-open]");
  var menuCloseBtn = document.querySelector("[data-menu-close]");

  function openMenu() {
    if (!menu || !overlay) return;
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    overlay.classList.remove("hidden");
    document.body.classList.add("menu-locked");
    menuOpenBtn && menuOpenBtn.setAttribute("aria-expanded", "true");
    menuCloseBtn && menuCloseBtn.focus();
  }
  function closeMenu() {
    if (!menu || !overlay) return;
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    overlay.classList.add("hidden");
    document.body.classList.remove("menu-locked");
    menuOpenBtn && menuOpenBtn.setAttribute("aria-expanded", "false");
  }
  menuOpenBtn && menuOpenBtn.addEventListener("click", openMenu);
  menuCloseBtn && menuCloseBtn.addEventListener("click", closeMenu);
  overlay && overlay.addEventListener("click", closeMenu);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeMenu();
      closeSearch();
    }
  });

  /* ---------- Search overlay ---------- */
  var searchBar = document.getElementById("search-bar");
  var searchOpenBtn = document.querySelector("[data-search-open]");
  var searchCloseBtn = document.querySelector("[data-search-close]");

  function openSearch() {
    if (!searchBar) return;
    searchBar.classList.remove("hidden");
    searchOpenBtn && searchOpenBtn.setAttribute("aria-expanded", "true");
    var input = document.getElementById("nav-q");
    input && input.focus();
  }
  function closeSearch() {
    if (!searchBar) return;
    searchBar.classList.add("hidden");
    searchOpenBtn && searchOpenBtn.setAttribute("aria-expanded", "false");
  }
  searchOpenBtn && searchOpenBtn.addEventListener("click", openSearch);
  searchCloseBtn && searchCloseBtn.addEventListener("click", closeSearch);

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Quick add (fetch) ---------- */
  document.querySelectorAll("[data-quick-add]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var slug = btn.dataset.slug;
      var size = btn.dataset.size || "One Size";
      btn.disabled = true;
      fetch(window.URBAN.addUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: slug, size: size, qty: 1 }),
      })
        .then(function (res) {
          return res.json().then(function (data) {
            if (!res.ok) throw new Error(data.error || "Request failed");
            return data;
          });
        })
        .then(function (data) {
          setCartCount(data.count);
          showToast("Added To Bag", window.URBAN.cartUrl, "View Bag");
        })
        .catch(function () {
          showToast("Could not add item. Try again.");
        })
        .finally(function () {
          btn.disabled = false;
        });
    });
  });

  /* ---------- Product page: gallery ---------- */
  var mainImg = document.getElementById("gallery-main");
  document.querySelectorAll("[data-thumb]").forEach(function (thumb) {
    thumb.addEventListener("click", function () {
      mainImg.src = thumb.dataset.src;
      document
        .querySelectorAll("[data-thumb]")
        .forEach(function (t) { t.classList.remove("thumb-active"); });
      thumb.classList.add("thumb-active");
    });
  });

  /* ---------- Product page: size selector ---------- */
  var sizeGroup = document.querySelector("[data-size-group]");
  var selectedSizeInput = document.getElementById("selected-size");
  var sizeError = document.getElementById("size-error");

  if (sizeGroup) {
    sizeGroup.querySelectorAll("[data-size]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        sizeGroup
          .querySelectorAll("[data-size]")
          .forEach(function (b) {
            b.classList.remove("is-selected");
            b.setAttribute("aria-checked", "false");
          });
        btn.classList.add("is-selected");
        btn.setAttribute("aria-checked", "true");
        selectedSizeInput.value = btn.dataset.size;
        sizeError && sizeError.classList.add("hidden");
      });
    });

    document.querySelector("[data-add-form]").addEventListener("submit", function (e) {
      if (!selectedSizeInput.value) {
        e.preventDefault();
        sizeError && sizeError.classList.remove("hidden");
        sizeGroup.querySelector("[data-size]").focus();
      }
    });
  }

  /* ---------- Product page: qty stepper ---------- */
  var qtyInput = document.getElementById("qty");
  var qtyMinus = document.querySelector("[data-qty-minus]");
  var qtyPlus = document.querySelector("[data-qty-plus]");
  if (qtyInput && qtyMinus && qtyPlus) {
    qtyMinus.addEventListener("click", function () {
      var v = parseInt(qtyInput.value, 10) || 1;
      qtyInput.value = Math.max(1, v - 1);
    });
    qtyPlus.addEventListener("click", function () {
      var v = parseInt(qtyInput.value, 10) || 1;
      qtyInput.value = Math.min(99, v + 1);
    });
  }

  /* ---------- Shop: sort auto-submit ---------- */
  var sortSelect = document.querySelector("[data-sort-select]");
  var sortForm = document.querySelector("[data-sort-form]");
  if (sortSelect && sortForm) {
    sortSelect.addEventListener("change", function () {
      sortForm.submit();
    });
  }

  /* ---------- Footer newsletter (demo) ---------- */
  document.querySelectorAll("[data-newsletter]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      showToast("You're on the list. Welcome.");
      form.reset();
    });
  });
})();
