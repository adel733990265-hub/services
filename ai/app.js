/* ==========================================================================
   Site 2: AI Production · Obsidian Amber Noir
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

  /* ===================== NOIR AURORA VEIL SHADER (AMBER) ===================== */
  function initHeroShader() {
    const canvas = document.getElementById("hero-shader-canvas");
    const hero = document.getElementById("top");
    if (!canvas || !hero) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let t = 0, mx = 0.62, my = 0.38, tx = 0.62, ty = 0.38, isVisible = true, rafId = null;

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

    const curtains = [
      { bx: 0.24, by: 0.32, rad: 0.56, sp: 0.55, ph: 0.0, col: "rgba(255, 179, 64, 0.16)" },
      { bx: 0.66, by: 0.44, rad: 0.62, sp: 0.42, ph: 1.8, col: "rgba(255, 138, 43, 0.14)" },
      { bx: 0.82, by: 0.20, rad: 0.46, sp: 0.68, ph: 3.4, col: "rgba(255, 220, 155, 0.09)" }
    ];

    const draw = () => {
      const w = hero.clientWidth, h = hero.clientHeight;
      if (!prefersReducedMotion) t += 0.007;
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;

      ctx.fillStyle = "#050404";
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      curtains.forEach((c) => {
        const cx = w * (c.bx + Math.sin(t * c.sp + c.ph) * 0.08 + (mx - 0.5) * 0.08);
        const cy = h * (c.by + Math.cos(t * c.sp * 0.8 + c.ph) * 0.07 + (my - 0.5) * 0.06);
        const r = Math.max(w, h) * c.rad;
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
        g.addColorStop(0, c.col);
        g.addColorStop(0.45, "rgba(120, 62, 12, 0.05)");
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });

      // Тонкие диагональные лучи студийного вольфрама
      for (let i = 0; i < 3; i++) {
        const rx = w * (0.28 + i * 0.24 + Math.sin(t * 0.5 + i * 2.1) * 0.06);
        const grad = ctx.createLinearGradient(rx - 120, 0, rx + 260, h);
        grad.addColorStop(0, "rgba(255, 200, 115, 0)");
        grad.addColorStop(0.48, "rgba(255, 179, 64, 0.045)");
        grad.addColorStop(1, "rgba(255, 179, 64, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - 180, 0);
        ctx.lineTo(rx + 60, 0);
        ctx.lineTo(rx + 360, h);
        ctx.lineTo(rx + 80, h);
        ctx.closePath();
        ctx.fill();
      }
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
      const n = document.getElementById(id); if (n) n.href = telegramUrl;
    });
    ["header-ig-link", "hero-ig-btn", "summary-ig-link", "cta-ig-btn", "footer-ig"].forEach((id) => {
      const n = document.getElementById(id); if (n) n.href = instagramUrl;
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
      span.style.animationDelay = `${idx * 0.14}s`;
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
      const isNegotiable = Boolean(tier.negotiable);
      const unitValue = isPack ? tier.packUnit : tier.singleUnit;
      const priceValue = isPack ? tier.packPrice : tier.singlePrice;

      if (isNegotiable) {
        priceBox.appendChild(el("div", "tier-price tier-price--negotiable", tier.negotiableLabel || "Обсуждается"));
      } else {
        const priceEl = el("div", `tier-price${tier.popular ? " tier-price--accent" : ""}`);
        const odo = el("span", "odo-wrap");
        renderOdometer(odo, priceValue, Boolean(animatePrices));
        priceEl.appendChild(odo);
        priceEl.appendChild(el("span", "tier-currency", "₽"));
        priceBox.appendChild(priceEl);
      }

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
      const calcBtn = el("button", `btn ${tier.popular ? "btn--primary" : "btn--glass cabochon-btn"} btn--md btn--full`, isNegotiable ? "Обсудить в калькуляторе" : "Выбрать в калькуляторе");
      calcBtn.type = "button";
      calcBtn.addEventListener("click", () => {
        state.calc.tierId = tier.id;
        state.calc.qty = isPack ? tier.packQty || CAT.calculator.defaultQty : 1;
        renderCalculator();
        document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
      });

      const directMsg = [
        initialClient ? `Клиент: ${initialClient}` : null,
        `Привет! Интересует AI-продакшн — «${tier.name}»`,
        isNegotiable ? "Стоимость: обсуждается индивидуально" : `Формат: ${unitValue} (${formatRub(priceValue)})`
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
    if (!tier.priceTiers) return null;
    let active = tier.priceTiers[0];
    tier.priceTiers.forEach((s) => { if (qty >= s.min) active = s; });
    return active;
  }

  function computeQuote() {
    const tier = CAT.tiers.find((t) => t.id === state.calc.tierId) || CAT.tiers[0];
    const qty = clamp(state.calc.qty, CAT.calculator.minQty, CAT.calculator.maxQty);
    const unitWord = pluralize(qty, tier.unitForms || CAT.calculator.unitForms);
    const unitBaseWord = tier.unitWord || CAT.calculator.unitWord;
    const note = state.calc.note.trim();

    if (tier.negotiable) {
      const briefText = [
        initialClient ? `Клиент: ${initialClient}` : null,
        `Привет! Интересует AI-продакшн:`,
        `• Формат: ${tier.name}`,
        `• Объём: ${qty} ${unitWord}`,
        `• Стоимость: обсуждается индивидуально`,
        note ? `• Комментарий: ${note}` : null
      ].filter(Boolean).join("\n");
      return { tier, qty, unitWord, unitBaseWord, negotiable: true, negotiableLabel: tier.negotiableLabel || "Обсуждается", briefText };
    }

    const firstStep = tier.priceTiers[0];
    const activeStep = getActivePriceStep(tier, qty);
    const baseSubtotal = firstStep.price * qty;
    const total = activeStep.price * qty;
    const discountAmount = Math.max(0, baseSubtotal - total);
    const discountPct = baseSubtotal > 0 ? Math.round((discountAmount / baseSubtotal) * 100) : 0;
    const perUnit = qty > 1 ? activeStep.price : null;

    const briefText = [
      initialClient ? `Клиент: ${initialClient}` : null,
      `Привет! Расчёт по AI-продакшну:`,
      `• Формат: ${tier.name}`,
      `• Объём: ${qty} ${unitWord} (${activeStep.label})`,
      discountAmount > 0 ? `• Выгода: −${formatRub(discountAmount)} (−${discountPct}%)` : null,
      `• Итого: ${formatRub(total)}${perUnit ? ` (${formatRub(perUnit)}/${unitBaseWord})` : ""}`,
      `• Срок: ${tier.turnaround}`,
      note ? `• Комментарий: ${note}` : null
    ].filter(Boolean).join("\n");

    return { tier, qty, unitWord, unitBaseWord, negotiable: false, activeStep, baseSubtotal, total, discountAmount, discountPct, perUnit, briefText };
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
      btn.appendChild(el("span", "calc-tier-option__price", t.negotiable ? (t.negotiableLabel || "Обсуждается") : formatRub(t.singlePrice)));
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
    if (activeTier.negotiable) {
      ladder.hidden = true;
    } else {
      ladder.hidden = false;
      const activeStep = getActivePriceStep(activeTier, state.calc.qty);
      activeTier.priceTiers.forEach((step) => {
        const chip = el("button", "ladder-chip", `${step.label} · ${formatRub(step.price)}`);
        chip.type = "button";
        if (activeStep && activeStep.min === step.min) chip.classList.add("is-unlocked");
        chip.addEventListener("click", () => {
          state.calc.qty = clamp(step.min, CAT.calculator.minQty, CAT.calculator.maxQty);
          renderCalculator();
        });
        ladder.appendChild(chip);
      });
    }

    updateSummary();
  }

  function updateSummary() {
    const q = computeQuote();
    const badge = document.getElementById("summary-discount-badge");
    const linesWrap = document.getElementById("summary-lines");
    const totalBox = document.getElementById("summary-total-box");
    const totalEl = document.getElementById("summary-total");
    const currencyEl = document.getElementById("summary-currency");
    const perUnitEl = document.getElementById("summary-per-unit");
    const savingsNode = document.getElementById("summary-savings");

    linesWrap.innerHTML = "";
    document.getElementById("summary-turnaround").textContent = q.tier.turnaround;

    if (q.negotiable) {
      badge.hidden = true;
      currencyEl.hidden = true;
      perUnitEl.textContent = "";
      savingsNode.hidden = true;
      totalBox.classList.add("summary-total--negotiable");
      totalEl.textContent = q.negotiableLabel;
      state.lastTotalRendered = null;

      const line = el("div", "summary-line");
      line.appendChild(el("span", "", `${q.tier.name} × ${q.qty} ${q.unitWord}`));
      line.appendChild(el("strong", "", "индивидуально"));
      linesWrap.appendChild(line);

      document.getElementById("mobile-bar-total").textContent = q.negotiableLabel;
    } else {
      currencyEl.hidden = false;
      totalBox.classList.remove("summary-total--negotiable");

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
      renderOdometer(totalEl, q.total, changed);
      state.lastTotalRendered = q.total;

      document.getElementById("mobile-bar-total").textContent = formatRub(q.total);
      perUnitEl.textContent = q.perUnit ? `${formatRub(q.perUnit)} / ${q.unitBaseWord}` : "";

      if (q.discountAmount > 0) {
        savingsNode.textContent = `Экономия: ${formatRub(q.discountAmount)}`;
        savingsNode.hidden = false;
      } else {
        savingsNode.hidden = true;
      }
    }

    document.getElementById("brief-preview-text").textContent = q.briefText;
    const tgHref = buildTgUrl(q.briefText);
    document.getElementById("calc-tg-submit").href = tgHref;
    document.getElementById("mobile-bar-tg").href = tgHref;
  }

  function renderWorks() {
    const grid = document.getElementById("works-grid");
    grid.innerHTML = "";
    CFG.emptySlots.forEach((slot) => {
      const card = el("article", "work-slot-card");
      bindSpotlight(card);
      const media = el("div", "work-slot-media");
      const icon = el("div", "work-slot-icon");
      icon.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
      media.appendChild(icon);
      media.appendChild(el("span", "work-slot-caption", "Видео скоро добавятся"));
      card.appendChild(media);

      const body = el("div", "work-body");
      body.appendChild(el("h3", "work-title", slot.title));
      body.appendChild(el("p", "work-subtitle", slot.desc));
      card.appendChild(body);
      grid.appendChild(card);
    });

    const bar = el("div", "works-empty-bar");
    bar.appendChild(el("p", "", "Примеры AI-роликов и персонажей отправлю лично в Telegram."));
    const req = el("a", "btn btn--glass btn--sm cabochon-btn", "Запросить примеры ↗");
    req.href = buildTgUrl([
      initialClient ? `Клиент: ${initialClient}` : null,
      "Привет! Пришлите примеры AI-роликов и аватаров."
    ].filter(Boolean).join("\n"));
    req.target = "_blank";
    req.rel = "noopener noreferrer";
    bar.appendChild(req);
    grid.appendChild(bar);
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
    const open = () => { update(); document.getElementById("share-modal").hidden = false; document.body.style.overflow = "hidden"; };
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
    const applyQty = (next) => { state.calc.qty = clamp(next, CAT.calculator.minQty, CAT.calculator.maxQty); renderCalculator(); };
    range.addEventListener("input", () => applyQty(Number(range.value)));
    document.getElementById("qty-minus").addEventListener("click", () => applyQty(state.calc.qty - 1));
    document.getElementById("qty-plus").addEventListener("click", () => applyQty(state.calc.qty + 1));
    document.getElementById("calc-note").addEventListener("input", (e) => { state.calc.note = e.target.value; updateSummary(); });
    document.getElementById("copy-brief-btn").addEventListener("click", () => copyText(computeQuote().briefText, "Расчёт скопирован ✓"));

    document.querySelectorAll("[data-close-modal]").forEach((n) => {
      n.addEventListener("click", () => {
        const modal = document.getElementById(n.getAttribute("data-close-modal"));
        if (modal) { modal.hidden = true; document.body.style.overflow = ""; }
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const m = document.getElementById("share-modal");
        if (m && !m.hidden) { m.hidden = true; document.body.style.overflow = ""; }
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
