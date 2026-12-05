/* Somos Burger — interacción del sitio */
(() => {
  "use strict";
  const D = window.SOMOS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const waLink = (text) => `https://wa.me/${D.wa}?text=${encodeURIComponent(text)}`;
  const money = (n) => "$" + n.toLocaleString("es-AR");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.2-.2-.3-.5-.4Z"/></svg>';

  /* ---------------- storage (never trusted, never required) ---------------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  };

  /* ---------------- year ---------------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------------- intro ---------------- */
  const intro = $("[data-intro]");
  if (intro && !document.documentElement.classList.contains("no-intro")) {
    const t0 = performance.now();
    const done = () => {
      const wait = Math.max(0, 950 - (performance.now() - t0));
      setTimeout(() => { intro.classList.add("is-done"); try { sessionStorage.setItem("sb-intro", "1"); } catch {} }, wait);
    };
    if (document.readyState === "complete") done(); else window.addEventListener("load", done, { once: true });
    setTimeout(() => intro.classList.add("is-done"), 2600);
  }

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  window.addEventListener("DOMContentLoaded", () => {
    if (reduce || !window.Lenis || window.matchMedia("(pointer: coarse)").matches) return;
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true, wheelMultiplier: 0.95 });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    document.addEventListener("click", (ev) => {
      const a = ev.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const el = $(id);
      if (!el) return;
      ev.preventDefault();
      lenis.scrollTo(el, { offset: -(header ? header.offsetHeight + 12 : 0) });
    });
  });

  /* ---------------- header on scroll ---------------- */
  const header = $("[data-header]");
  const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- open / closed (hora de Buenos Aires) ---------------- */
  function baNow() {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: D.tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    const g = (t) => parts.find((p) => p.type === t).value;
    const day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g("weekday")];
    return { day, mins: +g("hour") * 60 + +g("minute") };
  }
  const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  function openState() {
    const { day, mins } = baNow();
    const open = D.open.days;
    const prev = (day + 6) % 7;
    if (open.includes(day) && mins >= D.open.from) return { open: true, text: "Abierto ahora · hasta 00:30", day };
    if (open.includes(prev) && mins < D.open.to) return { open: true, text: "Abierto ahora · hasta 00:30", day: prev };
    if (open.includes(day) && mins < D.open.from) return { open: false, text: "Hoy abrimos a las 19 hs", day };
    let n = (day + 1) % 7, guard = 0;
    while (!open.includes(n) && guard++ < 7) n = (n + 1) % 7;
    const when = n === (day + 1) % 7 ? "mañana" : `el ${DAYS[n]}`;
    return { open: false, text: `Cerrado · abrimos ${when} a las 19 hs`, day };
  }
  function paintStatus() {
    const s = openState();
    $$("[data-status]").forEach((el) => {
      el.classList.toggle("is-open", s.open);
      el.classList.toggle("is-closed", !s.open);
      const t = $("[data-status-text]", el);
      if (t) t.textContent = s.text;
    });
    const today = baNow().day;
    $$("[data-week] [data-day], [data-hours-table] [data-day]").forEach((el) => el.classList.toggle("is-today", +el.dataset.day === today));
    return s;
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------------- panels (menu + pedido) — compact dropdowns ---------------- */
  const toggles = { menu: $$("[data-menu-toggle]"), order: $$("[data-order-toggle]") };
  const firstVisible = (arr) => arr.find((b) => b.offsetParent !== null) || arr[0];
  const panels = { menu: $('[data-panel="menu"]'), order: $('[data-panel="order"]') };
  let openPanel = null;
  function setPanel(name) {
    Object.keys(panels).forEach((k) => {
      const on = k === name;
      panels[k] && panels[k].classList.toggle("is-open", on);
      (toggles[k] || []).forEach((b) => b.setAttribute("aria-expanded", String(on)));
    });
    toggles.menu.forEach((b) => b.setAttribute("aria-label", name === "menu" ? "Cerrar menú" : "Abrir menú"));
    openPanel = name;
    if (name) { closeChat(); const first = $("a, button, textarea", panels[name].querySelector(".panel__body")); first && setTimeout(() => first.focus({ preventScroll: true }), 60); }
  }
  Object.entries(toggles).forEach(([k, btns]) => btns.forEach((btn) => btn.addEventListener("click", (ev) => { ev.stopPropagation(); setPanel(openPanel === k ? null : k); })));
  $$("[data-panel-close]").forEach((b) => b.addEventListener("click", () => { const k = openPanel; setPanel(null); k && firstVisible(toggles[k]).focus(); }));
  document.addEventListener("click", (ev) => {
    if (!openPanel) return;
    const p = panels[openPanel];
    if (p && !p.contains(ev.target) && !ev.target.closest("[data-add]")) setPanel(null);
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key !== "Escape") return;
    if (openPanel) { const k = openPanel; setPanel(null); firstVisible(toggles[k]).focus(); }
    if (chat && chat.classList.contains("is-open")) { closeChat(); firstVisible(chatFabs).focus(); }
  });
  window.addEventListener("resize", () => { if (openPanel === "menu" && window.innerWidth > 1100) setPanel(null); });

  /* ---------------- toast ---------------- */
  const toast = $("[data-toast]");
  let toastT;
  function showToast(html, ms = 3200) {
    if (!toast) return;
    toast.innerHTML = html;
    toast.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove("is-on"), ms);
  }

  /* ---------------- pedido ---------------- */
  let order = store.get("somos-order", {});
  let note = store.get("somos-note", "");
  Object.keys(order).forEach((k) => { if (!D.items[k] || order[k] < 1) delete order[k]; });
  const countEls = $$("[data-order-count]");
  const body = $("[data-order-body]");

  function save() { store.set("somos-order", order); store.set("somos-note", note); }
  function totalQty() { return Object.values(order).reduce((a, b) => a + b, 0); }
  function add(id, n = 1) {
    order[id] = Math.max(0, (order[id] || 0) + n);
    if (!order[id]) delete order[id];
    save(); render();
  }
  function message() {
    const lines = Object.entries(order).map(([id, q]) => `• ${q} × ${D.items[id].name}`);
    let msg = `Hola Somos Burger! 🍔 Quiero hacer este pedido:\n${lines.join("\n")}`;
    const known = Object.entries(order).filter(([id]) => D.items[id].price);
    if (known.length) {
      const sub = known.reduce((a, [id, q]) => a + D.items[id].price * q, 0);
      msg += `\n\nPromos: ${money(sub)}` + (known.length < Object.keys(order).length ? " + lo demás a confirmar" : "");
    }
    if (note.trim()) msg += `\n\nAclaraciones / dirección: ${note.trim()}`;
    return msg;
  }
  function render() {
    const q = totalQty();
    countEls.forEach((c) => { c.textContent = q; c.dataset.count = q; });
    $$("[data-add]").forEach((b) => b.classList.toggle("is-added", !!order[b.dataset.add]));
    if (!body) return;
    if (!q) {
      body.innerHTML = `<div class="order-empty"><img src="/assets/img/somos-mascota.webp" alt="" width="110" height="93"><p>Todavía no agregaste nada.</p><p style="margin-top:.75rem"><a class="link-arrow" href="/carta">Ir a la carta</a></p></div>`;
      return;
    }
    const rows = Object.entries(order).map(([id, n]) => {
      const it = D.items[id];
      const meta = it.price ? `${money(it.price)} c/u` : `${it.cat} · precio por WhatsApp`;
      return `<li><div><div class="name">${esc(it.name)}</div><div class="meta">${esc(meta)}</div></div>
        <div class="qty" role="group" aria-label="Cantidad de ${esc(it.name)}"><button type="button" data-q="${id}" data-d="-1" aria-label="Quitar uno">−</button><output>${n}</output><button type="button" data-q="${id}" data-d="1" aria-label="Agregar uno">+</button></div></li>`;
    }).join("");
    const known = Object.entries(order).filter(([id]) => D.items[id].price);
    const sub = known.reduce((a, [id, n]) => a + D.items[id].price * n, 0);
    const allKnown = known.length === Object.keys(order).length;
    const totalTxt = known.length ? `<strong>${money(sub)}</strong>` : `<strong>A confirmar</strong>`;
    const totalLbl = allKnown ? "Total estimado" : known.length ? "Promos (resto a confirmar)" : "Total";
    body.innerHTML = `<ul class="order-list">${rows}</ul>
      <div class="order-note"><label for="order-note">Aclaraciones y dirección</label><textarea class="field" id="order-note" rows="2" maxlength="300" placeholder="Ej: sin cebolla · calle y altura">${esc(note)}</textarea></div>
      <div class="order-total"><span>${totalLbl}</span>${totalTxt}</div>
      <div class="order-actions"><a class="btn btn--block" data-send href="${waLink(message())}" target="_blank" rel="noopener">${ICON_WA}Enviar pedido por WhatsApp</a>
      <button class="order-clear" type="button" data-clear>Vaciar pedido</button></div>`;
  }
  if (body) {
    body.addEventListener("click", (ev) => {
      const qb = ev.target.closest("[data-q]");
      if (qb) { add(qb.dataset.q, +qb.dataset.d); return; }
      if (ev.target.closest("[data-clear]")) {
        const backup = { ...order };
        order = {}; save(); render();
        showToast(`Pedido vacío <button type="button" data-undo>Deshacer</button>`, 5000);
        const u = $("[data-undo]", toast);
        u && u.addEventListener("click", () => { order = backup; save(); render(); toast.classList.remove("is-on"); });
      }
    });
    body.addEventListener("input", (ev) => {
      if (ev.target.id !== "order-note") return;
      note = ev.target.value; save();
      const s = $("[data-send]", body); if (s) s.href = waLink(message());
    });
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-add]");
    if (!b) return;
    const id = b.dataset.add;
    if (!D.items[id]) return;
    add(id, 1);
    toggles.order.forEach((t) => { t.classList.remove("bump"); void t.offsetWidth; t.classList.add("bump"); });
    showToast(`✓ ${esc(D.items[id].name)} agregado <button type="button" data-open-order>Ver pedido</button>`);
    const o = $("[data-open-order]", toast);
    o && o.addEventListener("click", (e2) => { e2.stopPropagation(); toast.classList.remove("is-on"); setPanel("order"); });
  });
  render();

  /* ---------------- carta: categoría activa ---------------- */
  const catLinks = $$("[data-cat-link]");
  if (catLinks.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        catLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    catLinks.forEach((a) => { const s = $(a.getAttribute("href")); s && io.observe(s); });
  }

  /* ---------------- reveal ---------------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add("is-in"));

  /* ---------------- videos: play only on screen ---------------- */
  $$("video[data-autoplay]").forEach((v) => {
    if (reduce) { v.removeAttribute("autoplay"); v.controls = true; v.preload = "metadata"; return; }
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver((en) => en.forEach((x) => {
      if (x.isIntersecting) { v.preload = "auto"; const p = v.play(); p && p.catch(() => { v.controls = true; }); }
      else v.pause();
    }), { threshold: 0.25 }).observe(v);
  });

  /* ---------------- embers ---------------- */
  const cv = $("[data-embers]");
  if (cv && !reduce) {
    const ctx = cv.getContext("2d");
    let w, h, dpr, parts = [], raf, visible = true;
    const N = () => Math.min(90, Math.round((w * h) / 16000));
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = Array.from({ length: N() }, () => spawn(true));
    }
    function spawn(init) {
      return { x: w * (0.35 + Math.random() * 0.65), y: init ? Math.random() * h : h + 10, r: 0.6 + Math.random() * 2.2, vy: 0.35 + Math.random() * 1.1, vx: (Math.random() - 0.5) * 0.4, life: 0, max: 220 + Math.random() * 260, hue: 25 + Math.random() * 30, s: Math.random() * 6.28 };
    }
    function tick() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.life++; p.y -= p.vy; p.s += 0.03; p.x += p.vx + Math.sin(p.s) * 0.35;
        const a = Math.max(0, Math.min(1, p.life / 40)) * Math.max(0, 1 - p.life / p.max);
        if (p.life > p.max || p.y < -10) { parts[i] = spawn(false); continue; }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `hsla(${p.hue},100%,70%,${a})`);
        g.addColorStop(1, `hsla(${p.hue},100%,50%,0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
      }
      raf = visible ? requestAnimationFrame(tick) : null;
    }
    size(); tick();
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(size, 150); });
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && !raf) tick(); }).observe(cv);
  }

  /* ================= CHAT ================= */
  const chat = $("[data-chat]");
  const chatFabs = $$("[data-chat-toggle]");
  const chatFab = chatFabs[0];
  const log = $("[data-chat-log]");
  const chipsEl = $("[data-chat-chips]");
  const form = $("[data-chat-form]");
  let started = false;

  function openChat() {
    if (!chat) return;
    setPanel(null);
    chat.classList.add("is-open");
    chatFabs.forEach((b) => b.setAttribute("aria-expanded", "true"));
    nudge && nudge.classList.remove("is-on");
    store.set("somos-chat-seen", 1);
    if (!started) { started = true; greet(); }
    setTimeout(() => $("#chat-input") && $("#chat-input").focus({ preventScroll: true }), 120);
  }
  function closeChat() {
    if (!chat || !chat.classList.contains("is-open")) return;
    chat.classList.remove("is-open");
    chatFabs.forEach((b) => b.setAttribute("aria-expanded", "false"));
  }
  chatFabs.forEach((b) => b.addEventListener("click", (ev) => { ev.stopPropagation(); chat.classList.contains("is-open") ? closeChat() : openChat(); }));
  $("[data-chat-close]") && $("[data-chat-close]").addEventListener("click", () => { closeChat(); firstVisible(chatFabs).focus(); });
  document.addEventListener("click", (ev) => { if (chat && chat.classList.contains("is-open") && !chat.contains(ev.target) && !ev.target.closest("[data-chat-toggle]") && !ev.target.closest("[data-toast]")) closeChat(); });

  const nudge = $("[data-chat-nudge]");
  if (nudge && !store.get("somos-chat-seen", 0)) {
    setTimeout(() => { if (!started) nudge.classList.add("is-on"); }, 6000);
    setTimeout(() => nudge.classList.remove("is-on"), 14000);
  }

  function push(html, who = "bot") {
    const m = document.createElement("div");
    m.className = `msg msg--${who}`;
    m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }
  function botSay(html, after) {
    const t = document.createElement("div");
    t.className = "typing"; t.innerHTML = "<i></i><i></i><i></i>";
    log.appendChild(t); log.scrollTop = log.scrollHeight;
    setTimeout(() => { t.remove(); push(html); after && after(); }, reduce ? 0 : 420 + Math.min(700, html.length * 3));
  }
  const CHIPS = [
    ["🕖 Horarios", "horarios"], ["🍔 La carta", "carta"], ["🔥 Promos", "promos"], ["📲 Cómo pido", "pedir"],
    ["🛵 Envíos", "envio"], ["📍 Dónde están", "donde"], ["💬 WhatsApp", "whatsapp"],
  ];
  function chips() {
    chipsEl.innerHTML = CHIPS.map(([l, k]) => `<button class="chip" type="button" data-k="${k}">${l}</button>`).join("");
  }
  const waBtn = (txt, label = "Escribir por WhatsApp") => `<a class="btn btn--sm msg-cta" href="${waLink(txt)}" target="_blank" rel="noopener">${ICON_WA}${label}</a>`;

  const A = {
    horarios() {
      const s = openState();
      return `Abrimos <b>jueves, viernes, sábado y domingo de 19:00 a 00:30 hs</b>. Lunes a miércoles descansamos.<br><br>${s.open ? "🟢 <b>Ahora estamos abiertos.</b>" : "🔴 " + esc(s.text) + "."}`;
    },
    carta() {
      const list = D.menu.map((c) => `<b>${esc(c.name)}</b><ul>${c.items.map((id) => `<li><span>${esc(D.items[id].name)}</span><span>x WhatsApp</span></li>`).join("")}</ul>`).join("<br>");
      return `Esto es lo que tenemos:<br><br>${list}<br><a href="/carta">Ver la carta completa →</a>`;
    },
    promos() {
      const list = D.promos.map((id) => { const p = D.items[id]; return `<li><span>${esc(p.name)}</span><span>${p.price ? money(p.price) : "consultar"}</span></li>`; }).join("");
      return `Las promos de la casa:<ul>${list}</ul><br>Todas para dos, con gaseosa de 1,5 L. <a href="/promos">Ver detalle →</a>`;
    },
    pedir() {
      return `Re fácil: <b>1)</b> tocá <b>Agregar</b> en lo que quieras de la carta, <b>2)</b> abrí tu pedido (la bolsita de arriba) y <b>3)</b> mandalo por WhatsApp. También podés escribirnos directo al <b>${D.waHuman}</b>.<br>${waBtn("Hola Somos Burger! Quiero hacer un pedido 🍔", "Pedir ahora")}`;
    },
    envio() {
      return `Sí, hacemos envíos 🛵. El costo y la zona los coordinamos cuando nos escribís. La <b>Superpromo Clásica</b> viene con <b>envío gratis</b>.<br>${waBtn("Hola! Quería consultar por el envío a mi dirección")}`;
    },
    donde() {
      return `Estamos en <b>Libertad, partido de Merlo</b> (Buenos Aires). Escribinos y te pasamos todos los datos.<br>${waBtn("Hola! ¿Me pasan la dirección?")}`;
    },
    whatsapp() {
      return `Nuestro WhatsApp es <b>${D.waHuman}</b>. Respondemos en el horario de atención.<br>${waBtn("Hola Somos Burger! 👋")}`;
    },
    instagram() {
      return `Seguinos en <a href="${D.ig}" target="_blank" rel="noopener">${esc(D.igHandle)}</a>: ahí subimos las promos nuevas y los sorteos.`;
    },
    precio() {
      return `Los precios de la carta los actualizamos seguido, por eso te los confirmamos por WhatsApp. Lo que sí tiene precio publicado son las promos: ${D.promos.filter((id) => D.items[id].price).map((id) => `<b>${esc(D.items[id].name)}</b> ${money(D.items[id].price)}`).join(" · ")}.<br>${waBtn("Hola! ¿Me pasan los precios de la carta?", "Pedir precios")}`;
    },
    pago() {
      return `Los medios de pago te los confirmamos por WhatsApp cuando hacés el pedido.<br>${waBtn("Hola! ¿Qué medios de pago aceptan?")}`;
    },
    hola() { return `¡Hola! 👋 ¿Qué andás buscando? Elegí una opción abajo o escribime.`; },
    gracias() { return `¡De nada! Cuando quieras, acá estamos. 🍔🔥`; },
    item(id) {
      const it = D.items[id];
      return `<b>${esc(it.name)}</b>: ${esc(it.desc)}${it.price ? ` <b>${money(it.price)}</b>.` : " El precio te lo pasamos por WhatsApp."}<br><button class="btn btn--sm msg-cta" type="button" data-add="${id}">+ Agregar al pedido</button>`;
    },
    fallback() {
      return `Mmm, esa no la sé 🤔. Probá con <b>horarios</b>, <b>carta</b>, <b>promos</b> o <b>envíos</b>, o preguntale directo al equipo:<br>${waBtn("Hola Somos Burger! Tengo una consulta")}`;
    },
  };
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const RULES = [
    [/\b(hola|buenas|holis|que tal|hey)\b/, "hola"],
    [/gracias|genial|joya|buenisimo|dale/, "gracias"],
    [/horari|abre|abren|abierto|cierra|cierran|hora|dias|cuando|hoy/, "horarios"],
    [/promo|combo|oferta|soberan|imperdible/, "promos"],
    [/precio|cuanto|sale|cuesta|valor|\$/, "precio"],
    [/envio|envian|delivery|mandan|llevan|reparto|domicilio/, "envio"],
    [/donde|direcc|ubicac|local|merlo|libertad|zona|retiro|retirar/, "donde"],
    [/pago|tarjeta|efectivo|transfer|mercado ?pago/, "pago"],
    [/pedi|pedido|ordenar|como compro|comprar|encargar/, "pedir"],
    [/whats|wsp|wpp|telefono|numero|celu|llamar/, "whatsapp"],
    [/insta|redes|ig\b/, "instagram"],
    [/carta|menu|que tienen|que venden|hamburg|burger|papas|bebida|gaseosa/, "carta"],
  ];
  function findItem(q) {
    const keys = { "doble": "doble-queso", "queso": "doble-queso", "broke": "la-broke", "clasica": "clasica", "jamon": "jamon-queso", "salchi": "salchipapa", "cheddar": "papas-cheddar", "gaseosa": "gaseosa" };
    for (const k in keys) if (q.includes(k)) return keys[k];
    return null;
  }
  function answer(raw) {
    const q = norm(raw);
    if (/promo|combo/.test(q)) return A.promos();
    const it = findItem(q);
    if (it && !/carta|menu/.test(q)) return A.item(it);
    for (const [re, k] of RULES) if (re.test(q)) return A[k]();
    return A.fallback();
  }
  function greet() {
    const s = openState();
    botSay(`¡Hola! Soy el bot de <b>Somos Burger</b> 🍔🔥<br>${s.open ? "Estamos <b>abiertos</b>, ¿qué te pido?" : esc(s.text) + ", pero te ayudo igual."} Preguntame por horarios, la carta, promos o cómo pedir.`, chips);
  }
  chipsEl && chipsEl.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-k]");
    if (!b) return;
    push(esc(b.textContent.replace(/^\S+\s/, "")), "me");
    botSay(A[b.dataset.k]());
  });
  form && form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const inp = form.q, v = inp.value.trim();
    if (!v) return;
    push(esc(v), "me"); inp.value = "";
    botSay(answer(v));
  });
})();
