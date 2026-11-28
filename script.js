// K's Grills: WhatsApp number (international format, digits only, no "+")
const WHATSAPP = "234XXXXXXXXXX";

const DEFAULT_MSG = "Hi K's Grills, I'd like to order.";
const waLink = (msg = DEFAULT_MSG) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
const itemMsg = (name) => `Hi K's Grills, I'd like to order the ${name}.`;

document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const MENU = (window.KS && window.KS.MENU) || [];

  /* ---------- WhatsApp links ---------- */
  $$("[data-wa]").forEach((a) => {
    a.href = waLink(a.dataset.wa || DEFAULT_MSG);
  });

  /* ---------- Image placeholders ----------
     If a photo is missing, hide it and let the smoky placeholder
     (with the dish name) show. Drop the .jpg into /assets to replace it. */
  const markMissing = (img) => {
    const media = img.closest(".media");
    if (media) media.classList.add("is-missing");
    else img.classList.add("is-broken");
  };
  $$("img").forEach((img) => {
    if (img.id === "modal-img" || img.id === "lightbox-img") return;
    if (img.complete && img.naturalWidth === 0) markMissing(img);
    img.addEventListener("error", () => markMissing(img));
  });

  /* Load an image into a dialog's media frame, falling back to placeholder */
  const setDialogImage = (img, src, alt, label) => {
    const media = img.closest(".media");
    media.dataset.label = label;
    media.classList.remove("is-missing");
    img.onerror = () => media.classList.add("is-missing");
    img.alt = alt;
    img.src = src;
  };

  /* ---------- Nav: mobile toggle ---------- */
  const header = $(".site-header");
  const toggle = $(".nav-toggle");
  const menu = $("#nav-menu");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () =>
    setMenu(toggle.getAttribute("aria-expanded") !== "true")
  );
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia("(min-width: 1024px)").addEventListener("change", () => setMenu(false));

  /* ---------- Nav: solid + compact after 60px of scroll ---------- */
  let ticking = false;
  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 60);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateHeader); }
  }, { passive: true });
  updateHeader();

  /* ---------- Nav: highlight the section in view ---------- */
  const sectionLinks = $$('.nav-links a[href^="#"]');
  if (sectionLinks.length && "IntersectionObserver" in window) {
    const byId = new Map(sectionLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const setActive = (id) => {
      sectionLinks.forEach((a) => {
        const on = a === byId.get(id);
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    };
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
    const hero = $(".hero");
    if (hero) spy.observe(hero); // hero in view → nothing highlighted
  }

  /* ---------- Hero effects: pause when off-screen ---------- */
  const heroEl = $(".hero");
  if (heroEl && $(".hero-fx") && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      heroEl.classList.toggle("is-offscreen", !entry.isIntersecting);
    }).observe(heroEl);
  }

  /* ---------- Accessible dialog helper ---------- */
  const FOCUSABLE =
    'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';
  const pageRegions = [header, $("main"), $(".site-footer"), $(".skip-link")];

  function createDialog(el, { onKey } = {}) {
    let returnTo = null;

    const focusables = () =>
      $$(FOCUSABLE, el).filter((n) => n.offsetParent !== null || n === document.activeElement);

    function onKeydown(e) {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key === "Tab") {
        const items = focusables();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        return;
      }
      if (onKey) onKey(e);
    }

    function open(trigger) {
      returnTo = trigger || document.activeElement;
      setMenu(false);
      el.classList.add("is-open");
      document.documentElement.classList.add("no-scroll");
      pageRegions.forEach((r) => r && (r.inert = true));
      document.addEventListener("keydown", onKeydown);
      const closeBtn = $(".dialog-close", el);
      (closeBtn || focusables()[0]).focus();
    }

    function close() {
      el.classList.remove("is-open");
      document.documentElement.classList.remove("no-scroll");
      pageRegions.forEach((r) => r && (r.inert = false));
      document.removeEventListener("keydown", onKeydown);
      if (returnTo && returnTo.isConnected) returnTo.focus({ preventScroll: true });
    }

    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) close();
    });

    return { open, close };
  }

  /* ---------- Menu: modal ---------- */
  const grid = $("#menu-grid");
  const modalEl = $("#item-modal");
  if (grid && modalEl) {
    const modal = createDialog(modalEl);
    const modalImg = $("#modal-img");
    const modalTitle = $("#modal-title");
    const modalDesc = $("#modal-desc");
    const modalOrder = $("#modal-order");
    const bySlug = new Map(MENU.map((i) => [i.slug, i]));

    grid.addEventListener("click", (e) => {
      const card = e.target.closest(".menu-card");
      if (!card) return;
      const item = bySlug.get(card.dataset.slug);
      if (!item) return;
      setDialogImage(modalImg, window.KS.imgSrc(item.slug), item.alt || item.name, item.name);
      modalTitle.textContent = item.name;
      modalDesc.textContent = item.desc;
      modalOrder.href = waLink(itemMsg(item.name));
      modalOrder.setAttribute("aria-label", `Order ${item.name} on WhatsApp`);
      modal.open(card);
    });

    /* Tap feedback on touch: lift + zoom + glow while pressed */
    grid.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "touch") return;
      const card = e.target.closest(".menu-card");
      if (!card) return;
      card.classList.add("is-pressed");
      const release = () => {
        setTimeout(() => card.classList.remove("is-pressed"), 180);
        card.removeEventListener("pointerup", release);
        card.removeEventListener("pointercancel", release);
        card.removeEventListener("pointerleave", release);
      };
      card.addEventListener("pointerup", release);
      card.addEventListener("pointercancel", release);
      card.addEventListener("pointerleave", release);
    });

    /* ---------- Menu: search ----------
       Empty query → the page's default set (featured on home, all on menu.html).
       Any query → matches across ALL menu items, by name. */
    const search = $("#menu-search");
    const empty = $("#menu-empty");
    const status = $("#menu-status");
    const baseItems = grid.dataset.mode === "featured" ? MENU.filter((i) => i.featured) : MENU;
    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
    let lastQuery = "";

    if (search) {
      search.addEventListener("input", () => {
        const q = norm(search.value);
        if (q === lastQuery) return;
        lastQuery = q;
        const words = q.split(/\s+/).filter(Boolean);
        const items = words.length
          ? MENU.filter((i) => words.every((w) => norm(i.name).includes(w)))
          : baseItems;
        window.KS.buildCards(grid, items);
        empty.hidden = items.length > 0;
        status.textContent = !words.length
          ? ""
          : items.length
            ? `${items.length} dish${items.length === 1 ? "" : "es"} found`
            : "No dishes found. Try another word.";
      });
    }
  }

  /* ---------- Gallery lightbox ---------- */
  const galleryItems = $$(".gallery-item");
  const lightboxEl = $("#lightbox");
  if (galleryItems.length && lightboxEl) {
    const lbImg = $("#lightbox-img");
    const lbCaption = $("#lightbox-caption");
    let lbIndex = 0;

    const showPhoto = (i) => {
      lbIndex = (i + galleryItems.length) % galleryItems.length;
      const img = $("img", galleryItems[lbIndex]);
      setDialogImage(lbImg, img.getAttribute("src"), img.alt, `Photo ${lbIndex + 1}`);
      lbCaption.textContent = `${img.alt} (${lbIndex + 1} of ${galleryItems.length})`;
    };

    const lightbox = createDialog(lightboxEl, {
      onKey(e) {
        if (e.key === "ArrowRight") showPhoto(lbIndex + 1);
        if (e.key === "ArrowLeft") showPhoto(lbIndex - 1);
      },
    });

    galleryItems.forEach((btn, i) => {
      btn.setAttribute("aria-label", `View larger: ${$("img", btn).alt}`);
      btn.addEventListener("click", () => { showPhoto(i); lightbox.open(btn); });
    });
    $(".lightbox-prev").addEventListener("click", () => showPhoto(lbIndex - 1));
    $(".lightbox-next").addEventListener("click", () => showPhoto(lbIndex + 1));
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  }
});
