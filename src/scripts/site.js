(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const listen = (mq, fn) => mq.addEventListener ? mq.addEventListener("change", fn) : mq.addListener(fn);
  const theme = $("#theme-toggle"), scheme = matchMedia("(prefers-color-scheme: dark)");
  const modes = ["light", "dark", "system"], icons = { light: "sun", dark: "moon", system: "system" };
  function setMode(mode, save) {
    if (!modes.includes(mode)) mode = "light";
    const resolved = mode === "system" ? (scheme.matches ? "dark" : "light") : mode;
    root.dataset.themeMode = mode; root.dataset.theme = resolved;
    const meta = $("#meta-theme-color");
    if (meta) meta.content = resolved === "dark" ? "#172a23" : "#f5f1e4";
    if (theme) {
      const label = `Theme: ${mode}. Switch to ${modes[(modes.indexOf(mode) + 1) % modes.length]}.`;
      theme.title = label; theme.setAttribute("aria-label", label);
      $("use",theme).setAttribute("href", "#i-" + icons[mode]);
    }
    if (save) {
      try { localStorage.setItem("theme", mode); } catch (_) {}
      if (location.hostname === "dztang.net" || location.hostname.endsWith(".dztang.net")) {
        try { document.cookie = `dzt_theme=${mode}; Domain=.dztang.net; Path=/; Max-Age=31536000; SameSite=Lax`; } catch (_) {}
      }
    }
  }
  setMode(root.dataset.themeMode || "light");
  if (theme) { theme.hidden = false; theme.addEventListener("click", () => setMode(modes[(modes.indexOf(root.dataset.themeMode) + 1) % modes.length], true)); }
  listen(scheme, () => { if (root.dataset.themeMode === "system") setMode("system"); });
  const burger = $("#nav-burger"), nav = $("#site-nav"), header = $("#site-header");
  if (burger && nav) {
    const mobile = matchMedia("(max-width: 860px)");
    function menu(open, restore) {
      nav.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open)); burger.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      $("use",burger).setAttribute("href", open ? "#i-close" : "#i-menu");
      if (restore) burger.focus();
    }
    burger.hidden = false; root.classList.add("nav-ready");
    burger.addEventListener("click", () => menu(!nav.classList.contains("open")));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) menu(false, true); });
    document.addEventListener("click", e => { if (!header.contains(e.target)) menu(false); });
    header.addEventListener("focusout", e => { if (e.relatedTarget && !header.contains(e.relatedTarget)) menu(false); });
    listen(mobile, () => menu(false)); window.addEventListener("pageshow", () => menu(false));
  }
  const groups = $$(".year-block[id]"), rail = $("#year-rail");
  function syncYear() {
    if (!rail) return;
    const visible = groups.filter(g => !g.hidden); let current = visible[0];
    for (const g of visible) { if (g.getBoundingClientRect().top <= 120) current = g; }
    $$("a",rail).forEach(a => { if (current && a.hash === "#" + current.id) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
  }
  if (rail) { let queued = false; window.addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { syncYear(); queued = false; }); } }, { passive:true }); window.addEventListener("resize", syncYear); syncYear(); }
  const filters = $("[data-project-filter]");
  if (filters) {
    const entries = $$(".project-entry[data-role]"), buttons = $$("[data-role-filter]", filters);
    function apply(role) {
      let total = 0; entries.forEach(entry => { entry.hidden = role !== "All" && entry.dataset.role !== role; if (!entry.hidden) total++; });
      groups.forEach(group => { group.hidden = !$(".project-entry:not([hidden])", group); const link = rail && $('a[href="#' + group.id + '"]',rail); if (link) link.hidden = group.hidden; });
      buttons.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.roleFilter === role)));
      $("[data-project-empty]").hidden = total > 0; $("[data-filter-note]").textContent = `${total} of ${entries.length} projects`; syncYear();
    }
    buttons.forEach(btn => btn.addEventListener("click", () => apply(btn.dataset.roleFilter))); filters.hidden = false; apply("All");
  }
  $$("[data-copy]").forEach(btn => {
    const label = $("span", btn); btn.hidden = false; let timer;
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy; let copied = false;
      try { await navigator.clipboard.writeText(value); copied = true; } catch (_) {
        const input = document.createElement("textarea");input.value = value;input.style.cssText = "position:fixed;opacity:0";document.body.append(input);
        input.select(); try { copied = document.execCommand("copy"); } catch (_) {} input.remove();btn.focus();
      }
      clearTimeout(timer); label.textContent = copied ? "Copied" : "Select number to copy";
      let live = $("#copy-feedback"); if (!live) {live = document.createElement("span");live.id = "copy-feedback";live.setAttribute("role", "status");live.className = "visually-hidden";document.body.append(live);}
      live.textContent = copied ? `Copied registration number ${value}.` : "Select the registration number and copy it manually.";
      timer = setTimeout(() => { label.textContent = "Copy"; live.textContent = ""; }, 2200);
    });
  });
})();
