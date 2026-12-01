/* اسکریپت سایت تولیدشده: منوی موبایل، حالت تیره، فیلتر، جستجو، سبد نمایشی و فرم‌های راهنما
   این اسکریپت بدون هیچ سرویس خارجی کار می‌کند. */

export const SITE_SCRIPT = `(function () {
  "use strict";
  var doc = document;

  /* منوی موبایل — drawer */
  var menuToggle = doc.querySelector("[data-menu-toggle]");
  var drawer = doc.querySelector("[data-nav-drawer]");
  function openDrawer() {
    if (!drawer) return;
    drawer.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add("open"); });
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "true");
    doc.body.classList.add("nav-open");
    var first = drawer.querySelector(".nav-close, .nav-list a");
    if (first) try { first.focus(); } catch (e) {}
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    doc.body.classList.remove("nav-open");
    setTimeout(function () { if (drawer && !drawer.classList.contains("open")) drawer.hidden = true; }, 300);
    if (menuToggle) try { menuToggle.focus(); } catch (e) {}
  }
  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      if (drawer && drawer.classList.contains("open")) closeDrawer();
      else openDrawer();
    });
  }
  if (drawer) {
    drawer.addEventListener("click", function (event) {
      if (event.target.closest("[data-nav-close]")) { closeDrawer(); return; }
      if (event.target.closest(".nav-list a")) { closeDrawer(); }
    });
    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawer.classList.contains("open")) closeDrawer();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 700 && drawer.classList.contains("open")) closeDrawer();
    });
  }

  /* حالت تیره/روشن */
  var themeBtn = doc.querySelector("[data-theme-toggle]");
  var THEME_KEY = "qadam-theme";
  try {
    if (localStorage.getItem(THEME_KEY) === "dark") doc.body.classList.add("theme-dark");
  } catch (error) {}
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var dark = doc.body.classList.toggle("theme-dark");
      try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (error) {}
    });
  }

  /* فیلتر محصولات */
  var filterButtons = doc.querySelectorAll("[data-filter]");
  var filterList = doc.querySelector("[data-filter-list]");
  function applyFilters() {
    if (!filterList) return;
    var active = doc.querySelector("[data-filter].on");
    var value = active ? active.getAttribute("data-filter") : "*";
    var queryEl = doc.querySelector("[data-search]");
    var query = queryEl ? queryEl.value.trim() : "";
    var shown = 0;
    var items = filterList.querySelectorAll("[data-filter-item]");
    for (var i = 0; i < items.length; i += 1) {
      var item = items[i];
      var cat = item.getAttribute("data-category") || "";
      var text = (item.getAttribute("data-text") || "").toLowerCase();
      var okCat = value === "*" || cat === value;
      var okText = !query || text.indexOf(query.toLowerCase()) !== -1;
      var show = okCat && okText;
      item.classList.toggle("is-hidden", !show);
      if (show) shown += 1;
    }
    var counter = doc.querySelector("[data-search-count]");
    if (counter) counter.textContent = query ? shown + " نتیجه" : "";
  }
  for (var f = 0; f < filterButtons.length; f += 1) {
    filterButtons[f].addEventListener("click", function () {
      for (var j = 0; j < filterButtons.length; j += 1) filterButtons[j].classList.remove("on");
      this.classList.add("on");
      applyFilters();
    });
  }

  /* جستجو در فهرست محصولات/مطالب */
  var searchInput = doc.querySelector("[data-search]");
  if (searchInput) searchInput.addEventListener("input", applyFilters);

  /* سبد خرید نمایشی */
  var cart = [];
  var panel = doc.querySelector("[data-cart-panel]");
  var list = doc.querySelector("[data-cart-list]");
  var countEl = doc.querySelector("[data-cart-count]");
  function faNum(n) { return String(n).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; }); }
  function renderCart() {
    if (countEl) countEl.textContent = faNum(cart.length);
    if (!list) return;
    list.innerHTML = cart.length
      ? cart.map(function (name) { return "<li><span>" + name + "</span><span>×</span></li>"; }).join("")
      : "<li>سبد خالی است</li>";
  }
  function esc(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  doc.addEventListener("click", function (event) {
    var add = event.target.closest("[data-add-cart]");
    if (add) {
      cart.push(add.getAttribute("data-name") || "محصول");
      renderCart();
      if (panel) panel.hidden = false;
      return;
    }
    if (event.target.closest("[data-cart-open]")) { if (panel) panel.hidden = !panel.hidden; return; }
    if (event.target.closest("[data-cart-close]")) { if (panel) panel.hidden = true; return; }
    if (event.target.closest("[data-cart-checkout]")) {
      alert("این سبد خرید نمایشی است. برای پرداخت آنلاین به درگاه پرداخت نیاز دارید.");
    }
  });

  /* فرم‌های نمایشی */
  doc.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form.matches("[data-demo-form]")) return;
    event.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var msg = form.querySelector("[data-form-msg]");
    if (msg) {
      msg.textContent = "اطلاعات ثبت شد (نمایشی). برای ارسال واقعی، فرم را به سرویس فرم یا ایمیل وصل کنید.";
      msg.style.color = "var(--p)";
    }
    form.reset();
  });

  /* مسیریابی نسخهٔ تک‌فایل: نمایش یک صفحه بر اساس hash */
  var views = doc.querySelectorAll("[data-view]");
  if (views.length) {
    function route() {
      var key = (location.hash || "").replace("#page-", "").replace("#", "") || "home";
      var found = false;
      for (var i = 0; i < views.length; i += 1) {
        var on = views[i].getAttribute("data-view") === key;
        views[i].classList.toggle("is-hidden", !on);
        if (on) found = true;
      }
      if (!found) {
        for (var k = 0; k < views.length; k += 1) {
          var home = views[k].getAttribute("data-view") === "home";
          views[k].classList.toggle("is-hidden", !home);
        }
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    window.addEventListener("hashchange", route);
    route();
  }

  /* ورود نرم بخش‌ها با اسکرول (سبک انیمیشن هر قالب در CSS تعیین می‌شود) */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var targets = doc.querySelectorAll(".sec, .stats-band, .cta-band, .newsletter, .page-hero .wrap");
  if (!reduce && "IntersectionObserver" in window && targets.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.06 }
    );
    for (var t = 0; t < targets.length; t += 1) {
      var section = targets[t];
      section.setAttribute("data-reveal", "");
      section.style.setProperty("--rd", Math.min(t, 6) * 70 + "ms");
      observer.observe(section);
    }
  }
})();
`;
