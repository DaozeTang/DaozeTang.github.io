/* dztang.net behaviour: theme, navigation drawer, year rail, project filter,
   honors spark and copy buttons. Visual effects live in fx.js (the shared Voltage kit). */
(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const listen = (mq, fn) => mq.addEventListener ? mq.addEventListener("change", fn) : mq.addListener(fn);

  /* Theme: light → dark → system, shared with the blog through a cookie. */
  const theme = $("#theme-toggle"), scheme = matchMedia("(prefers-color-scheme: light)");
  const modes = ["light", "dark", "system"];
  function setMode(mode, save) {
    if (!modes.includes(mode)) mode = "system";
    const resolved = mode === "system" ? (scheme.matches ? "light" : "dark") : mode;
    root.dataset.themeMode = mode; root.dataset.theme = resolved;
    const meta = $("#meta-theme-color");
    if (meta) meta.content = resolved === "light" ? "#f2f0ea" : "#09090d";
    if (theme) {
      const label = `Theme: ${mode}. Switch to ${modes[(modes.indexOf(mode) + 1) % modes.length]}.`;
      theme.title = label; theme.setAttribute("aria-label", label);
    }
    if (save) {
      try { localStorage.setItem("theme", mode); } catch (_) {}
      if (location.hostname === "dztang.net" || location.hostname.endsWith(".dztang.net")) {
        try { document.cookie = `dzt_theme=${mode}; Domain=.dztang.net; Path=/; Max-Age=31536000; SameSite=Lax`; } catch (_) {}
      }
    }
  }
  setMode(root.dataset.themeMode || "system");
  if (theme) theme.hidden = false;
  if (theme) theme.addEventListener("click", () => {
    const next = modes[(modes.indexOf(root.dataset.themeMode) + 1) % modes.length];
    const apply = () => setMode(next, true);
    if (window.DZFX) window.DZFX.themeSwap(apply, theme); else apply();
  });
  listen(scheme, () => { if (root.dataset.themeMode === "system") setMode("system"); });

  /* Navigation drawer for narrow screens. */
  const burger = $("#nav-burger"), drawer = $("#nav-drawer"), header = $("#site-header");
  if (burger && drawer && header) {
    const mobile = matchMedia("(max-width: 860px)");
    const menu = (open, restore) => {
      const show = open && mobile.matches;
      drawer.hidden = !show;
      header.classList.toggle("is-open", show);
      burger.setAttribute("aria-expanded", String(show));
      burger.setAttribute("aria-label", show ? "Close navigation" : "Open navigation");
      $("use", burger).setAttribute("href", show ? "#i-close" : "#i-menu");
      if (restore) burger.focus();
    };
    root.classList.add("nav-ready");
    burger.addEventListener("click", (e) => {
      const open = drawer.hidden;
      menu(open);
      if (open && e.detail === 0) { const first = $("a", drawer); if (first) first.focus(); }
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !drawer.hidden) menu(false, true); });
    document.addEventListener("click", e => { if (!header.contains(e.target)) menu(false); });
    header.addEventListener("focusout", e => { if (e.relatedTarget && !header.contains(e.relatedTarget)) menu(false); });
    listen(mobile, () => menu(false)); window.addEventListener("pageshow", () => menu(false));
  }

  /* Year rail follows the reader. */
  const groups = $$(".year-block[id]"), rail = $("#year-rail");
  function syncYear() {
    if (!rail) return;
    const visible = groups.filter(g => !g.hidden); let current = visible[0];
    for (const g of visible) { if (g.getBoundingClientRect().top <= 160) current = g; }
    groups.forEach(g => g.classList.toggle("is-current", g === current));
    $$("a", rail).forEach(a => { if (current && a.hash === "#" + current.id) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
  }
  if (rail) { let queued = false; window.addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { syncYear(); queued = false; }); } }, { passive: true }); window.addEventListener("resize", syncYear); syncYear(); }

  /* Project role filter with a sliding indicator. */
  const filters = $("[data-project-filter]");
  if (filters) {
    const entries = $$(".project-entry[data-role]"), buttons = $$("[data-role-filter]", filters);
    const seg = $(".segmented", filters);
    const movePill = () => {
      const active = buttons.find(b => b.getAttribute("aria-pressed") === "true");
      if (!seg || !active) return;
      seg.style.setProperty("--pill-x", active.offsetLeft + "px");
      seg.style.setProperty("--pill-y", (active.offsetTop - 4) + "px");
      seg.style.setProperty("--pill-w", active.offsetWidth + "px");
    };
    function apply(role) {
      let total = 0; entries.forEach(entry => { entry.hidden = role !== "All" && entry.dataset.role !== role; if (!entry.hidden) total++; });
      groups.forEach(group => { group.hidden = !$(".project-entry:not([hidden])", group); const link = rail && $('a[href="#' + group.id + '"]', rail); if (link) link.hidden = group.hidden; });
      buttons.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.roleFilter === role)));
      $("[data-project-empty]").hidden = total > 0; $("[data-filter-note]").textContent = `${total} of ${entries.length} projects`;
      movePill(); syncYear();
    }
    buttons.forEach(btn => btn.addEventListener("click", () => apply(btn.dataset.roleFilter)));
    filters.hidden = false; root.classList.add("seg-ready"); apply("All");
    window.addEventListener("resize", movePill);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);
  }

  /* Honors spark: hovering the card eases the spin from one turn per 22s to
     one per 4s and back. Only the running animation's playback rate changes,
     so the star keeps its current angle instead of jumping. */
  const spark = $(".honors-spark"), honors = spark && spark.closest(".honors");
  if (honors && spark.getAnimations && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const FAST = 22 / 4;
    let rate = 1, target = 1, last = 0, frame = 0;
    const tick = now => {
      const spin = spark.getAnimations().find(a => a.animationName === "spin");
      if (!spin) { frame = 0; return; }
      const dt = last ? Math.min(now - last, 64) : 16; last = now;
      rate += (target - rate) * (1 - Math.exp(-dt / 260));
      if (Math.abs(target - rate) < .005) rate = target;
      if (spin.updatePlaybackRate) spin.updatePlaybackRate(rate); else spin.playbackRate = rate;
      frame = rate === target ? 0 : requestAnimationFrame(tick);
    };
    const ease = to => { target = to; if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };
    honors.addEventListener("pointerenter", () => ease(FAST));
    honors.addEventListener("pointerleave", () => ease(1));
  }

  /* Copy registration numbers. */
  $$("[data-copy]").forEach(btn => {
    const label = $("span", btn); btn.hidden = false; let timer;
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy; let copied = false;
      try { await navigator.clipboard.writeText(value); copied = true; } catch (_) {
        const input = document.createElement("textarea"); input.value = value; input.style.cssText = "position:fixed;opacity:0"; document.body.append(input);
        input.select(); try { copied = document.execCommand("copy"); } catch (_) {} input.remove(); btn.focus();
      }
      clearTimeout(timer); label.textContent = copied ? "Copied" : "Select number to copy";
      $("use", btn).setAttribute("href", copied ? "#i-check" : "#i-copy");
      let live = $("#copy-feedback"); if (!live) { live = document.createElement("span"); live.id = "copy-feedback"; live.setAttribute("role", "status"); live.className = "visually-hidden"; document.body.append(live); }
      live.textContent = copied ? `Copied registration number ${value}.` : "Select the registration number and copy it manually.";
      timer = setTimeout(() => { label.textContent = "Copy"; $("use", btn).setAttribute("href", "#i-copy"); live.textContent = ""; }, 2200);
    });
  });
})();
