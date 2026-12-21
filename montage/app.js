/* ==========================================================================
   Site 1: Montage · Titanium Pro
   Читает window.SITE_CONFIG из ./pricing-config.js
   ========================================================================== */

(function () {
  "use strict";

  const CFG = window.SITE_CONFIG;
  if (!CFG) return;
  const CAT = CFG.category;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const params = new URLSearchParams(window.location.search);
  const initialClient = (params.get("client") || "").trim().slice(0, 40);
  const shouldOpenShare = params.get("share") === "1";

  const state = {
    billingMode: "single",
    calc: {
      tierId: (CAT.tiers.find((t) => t.popular) || CAT.tiers[0]).id,
      qty: CAT.calculator.defaultQty,
      note: ""
    },
    lastTotalRendered: null
  };

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const formatNumber = (n) => Math.round(n).toLocaleString("ru-RU");
  const formatRub = (n) => formatNumber(n) + " ₽";

  function pluralize(count, forms) {
    const m10 = count % 10;
    const m100 = count % 100;
    if (m10 === 1 && m100 !== 11) return forms[0];
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1];
    return forms[2];
  }

  function buildTgUrl(text) {
    const base = CFG.contacts.telegramUrl;
    return text ? `${base}?text=${encodeURIComponent(text)}` : base;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { toast.hidden = true; }, 2400);
  }

  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(okMsg);
    } catch {
      showToast("Не удалось скопировать");
    }
  }

  /* ===================== ODOMETER (guards \u00a0/\u202f) ===================== */
  function renderOdometer(target, numValue, animate) {
    if (!target) return;
    target.innerHTML = "";
    formatNumber(numValue).split("").forEach((ch) => {
      if (!/^[0-9]$/.test(ch)) {
        const sp = document.createElement("span");
        sp.style.width = "0.24em";
        sp.innerHTML = "&nbsp;";
        target.appendChild(sp);
        return;
      }
      const digit = parseInt(ch, 10);
      const col = el("span", "odo-col");
      const strip = el("span", "odo-strip");
      for (let d = 0; d <= 9; d++) strip.appendChild(el("span", "", String(d)));
      const endOffset = `translateY(-${digit * 1.12}em)`;
      if (animate && !prefersReducedMotion) {
        strip.style.transform = "translateY(0em)";
        col.appendChild(strip);
        target.appendChild(col);
        requestAnimationFrame(() => requestAnimationFrame(() => { strip.style.transform = endOffset; }));
      } else {
        strip.style.transform = endOffset;
        col.appendChild(strip);
        target.appendChild(col);
      }
    });
  }

  function bindSpotlight(node) {
    if (!node || !window.matchMedia("(hover: hover)").matches) return;
    node.classList.add("spotlight-surface");
    node.addEventListener("pointermove", (e) => {
      const r = node.getBoundingClientRect();
      node.style.setProperty("--mx", e.clientX - r.left + "px");
      node.style.setProperty("--my", e.clientY - r.top + "px");
    });
  }

  function initMagneticButtons() {
    if (prefersReducedMotion || !window.matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${clamp((e.clientX - r.left - r.width / 2) * 0.2, -6, 6)}px, ${clamp((e.clientY - r.top - r.height / 2) * 0.28, -5, 5)}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }

  function initFloatingNav() {
    const nav = document.getElementById("header-nav");
    const thumb = document.getElementById("nav-sliding-thumb");
    if (!nav || !thumb) return;
    const links = Array.from(nav.querySelectorAll("a"));
    const moveThumb = (link) => {
      if (!link || nav.offsetParent === null) return;
      thumb.style.width = link.offsetWidth + "px";
      thumb.style.transform = `translateX(${link.offsetLeft - 3}px)`;
      thumb.style.opacity = "1";
    };
    const setActive = (link) => {
      links.forEach((a) => a.classList.toggle("is-active", a === link));
      moveThumb(link);
    };
    links.forEach((a) => a.addEventListener("click", () => setActive(a)));
    requestAnimationFrame(() => moveThumb(links[0]));
    window.addEventListener("resize", () => moveThumb(links.find((a) => a.classList.contains("is-active")) || links[0]));

    if ("IntersectionObserver" in window) {
      const secMap = new Map();
      links.forEach((a) => {
        const sec = document.getElementById((a.getAttribute("href") || "").replace("#", ""));
        if (sec) secMap.set(sec, a);
      });
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting && secMap.get(en.target)) setActive(secMap.get(en.target)); });
      }, { rootMargin: "-35% 0px -55% 0px", threshold: 0.05 });
      secMap.forEach((_, sec) => io.observe(sec));
    }
  }

  /* ===================== TITANIUM HORIZON SHADER ===================== */
  function initHeroShader() {
    const canvas = document.getElementById("hero-shader-canvas");
    const hero = document.getElementById("top");
    if (!canvas || !hero) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let t = 0, mx = 0.55, my = 0.42, tx = 0.55, ty = 0.42, isVisible = true, rafId = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, hero.clientWidth * dpr);
      canvas.height = Math.max(1, hero.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      tx = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
      ty = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
    });

    const draw = () => {
      const w = hero.clientWidth, h = hero.clientHeight;
      if (!prefersReducedMotion) t += 0.008;
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, w, h);

      const cx = w * (0.28 + mx * 0.44);
      const cy = h * (0.94 + (my - 0.5) * 0.14);
      const g1 = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(w, h) * 0.78);
      g1.addColorStop(0, "rgba(216, 199, 178, 0.25)");
      g1.addColorStop(0.28, "rgba(255, 255, 255, 0.09)");
      g1.addColorStop(0.6, "rgba(24, 22, 20, 0.03)");
      g1.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * (0.78 + Math.sin(t * 0.7) * 0.04), h * 0.18, 10, w * 0.78, h * 0.18, Math.max(w, h) * 0.52);
      g2.addColorStop(0, "rgba(255, 255, 255, 0.055)");
      g2.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 1.18, w * 0.72, h * 0.48 + Math.sin(t) * 6, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(216, 199, 178, 0.44)";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "rgba(216, 199, 178, 0.6)";
      ctx.shadowBlur = 26;
      ctx.stroke();
      ctx.restore();
    };

    const loop = () => {
      if (!isVisible) { rafId = null; return; }
      draw();
      if (!prefersReducedMotion) rafId = requestAnimationFrame(loop);
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && rafId === null) loop();
      }, { threshold: 0.01 }).observe(hero);
    }
    draw();
    if (!prefersReducedMotion) rafId = requestAnimationFrame(loop);
  }

  function initScrollReveal() {
    const blocks = document.querySelectorAll("[data-reveal]");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      blocks.forEach((b) => b.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.06, rootMargin: "0px 0px -40px 0px" });
    blocks.forEach((b) => io.observe(b));
  }

  function renderContacts() {
    const { telegramHandle, telegramUrl, instagramHandle, instagramUrl } = CFG.contacts;
    ["header-tg-link", "header-cta", "hero-tg-btn", "cta-tg-btn", "footer-tg"].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.href = telegramUrl;
    });
    ["header-ig-link", "hero-ig-btn", "summary-ig-link", "cta-ig-btn", "footer-ig"].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.href = instagramUrl;
    });
    const setText = (id, v) => { const n = document.getElementById(id); if (n) n.textContent = v; };
    setText("header-tg-handle", telegramHandle);
    setText("header-ig-handle", instagramHandle);
    setText("cta-tg-label", `Telegram ${telegramHandle}`);
    setText("cta-ig-label", `Instagram ${instagramHandle}`);
    setText("footer-tg", `Telegram: ${telegramHandle}`);
    setText("footer-ig", `Instagram: ${instagramHandle}`);

    if (initialClient) {
      const banner = document.getElementById("personal-banner");
      const text = document.getElementById("personal-banner-text");
      if (banner && text) {
        text.textContent = `Персональное предложение · ${initialClient}`;
        banner.hidden = false;
      }
    }
  }

  function renderHero() {
    const title = document.getElementById("hero-title");
    if (!title) return;
    title.innerHTML = "";
    const words = CAT.heroTitle.split(" ").map((word, idx, arr) => {
      const span = el("span", "reveal-word", word);
      if (!prefersReducedMotion) span.classList.add("is-out");
      title.appendChild(span);
      if (idx < arr.length - 1) title.appendChild(document.createTextNode(" "));
      return span;
    });
    if (!prefersReducedMotion) {
      requestAnimationFrame(() => words.forEach((s, i) => setTimeout(() => s.classList.remove("is-out"), i * 65)));
    }
  }

  function renderPricing(animatePrices) {
    const isPack = state.billingMode === "pack";
    const sBtn = document.getElementById("mode-single-btn");
    const pBtn = document.getElementById("mode-pack-btn");
    const thumb = document.getElementById("billing-toggle-thumb");
    sBtn.textContent = CAT.modeLabels.single;
    pBtn.textContent = CAT.modeLabels.pack;
    sBtn.classList.toggle("is-active", !isPack);
    pBtn.classList.toggle("is-active", isPack);
    if (thumb) thumb.style.transform = isPack ? "translateX(100%)" : "translateX(0)";

    const grid = document.getElementById("tiers-grid");
    grid.innerHTML = "";

    CAT.tiers.forEach((tier) => {
      const card = el("article", "tier-card");
      bindSpotlight(card);

      const top = el("div", "tier-top");
      top.appendChild(el("h3", "tier-name", tier.name));
      if (tier.badge) top.appendChild(el("span", "tier-badge", tier.badge));
      card.appendChild(top);
      card.appendChild(el("p", "tier-tagline", tier.tagline));

      const priceBox = el("div", "tier-price-box");
      const priceValue = isPack ? tier.packPrice : tier.singlePrice;
      const unitValue = isPack ? tier.packUnit : tier.singleUnit;

      const priceEl = el("div", `tier-price${tier.popular ? " tier-price--accent" : ""}`);
      if (tier.pricePrefix) priceEl.appendChild(el("span", "tier-price-prefix", tier.pricePrefix));
      const odo = el("span", "odo-wrap");
      renderOdometer(odo, priceValue, Boolean(animatePrices));
      priceEl.appendChild(odo);
      priceEl.appendChild(el("span", "tier-currency", "₽"));
      priceBox.appendChild(priceEl);

      const unitRow = el("div", "tier-unit");
      unitRow.appendChild(el("span", "", unitValue));
      unitRow.appendChild(el("span", "tier-turnaround", tier.turnaround));
      priceBox.appendChild(unitRow);

      const hint = isPack ? tier.tierHintPack : tier.tierHintSingle;
      if (hint) priceBox.appendChild(el("div", "tier-savings", hint));
      card.appendChild(priceBox);

      const list = el("ul", "tier-features");
      tier.features.forEach((f) => list.appendChild(el("li", "", f)));
      card.appendChild(list);

      const actions = el("div", "tier-actions");
      const calcBtn = el("button", `btn ${tier.popular ? "btn--primary" : "btn--glass cabochon-btn"} btn--md btn--full`, "Выбрать в калькуляторе");
      calcBtn.type = "button";
      calcBtn.addEventListener("click", () => {
        state.calc.tierId = tier.id;
        state.calc.qty = isPack ? tier.packQty || CAT.calculator.defaultQty : 1;
        renderCalculator();
        document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
      });

      const directMsg = [
        initialClient ? `Клиент: ${initialClient}` : null,
        `Привет! Интересует монтаж — тариф «${tier.name}»`,
        `Формат: ${unitValue} (${tier.pricePrefix || ""}${formatRub(priceValue)})`
      ].filter(Boolean).join("\n");

      const tgBtn = el("a", "btn btn--glass btn--sm btn--full", "Заказать в TG ↗");
      tgBtn.href = buildTgUrl(directMsg);
      tgBtn.target = "_blank";
      tgBtn.rel = "noopener noreferrer";

      actions.appendChild(calcBtn);
      actions.appendChild(tgBtn);
      card.appendChild(actions);

      if (tier.popular) {
        const frame = el("div", "beam-frame");
        frame.appendChild(card);
        grid.appendChild(frame);
      } else {
        grid.appendChild(card);
      }
    });
  }

  function getActivePriceStep(tier, qty) {
    let active = tier.priceTiers[0];
    tier.priceTiers.forEach((s) => { if (qty >= s.min) active = s; });
    return active;
  }

  function computeQuote() {
    const tier = CAT.tiers.find((t) => t.id === state.calc.tierId) || CAT.tiers[0];
    const qty = clamp(state.calc.qty, CAT.calculator.minQty, CAT.calculator.maxQty);
    const unitForms = tier.unitForms || CAT.calculator.unitForms;
    const unitBaseWord = tier.unitWord || CAT.calculator.unitWord;
    const unitWord = pluralize(qty, unitForms);
    const note = state.calc.note.trim();

    const firstStep = tier.priceTiers[0];
    const activeStep = getActivePriceStep(tier, qty);
    const baseSubtotal = firstStep.price * qty;
    const total = activeStep.price * qty;
    const discountAmount = Math.max(0, baseSubtotal - total);
    const discountPct = baseSubtotal > 0 ? Math.round((discountAmount / baseSubtotal) * 100) : 0;
    const perUnit = qty > 1 ? activeStep.price : null;

    const briefText = [
      initialClient ? `Клиент: ${initialClient}` : null,
      `Привет! Расчёт по монтажу:`,
      `• Тариф: ${tier.name}`,
      `• Объём: ${qty} ${unitWord} (${activeStep.label})`,
      discountAmount > 0 ? `• Выгода: −${formatRub(discountAmount)} (−${discountPct}%)` : null,
      `• Итого: ${tier.pricePrefix || ""}${formatRub(total)}${perUnit ? ` (${formatRub(perUnit)}/${unitBaseWord})` : ""}`,
      `• Срок: ${tier.turnaround}`,
      note ? `• Комментарий: ${note}` : null
    ].filter(Boolean).join("\n");

    return { tier, qty, unitWord, unitBaseWord, activeStep, baseSubtotal, total, discountAmount, discountPct, perUnit, briefText };
  }

  function renderCalculator() {
    const activeTier = CAT.tiers.find((t) => t.id === state.calc.tierId) || CAT.tiers[0];
    const tierGrid = document.getElementById("calc-tier-grid");
    tierGrid.innerHTML = "";
    CAT.tiers.forEach((t) => {
      const btn = el("button", "calc-tier-option");
      btn.type = "button";
      if (t.id === state.calc.tierId) btn.classList.add("is-active");
      btn.appendChild(el("span", "calc-tier-option__name", t.name));
      btn.appendChild(el("span", "calc-tier-option__price", `${t.pricePrefix || ""}${formatRub(t.singlePrice)}`));
      btn.addEventListener("click", () => { state.calc.tierId = t.id; renderCalculator(); });
      tierGrid.appendChild(btn);
    });

    const range = document.getElementById("calc-qty-range");
    range.min = String(CAT.calculator.minQty);
    range.max = String(CAT.calculator.maxQty);
    range.value = String(state.calc.qty);
    document.getElementById("calc-qty-display").textContent = String(state.calc.qty);

    const ladder = document.getElementById("calc-discount-ladder");
    ladder.innerHTML = "";
    const activeStep = getActivePriceStep(activeTier, state.calc.qty);
    activeTier.priceTiers.forEach((step) => {
      const chip = el("button", "ladder-chip", `${step.label} · ${formatRub(step.price)}`);
      chip.type = "button";
      if (activeStep.min === step.min) chip.classList.add("is-unlocked");
      chip.addEventListener("click", () => {
        state.calc.qty = clamp(step.min, CAT.calculator.minQty, CAT.calculator.maxQty);
        renderCalculator();
      });
      ladder.appendChild(chip);
    });

    updateSummary();
  }

  function updateSummary() {
    const q = computeQuote();
    const badge = document.getElementById("summary-discount-badge");
    const linesWrap = document.getElementById("summary-lines");
    const savingsNode = document.getElementById("summary-savings");

    linesWrap.innerHTML = "";
    document.getElementById("summary-turnaround").textContent = q.tier.turnaround;

    if (q.discountPct > 0) {
      badge.textContent = `−${q.discountPct}%`;
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }

    const baseLine = el("div", "summary-line");
    baseLine.appendChild(el("span", "", `${q.tier.name} × ${q.qty} ${q.unitWord}`));
    baseLine.appendChild(el("strong", "", formatRub(q.baseSubtotal)));
    linesWrap.appendChild(baseLine);

    if (q.discountAmount > 0) {
      const dLine = el("div", "summary-line summary-line--discount");
      dLine.appendChild(el("span", "", `Скидка за объём (${q.activeStep.label})`));
      dLine.appendChild(el("strong", "", `−${formatRub(q.discountAmount)}`));
      linesWrap.appendChild(dLine);
    }

    const changed = state.lastTotalRendered !== null && state.lastTotalRendered !== q.total;
    renderOdometer(document.getElementById("summary-total"), q.total, changed);
    state.lastTotalRendered = q.total;

    document.getElementById("mobile-bar-total").textContent = `${q.tier.pricePrefix || ""}${formatRub(q.total)}`;
    document.getElementById("summary-per-unit").textContent = q.perUnit
      ? `${q.tier.pricePrefix || ""}${formatRub(q.perUnit)} / ${q.unitBaseWord}`
      : "";

    if (q.discountAmount > 0) {
      savingsNode.textContent = `Экономия: ${formatRub(q.discountAmount)}`;
      savingsNode.hidden = false;
    } else {
      savingsNode.hidden = true;
    }

    document.getElementById("brief-preview-text").textContent = q.briefText;
    const tgHref = buildTgUrl(q.briefText);
    document.getElementById("calc-tg-submit").href = tgHref;
    document.getElementById("mobile-bar-tg").href = tgHref;
  }

  function applyCaseToCalculator(source) {
    state.calc.tierId = source.calcTierId;
    state.calc.qty = source.calcTierId === "montage-heavy" ? 1 : CAT.calculator.defaultQty;
    state.calc.note = source.calcNote || "";
    const noteEl = document.getElementById("calc-note");
    if (noteEl) noteEl.value = state.calc.note;
    renderCalculator();
    document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
  }

  let activeLightbox = { collection: null, index: 0, featured: null };

  function loadLightboxMedia() {
    const dialog = document.getElementById("video-modal-dialog");
    const video = document.getElementById("lightbox-video");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");
    const playlist = document.getElementById("lightbox-playlist");

    let item, groupTitle, groupMeta, calcSource;
    if (activeLightbox.collection) {
      const col = activeLightbox.collection;
      item = col.items[activeLightbox.index];
      groupTitle = `${col.title} · ${item.title}`;
      groupMeta = `${activeLightbox.index + 1} из ${col.items.length} · ${item.duration}`;
      calcSource = col;

      const hasMany = col.items.length > 1;
      prevBtn.hidden = !hasMany;
      nextBtn.hidden = !hasMany;
      playlist.hidden = !hasMany;
      playlist.innerHTML = "";
      col.items.forEach((it, idx) => {
        const pill = el("button", `playlist-pill${idx === activeLightbox.index ? " is-active" : ""}`, it.title);
        pill.type = "button";
        pill.addEventListener("click", () => {
          activeLightbox.index = idx;
          loadLightboxMedia();
        });
        playlist.appendChild(pill);
      });
    } else if (activeLightbox.featured) {
      item = activeLightbox.featured;
      groupTitle = item.title;
      groupMeta = item.subtitle;
      calcSource = item;
      prevBtn.hidden = true;
      nextBtn.hidden = true;
      playlist.hidden = true;
      playlist.innerHTML = "";
    } else {
      return;
    }

    dialog.classList.toggle("is-portrait", item.aspect === "9:16");
    document.getElementById("video-modal-title").textContent = groupTitle;
    document.getElementById("video-modal-subtitle").textContent = groupMeta;
    document.getElementById("video-modal-cta").href = buildTgUrl([
      initialClient ? `Клиент: ${initialClient}` : null,
      `Привет! Понравился кейс «${groupTitle}». Хочу похожий монтаж.`
    ].filter(Boolean).join("\n"));

    video.src = item.videoSrc;
    video.poster = item.posterSrc || "";
    video.play().catch(() => {});
  }

  function openCollectionModal(col, startIndex) {
    activeLightbox = { collection: col, index: startIndex || 0, featured: null };
    document.getElementById("video-modal").hidden = false;
    document.body.style.overflow = "hidden";
    loadLightboxMedia();
  }

  function openFeaturedModal(item) {
    activeLightbox = { collection: null, index: 0, featured: item };
    document.getElementById("video-modal").hidden = false;
    document.body.style.overflow = "hidden";
    loadLightboxMedia();
  }

  function stepLightbox(dir) {
    if (!activeLightbox.collection) return;
    const len = activeLightbox.collection.items.length;
    activeLightbox.index = (activeLightbox.index + dir + len) % len;
    loadLightboxMedia();
  }

  function closeVideoModal() {
    const modal = document.getElementById("video-modal");
    if (!modal || modal.hidden) return;
    const video = document.getElementById("lightbox-video");
    video.pause();
    video.removeAttribute("src");
    video.load();
    modal.hidden = true;
    document.body.style.overflow = "";
    activeLightbox = { collection: null, index: 0, featured: null };
  }

  function createWallTile(col, item, idx) {
    const tile = el("button", "wall-tile");
    tile.type = "button";
    tile.setAttribute("aria-label", `Смотреть: ${item.title} (${item.duration})`);

    const img = document.createElement("img");
    img.src = item.posterSrc;
    img.alt = `${col.title} — ${item.title}`;
    img.decoding = "async";
    tile.appendChild(img);

    const preview = document.createElement("video");
    preview.src = item.videoSrc;
    preview.muted = true;
    preview.loop = true;
    preview.playsInline = true;
    preview.preload = "none";
    tile.appendChild(preview);

    const overlay = el("div", "wall-tile__overlay");
    overlay.appendChild(el("span", "wall-tile__dur", item.duration));
    overlay.appendChild(el("span", "wall-tile__title", item.title));
    tile.appendChild(overlay);

    const play = el("span", "wall-tile__play");
    play.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
    tile.appendChild(play);

    if (window.matchMedia("(hover: hover)").matches) {
      tile.addEventListener("mouseenter", () => {
        preview.play().then(() => tile.classList.add("is-previewing")).catch(() => {});
      });
      tile.addEventListener("mouseleave", () => {
        tile.classList.remove("is-previewing");
        preview.pause();
        preview.currentTime = 0;
      });
    }

    tile.addEventListener("click", () => openCollectionModal(col, idx));
    return tile;
  }

  function createFeaturedMedia(item) {
    const media = el("div", "case-media");
    const img = document.createElement("img");
    img.src = item.posterSrc;
    img.alt = item.title;
    img.decoding = "async";
    media.appendChild(img);

    const preview = document.createElement("video");
    preview.src = item.videoSrc;
    preview.muted = true;
    preview.loop = true;
    preview.playsInline = true;
    preview.preload = "none";
    media.appendChild(preview);

    const overlay = el("div", "case-media__overlay");
    const badges = el("div", "case-badges");
    badges.appendChild(el("span", "case-badge case-badge--accent", item.badge));
    if (item.duration) badges.appendChild(el("span", "case-badge", item.duration));
    overlay.appendChild(badges);

    const play = el("div", "case-play");
    play.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
    overlay.appendChild(play);
    overlay.appendChild(el("span", ""));
    media.appendChild(overlay);

    if (window.matchMedia("(hover: hover)").matches) {
      media.addEventListener("mouseenter", () => {
        preview.play().then(() => media.classList.add("is-previewing")).catch(() => {});
      });
      media.addEventListener("mouseleave", () => {
        media.classList.remove("is-previewing");
        preview.pause();
        preview.currentTime = 0;
      });
    }

    media.addEventListener("click", () => openFeaturedModal(item));
    return media;
  }

  function renderWorks() {
    const grid = document.getElementById("works-grid");
    grid.innerHTML = "";

    (CFG.collections || []).forEach((col) => {
      const card = el("article", "wall-card");
      bindSpotlight(card);

      const header = el("div", "wall-header");
      header.appendChild(el("span", "case-badge case-badge--accent", col.badge));
      header.appendChild(el("span", "wall-count-hint", "Нажмите на любой ролик"));
      card.appendChild(header);

      const wall = el("div", `wall-grid wall-grid--${col.grid}`);
      col.items.forEach((item, idx) => wall.appendChild(createWallTile(col, item, idx)));
      card.appendChild(wall);

      const body = el("div", "wall-body");
      body.appendChild(el("h3", "case-title", col.title));
      body.appendChild(el("p", "case-subtitle", col.subtitle));

      const tags = el("div", "case-tags");
      (col.tags || []).forEach((t) => tags.appendChild(el("span", "case-tag", t)));
      body.appendChild(tags);

      const actions = el("div", "case-actions");
      const watchAll = el("button", "btn btn--primary btn--sm", `Смотреть все (${col.items.length})`);
      watchAll.type = "button";
      watchAll.addEventListener("click", () => openCollectionModal(col, 0));
      const wantBtn = el("button", "btn btn--glass btn--sm cabochon-btn", "Хочу похожий");
      wantBtn.type = "button";
      wantBtn.addEventListener("click", () => applyCaseToCalculator(col));
      actions.appendChild(watchAll);
      actions.appendChild(wantBtn);
      body.appendChild(actions);

      card.appendChild(body);
      grid.appendChild(card);
    });

    if (CFG.featuredCase) {
      const item = CFG.featuredCase;
      const stage = el("article", "case-feature");
      bindSpotlight(stage);
      stage.appendChild(createFeaturedMedia(item));

      const info = el("div", "case-feature-info");
      const badge = el("span", "case-badge case-badge--accent", item.badge);
      badge.style.alignSelf = "flex-start";
      info.appendChild(badge);
      info.appendChild(el("h3", "case-feature-title", item.title));
      info.appendChild(el("p", "case-feature-subtitle", item.subtitle));

      const tags = el("div", "case-tags");
      (item.tags || []).forEach((t) => tags.appendChild(el("span", "case-tag", t)));
      info.appendChild(tags);

      const actions = el("div", "case-actions");
      const watchBtn = el("button", "btn btn--primary btn--md", "Смотреть фрагмент");
      watchBtn.type = "button";
      watchBtn.addEventListener("click", () => openFeaturedModal(item));
      const wantBtn = el("button", "btn btn--glass btn--md cabochon-btn", "Хочу похожий");
      wantBtn.type = "button";
      wantBtn.addEventListener("click", () => applyCaseToCalculator(item));
      actions.appendChild(watchBtn);
      actions.appendChild(wantBtn);
      info.appendChild(actions);

      stage.appendChild(info);
      grid.appendChild(stage);
    }
  }

  function renderFaq() {
    const list = document.getElementById("faq-list");
    list.innerHTML = "";
    CFG.faq.forEach((entry, i) => {
      const d = el("details", "faq-item");
      if (i === 0) d.open = true;
      d.appendChild(el("summary", "", entry.q));
      d.appendChild(el("p", "faq-answer", entry.a));
      list.appendChild(d);
    });
  }

  function initShareModal() {
    const input = document.getElementById("share-client-input");
    const output = document.getElementById("share-url-output");
    const copyBtn = document.getElementById("share-copy-btn");
    const update = () => {
      const base = window.location.origin + window.location.pathname;
      const name = input.value.trim();
      output.value = name ? `${base}?client=${encodeURIComponent(name)}` : base;
    };
    input.addEventListener("input", update);
    copyBtn.addEventListener("click", () => copyText(output.value, "Ссылка скопирована ✓"));
    const open = () => {
      update();
      document.getElementById("share-modal").hidden = false;
      document.body.style.overflow = "hidden";
    };
    document.getElementById("open-share-modal").addEventListener("click", open);
    if (shouldOpenShare) open();
  }

  function wireEvents() {
    document.getElementById("mode-single-btn").addEventListener("click", () => {
      if (state.billingMode === "single") return;
      state.billingMode = "single";
      renderPricing(true);
    });
    document.getElementById("mode-pack-btn").addEventListener("click", () => {
      if (state.billingMode === "pack") return;
      state.billingMode = "pack";
      renderPricing(true);
    });
    const range = document.getElementById("calc-qty-range");
    const applyQty = (next) => {
      state.calc.qty = clamp(next, CAT.calculator.minQty, CAT.calculator.maxQty);
      renderCalculator();
    };
    range.addEventListener("input", () => applyQty(Number(range.value)));
    document.getElementById("qty-minus").addEventListener("click", () => applyQty(state.calc.qty - 1));
    document.getElementById("qty-plus").addEventListener("click", () => applyQty(state.calc.qty + 1));
    document.getElementById("calc-note").addEventListener("input", (e) => { state.calc.note = e.target.value; updateSummary(); });
    document.getElementById("copy-brief-btn").addEventListener("click", () => copyText(computeQuote().briefText, "Расчёт скопирован ✓"));

    const modalCalcBtn = document.getElementById("video-modal-calc-btn");
    if (modalCalcBtn) {
      modalCalcBtn.addEventListener("click", () => {
        const src = activeLightbox.collection || activeLightbox.featured;
        closeVideoModal();
        if (src) applyCaseToCalculator(src);
      });
    }
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");
    if (prevBtn) prevBtn.addEventListener("click", () => stepLightbox(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => stepLightbox(1));

    document.querySelectorAll("[data-close-modal]").forEach((n) => {
      n.addEventListener("click", () => {
        const id = n.getAttribute("data-close-modal");
        if (id === "video-modal") { closeVideoModal(); return; }
        const modal = document.getElementById(id);
        if (modal) { modal.hidden = true; document.body.style.overflow = ""; }
      });
    });
    document.addEventListener("keydown", (e) => {
      const vm = document.getElementById("video-modal");
      if (vm && !vm.hidden) {
        if (e.key === "ArrowLeft") stepLightbox(-1);
        if (e.key === "ArrowRight") stepLightbox(1);
      }
      if (e.key === "Escape") {
        closeVideoModal();
        const sm = document.getElementById("share-modal");
        if (sm && !sm.hidden) { sm.hidden = true; document.body.style.overflow = ""; }
      }
    });
  }

  renderContacts();
  renderHero();
  renderPricing(false);
  renderCalculator();
  renderWorks();
  renderFaq();
  initShareModal();
  wireEvents();
  initFloatingNav();
  initHeroShader();
  initMagneticButtons();
  initScrollReveal();
})();
