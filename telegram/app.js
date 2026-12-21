/* ==========================================================================
   Site 3: Telegram Bots & Mini Apps · VisionOS Liquid Glass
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

  /* ===================== DYNAMIC ISLAND NAV + SCROLL MORPH ===================== */
  function initDynamicIsland() {
    const island = document.getElementById("dynamic-island");
    if (island) {
      const onScroll = () => island.classList.toggle("is-scrolled", window.scrollY > 36);
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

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

  /* ===================== LIQUID GLASS DROPS SHADER (SAPPHIRE) ===================== */
  function initHeroShader() {
    const canvas = document.getElementById("hero-shader-canvas");
    const hero = document.getElementById("top");
    if (!canvas || !hero) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let t = 0, mx = 0.5, my = 0.45, tx = 0.5, ty = 0.45, isVisible = true, rafId = null;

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

    const orbs = [
      { bx: 0.72, by: 0.34, r: 0.36, sp: 0.52, ph: 0.2, c1: "rgba(100, 210, 255, 0.22)", c2: "rgba(10, 132, 255, 0.07)" },
      { bx: 0.24, by: 0.62, r: 0.32, sp: 0.42, ph: 2.1, c1: "rgba(10, 132, 255, 0.24)", c2: "rgba(32, 92, 220, 0.06)" },
      { bx: 0.52, by: 0.16, r: 0.24, sp: 0.65, ph: 4.0, c1: "rgba(180, 238, 255, 0.14)", c2: "rgba(10, 132, 255, 0.03)" }
    ];

    const draw = () => {
      const w = hero.clientWidth, h = hero.clientHeight;
      if (!prefersReducedMotion) t += 0.009;
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;

      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, "#040914");
      bgGrad.addColorStop(1, "#03060c");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      orbs.forEach((o, idx) => {
        const px = w * (o.bx + Math.sin(t * o.sp + o.ph) * 0.05 + (mx - 0.5) * (0.04 + idx * 0.02));
        const py = h * (o.by + Math.cos(t * o.sp * 0.9 + o.ph) * 0.06 + (my - 0.5) * (0.03 + idx * 0.015));
        const rad = Math.min(w, h) * o.r;

        const g = ctx.createRadialGradient(px - rad * 0.22, py - rad * 0.24, rad * 0.05, px, py, rad * 1.45);
        g.addColorStop(0, o.c1);
        g.addColorStop(0.55, o.c2);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, rad * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Тонкая стеклянная каустика-кольцо
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, rad * 0.72, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(180, 232, 255, 0.09)";
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();
      });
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
    ["header-ig-link", "summary-ig-link", "cta-ig-btn", "footer-ig"].forEach((id) => {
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
      if (!prefersReducedMotion) span.classList.add("is-out");
      title.appendChild(span);
      if (idx < arr.length - 1) title.appendChild(document.createTextNode(" "));
      return span;
    });
    if (!prefersReducedMotion) {
      requestAnimationFrame(() => words.forEach((s, i) => setTimeout(() => s.classList.remove("is-out"), i * 65)));
    }
  }

  function renderPricing() {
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
      const priceEl = el("div", `tier-price${tier.popular ? " tier-price--accent" : ""}`);
      const odo = el("span", "odo-wrap");
      renderOdometer(odo, tier.singlePrice, false);
      priceEl.appendChild(odo);
      priceEl.appendChild(el("span", "tier-currency", "₽"));
      priceBox.appendChild(priceEl);

      const unitRow = el("div", "tier-unit");
      unitRow.appendChild(el("span", "", tier.singleUnit));
      unitRow.appendChild(el("span", "tier-turnaround", tier.turnaround));
      priceBox.appendChild(unitRow);
      card.appendChild(priceBox);

      const list = el("ul", "tier-features");
      tier.features.forEach((f) => list.appendChild(el("li", "", f)));
      card.appendChild(list);

      const actions = el("div", "tier-actions");
      const calcBtn = el("button", `btn ${tier.popular ? "btn--primary" : "btn--glass cabochon-btn"} btn--md btn--full`, "Выбрать в калькуляторе");
      calcBtn.type = "button";
      calcBtn.addEventListener("click", () => {
        state.calc.tierId = tier.id;
        state.calc.qty = 1;
        renderCalculator();
        document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
      });

      const directMsg = [
        initialClient ? `Клиент: ${initialClient}` : null,
        `Привет! Интересует разработка — «${tier.name}» (${formatRub(tier.singlePrice)}, под ключ).`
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

  /* ===================== REAL PROJECTS iPHONE 16 PRO SHOWCASE ===================== */
  function renderProjects() {
    const stack = document.getElementById("projects-stack");
    if (!stack) return;
    stack.innerHTML = "";

    CFG.projects.forEach((proj) => {
      const stage = el("article", `showcase-stage${proj.reverse ? " showcase-stage--reverse" : ""}`);

      /* Device column */
      const deviceCol = el("div", "showcase-device-col");
      const frame = el("div", "iphone-frame");
      const screen = el("div", "iphone-screen");
      screen.appendChild(el("div", "iphone-island"));

      const img = document.createElement("img");
      img.src = proj.screens[0].src;
      img.alt = proj.screens[0].alt;
      img.decoding = "async";
      screen.appendChild(img);

      let iframeEl = null;
      const liveHint = el("span", "iphone-live-hint", "Живое демо — можно листать и нажимать прямо в экране");
      liveHint.hidden = true;

      frame.appendChild(screen);
      deviceCol.appendChild(frame);

      /* Screen switcher pills */
      const switcher = el("div", "screen-switcher");
      switcher.setAttribute("role", "tablist");
      switcher.setAttribute("aria-label", `Экраны проекта ${proj.title}`);

      const tabButtons = [];
      proj.screens.forEach((sc, idx) => {
        const btn = el("button", `screen-tab${sc.type === "iframe" ? " screen-tab--live" : ""}${idx === 0 ? " is-active" : ""}`, sc.label);
        btn.type = "button";
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(idx === 0));

        btn.addEventListener("click", () => {
          tabButtons.forEach((b) => {
            b.classList.toggle("is-active", b === btn);
            b.setAttribute("aria-selected", String(b === btn));
          });

          if (sc.type === "iframe") {
            img.hidden = true;
            if (!iframeEl) {
              iframeEl = document.createElement("iframe");
              iframeEl.src = sc.src;
              iframeEl.title = sc.alt;
              iframeEl.loading = "lazy";
              iframeEl.setAttribute("allow", "clipboard-write");
              screen.appendChild(iframeEl);
            }
            iframeEl.hidden = false;
            liveHint.hidden = false;
          } else {
            if (iframeEl) iframeEl.hidden = true;
            liveHint.hidden = true;
            img.hidden = false;
            if (img.getAttribute("src") !== sc.src) {
              img.classList.add("is-switching");
              img.onload = () => img.classList.remove("is-switching");
              img.src = sc.src;
              img.alt = sc.alt;
            }
          }
        });

        tabButtons.push(btn);
        switcher.appendChild(btn);
      });

      deviceCol.appendChild(switcher);
      deviceCol.appendChild(liveHint);

      /* Info column */
      const infoCol = el("div", "showcase-info-col");
      infoCol.appendChild(el("span", "project-tag", proj.tag));
      infoCol.appendChild(el("h3", "project-title", proj.title));
      infoCol.appendChild(el("p", "project-subtitle", proj.subtitle));

      const ul = el("ul", "project-highlights");
      proj.highlights.forEach((h) => ul.appendChild(el("li", "", h)));
      infoCol.appendChild(ul);

      const actions = el("div", "project-actions");
      const openBot = el("a", "btn btn--primary btn--md", `Открыть ${proj.botHandle} ↗`);
      openBot.href = proj.botUrl;
      openBot.target = "_blank";
      openBot.rel = "noopener noreferrer";
      actions.appendChild(openBot);

      const wantBtn = el("button", "btn btn--glass btn--md cabochon-btn", "Хочу похожий");
      wantBtn.type = "button";
      wantBtn.addEventListener("click", () => {
        state.calc.tierId = proj.calcTierId;
        state.calc.qty = 1;
        state.calc.note = proj.calcNote;
        const noteEl = document.getElementById("calc-note");
        if (noteEl) noteEl.value = proj.calcNote;
        renderCalculator();
        document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
      });
      actions.appendChild(wantBtn);

      infoCol.appendChild(actions);

      stage.appendChild(deviceCol);
      stage.appendChild(infoCol);
      stack.appendChild(stage);
    });
  }

  /* ===================== CALCULATOR ===================== */
  function getDiscountPct(qty) {
    let pct = 0;
    (CAT.calculator.volumeDiscounts || []).forEach((s) => { if (qty >= s.min && s.pct > pct) pct = s.pct; });
    return pct;
  }

  function computeQuote() {
    const tier = CAT.tiers.find((t) => t.id === state.calc.tierId) || CAT.tiers[0];
    const qty = clamp(state.calc.qty, CAT.calculator.minQty, CAT.calculator.maxQty);
    const unitWord = pluralize(qty, CAT.calculator.unitForms);
    const note = state.calc.note.trim();

    const baseSubtotal = tier.singlePrice * qty;
    const discountPct = getDiscountPct(qty);
    const discountAmount = Math.round((baseSubtotal * discountPct) / 100);
    const total = baseSubtotal - discountAmount;
    const perUnit = qty > 1 ? Math.round(total / qty) : null;

    const briefText = [
      initialClient ? `Клиент: ${initialClient}` : null,
      `Привет! Расчёт по Telegram-разработке:`,
      `• Формат: ${tier.name} (под ключ)`,
      `• Количество: ${qty} ${unitWord}`,
      discountAmount > 0 ? `• Скидка: −${formatRub(discountAmount)} (−${discountPct}%)` : null,
      `• Итого: ${formatRub(total)}${perUnit ? ` (${formatRub(perUnit)}/проект)` : ""}`,
      `• Срок: ${tier.turnaround}`,
      `• Примечание: дальнейшее обслуживание обсуждается отдельно`,
      note ? `• Задача: ${note}` : null
    ].filter(Boolean).join("\n");

    return { tier, qty, unitWord, baseSubtotal, discountPct, discountAmount, total, perUnit, briefText };
  }

  function renderCalculator() {
    const tierGrid = document.getElementById("calc-tier-grid");
    tierGrid.innerHTML = "";
    CAT.tiers.forEach((t) => {
      const btn = el("button", "calc-tier-option");
      btn.type = "button";
      if (t.id === state.calc.tierId) btn.classList.add("is-active");
      btn.appendChild(el("span", "calc-tier-option__name", t.name));
      btn.appendChild(el("span", "calc-tier-option__price", formatRub(t.singlePrice)));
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
    (CAT.calculator.volumeDiscounts || []).forEach((step) => {
      const chip = el("button", "ladder-chip", `от ${step.min} шт · −${step.pct}%`);
      chip.type = "button";
      if (state.calc.qty >= step.min) chip.classList.add("is-unlocked");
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
      dLine.appendChild(el("span", "", `Скидка за объём (−${q.discountPct}%)`));
      dLine.appendChild(el("strong", "", `−${formatRub(q.discountAmount)}`));
      linesWrap.appendChild(dLine);
    }

    const changed = state.lastTotalRendered !== null && state.lastTotalRendered !== q.total;
    renderOdometer(document.getElementById("summary-total"), q.total, changed);
    state.lastTotalRendered = q.total;

    document.getElementById("mobile-bar-total").textContent = formatRub(q.total);
    document.getElementById("summary-per-unit").textContent = q.perUnit ? `${formatRub(q.perUnit)} / проект` : "";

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
  renderPricing();
  renderProjects();
  renderCalculator();
  renderFaq();
  initShareModal();
  wireEvents();
  initDynamicIsland();
  initHeroShader();
  initMagneticButtons();
  initScrollReveal();
})();
