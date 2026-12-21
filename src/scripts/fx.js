// Shared by the homepage and the journal. The page owns all text and links.
// Only the temporary guides, selection handles and cursors live on the canvas.
(() => {
  "use strict";
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const header = document.querySelector(".hdr");
  const replay = document.querySelector(".replay");
  const shade = () => header.classList.toggle("is-scrolled", scrollY > 12);
  window.addEventListener("scroll", shade, { passive: true });
  shade();

  function themeSwap(apply, origin) {
    if (motion.matches || !document.startViewTransition) return apply();
    const r = origin.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("vt-theme");
    const change = document.startViewTransition(apply);
    change.ready.then(() => {
      root.animate({ clipPath: [0, radius].map(n => "circle(" + n + "px at " + x + "px " + y + "px)") },
        { duration: 620, easing: "cubic-bezier(.76,0,.24,1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(() => {});
    change.finished.finally(() => root.classList.remove("vt-theme"));
  }
  window.DZFX = { themeSwap };

  if (!root.classList.contains("fx-reveal")) return;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    root.classList.remove("fx-reveal");
    return;
  }
  canvas.className = "agent-layer";
  canvas.setAttribute("aria-hidden", "true");
  canvas.hidden = true;
  document.body.append(canvas);

  const agents = [
    ["Ada", "#ffbf86"], ["Lin", "#a2b6ff"], ["Sol", "#f8d677"], ["Kit", "#a4dfa6"],
    ["Mio", "#ff9b8b"], ["Kai", "#bba8fc"], ["Rio", "#85d8e9"], ["Eve", "#f3acc7"]
  ];
  const clamp = n => Math.min(1, Math.max(0, n));
  const ease = t => 1 - (1 - clamp(t)) ** 3;
  const mix = (a, b, t) => a + (b - a) * t;
  const blue = "#449aff";
  let width, height;
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = root.clientWidth;
    height = innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.font = "10px ui-monospace, monospace";
    ctx.lineJoin = "round";
  }
  resize();

  function label(text, x, y, bg, fg) {
    const w = ctx.measureText(text).width + 10;
    x = Math.max(2, Math.min(x - w / 2, width - w - 2));
    ctx.fillStyle = bg;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, 16, 3);
    else ctx.rect(x, y, w, 16);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.fillText(text, x + 5, y + 11.5);
  }
  const shapes = {
    arrow: new Path2D("M0 0 L14 6 L7.6 8 L5 14Z"),
    drag: new Path2D("M-6 0 H6 M0 -6 V6 M-3 -3 L-6 0 L-3 3 M3 -3 L6 0 L3 3 M-3 -3 L0 -6 L3 -3 M-3 3 L0 6 L3 3"),
    type: new Path2D("M-3 -7 H3 M0 -7 V7 M-3 7 H3")
  };
  function cursor(id, x, y, tool, named, angle = 0) {
    const [name, color] = agents[id % agents.length];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.shadowColor = "#0008";
    ctx.shadowBlur = 3;
    const path = shapes[tool];
    if (tool === "arrow") {
      ctx.strokeStyle = "white";
      ctx.lineWidth = 1.6;
      ctx.stroke(path);
      ctx.fillStyle = color;
      ctx.fill(path);
    } else {
      ctx.strokeStyle = "#222";
      ctx.lineWidth = 3.4;
      ctx.stroke(path);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.stroke(path);
    }
    if (named) {
      ctx.rotate(id % 2 ? .06 : -.06);
      label(name, x > width - 54 ? -25 : 26, 12, color, "#141416");
    }
    ctx.restore();
  }
  function box(x, y, w, h, showSize) {
    if (w < 3 || h < 3) return;
    ctx.lineWidth = 1;
    ctx.strokeStyle = blue;
    ctx.fillStyle = "#449aff0b";
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = "#fff";
    for (const a of [x, x + w]) for (const b of [y, y + h]) {
      ctx.fillRect(a - 3, b - 3, 6, 6);
      ctx.strokeRect(a - 3, b - 3, 6, 6);
    }
    if (showSize) label(Math.round(w) + " × " + Math.round(h), x + w / 2, y + h + 6, blue, "#fff");
  }

  // Sample the laid-out glyphs, including inline links. Revealing with a polygon
  // leaves the DOM, line breaks, selection and screen reader content intact.
  function measureText(el, rect) {
    const nodes = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const points = [];
    while (nodes.nextNode()) {
      const node = nodes.currentNode;
      if (node.parentElement.closest("svg, [aria-hidden=true]")) continue;
      let index = 0;
      for (const ch of node.data) {
        const start = index;
        index += ch.length;
        if (!ch.trim()) continue;
        range.setStart(node, start);
        range.setEnd(node, index);
        const r = range.getBoundingClientRect();
        if (r.height) points.push({ x: r.right - rect.left, y: r.top + r.height / 2 - rect.top });
      }
    }
    const style = getComputedStyle(el);
    const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
    return { points, line };
  }

  const active = new Map();
  let frame = 0, sequence = 0;
  const targets = [
    "[data-stage]", "[data-reveal]", ".brand", ".nav a", ".hero-bio p", ".sec-idx", ".sec-title", ".sec-aside",
    ".opening-links a", ".opening-facts > span", ".foot-fine", ".foot-nav a",
    ".lost-code", ".lost-copy", ".lost .btn", ".rail-link", ".rail-title", ".collaborate",
    ".filter-bar", ".filter", ".search-field", ".dir-card", ".aside-card", ".pager",
    ".search-main", ".post-title", ".post-meta", ".post-tags", ".toc", ".post-nav__card", ".comments__body",
    ".prose > :is(h2,h3,h4,p,ol,ul,blockquote,.code-block,.table-scroll)"
  ].join(",");
  const typeTargets = ".brand, .nav a, .hero-bio p, .sec-title, .sec-idx, .opening-title, .opening-lede, .post-title, [data-reveal=type], [data-reveal=title]";
  const displayTargets = ".opening-title, [data-reveal=title]";
  const all = () => [...document.querySelectorAll(targets)];

  // One clock drives both the clip edge and the cursor. Durations are in ms.
  function enter(el, delay, launch) {
    observer.unobserve(el);
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height || el.matches(":focus-within")) {
      el.classList.remove("fx-pending");
      return;
    }
    const title = el.matches(displayTargets);
    const reading = !!el.closest(".prose");
    const typing = el.matches(typeTargets) && !reading;
    const intro = el.closest(".hero, .cover, .opening");
    const id = sequence++;
    const duration = reading ? 540 : title ? 1950 : typing ?
      Math.min(1820, 1100 + el.textContent.trim().length * 7) : intro ? 1290 : 1110;
    active.set(el, {
      id, typing, title, reading, duration, launch, counter: el.querySelector("[data-count]"),
      start: performance.now() + delay,
      scale: 1, guides: el.matches(".hero-name, .cover-title, .opening-title, .sec-title, .post-title")
    });
    requestTick();
  }

  function finish(el) {
    observer.unobserve(el);
    const counter = active.get(el)?.counter;
    if (counter) counter.textContent = counter.dataset.count;
    active.delete(el);
    el.classList.remove("fx-pending", "fx-building");
    el.style.removeProperty("clip-path");
    el.style.removeProperty("scale");
    el.style.removeProperty("transform-origin");
  }

  function draw(el, job, r, t) {
    const { id, title, reading, guides, launch } = job;
    // Measure after the approach, once the preloaded faces have had time to settle.
    if (job.typing && !job.text && t >= .23) job.text = measureText(el, r);
    const text = job.text;
    const x = r.left, y = r.top, w = r.width / job.scale, h = r.height / job.scale;
    const right = id % 2 === 0;
    const fly = ease(t / .23);
    const drag = ease((t - .23) / .32);
    const write = clamp((t - .39) / (title ? .28 : .42));
    const leave = clamp((t - .83) / .17);
    const show = !reading && width > 540;
    const size = title ? .64 + .36 * ease((t - .67) / .17) : 1;
    const bw = w * size * drag, bh = h * size * drag;
    ctx.save();
    // The first group gathers around the portrait or title, then peels off
    // toward individual elements. Scrolled-in content uses the nearest edge.
    if (launch && fly < 1) {
      const elapsed = t * job.duration;
      const phase = id * 2.4 + Math.min(0, elapsed) * .0026;
      const radius = launch.radius * (1 + .08 * Math.sin(3 * phase));
      const ax = launch.x + radius * Math.cos(phase);
      const ay = launch.y - scrollY + radius * .78 * Math.sin(phase);
      ctx.globalAlpha = clamp((elapsed + 710) / 240);
      cursor(id, mix(ax, x, fly), mix(ay, y, fly), "arrow", false, (phase % (2 * Math.PI) - 1) * (1 - fly));
      ctx.restore();
      return;
    }
    ctx.globalAlpha = clamp(t * 14) * (1 - leave);

    if (guides && t < .63) {
      const reach = ease(t / .36);
      ctx.save();
      ctx.globalAlpha *= clamp((.63 - t) * 4);
      ctx.fillStyle = "#ee744460";
      ctx.fillRect(0, y, width * reach, 1);
      for (const edge of [x, x + w]) ctx.fillRect(edge, y - height * reach, 1, 2 * height * reach);
      cursor(id + 1, width * reach, y, "drag", show && reach < .97);
      ctx.restore();
    }

    if (fly < 1) {
      const from = right ? width + 10 : -10;
      const lift = id % 3 === 0 ? -108 : 100;
      cursor(id, mix(from, x, fly), y + lift * (1 - fly) + 28 * Math.sin(fly * Math.PI), "arrow", false);
      ctx.restore();
      return;
    }

    const typing = text && text.points.length;
    let cx = x + bw, cy = y + bh;
    let tool = "drag";
    let clip;
    if (typing) {
      const count = Math.ceil(text.points.length * write);
      const point = text.points[Math.max(count - 1, 0)];
      const top = Math.max(0, point.y - text.line / 2);
      const bottom = point.y + text.line / 2;
      const end = point.x + 1;
      clip = count === 0 ? "inset(0 100% 0 0)" : write < 1 ?
        "polygon(-2% -5%,102% -5%,102% " + top + "px," + end + "px " + top +
        "px," + end + "px " + bottom + "px,-2% " + bottom + "px)" : "none";
      if (t >= .39 && (!title || t < .67)) {
        tool = "type";
        cx = x + end * size;
        cy = y + point.y * size;
      }
    } else {
      const fill = ease((t - .34) / .39);
      clip = "inset(0 " + ((1 - fill) * 100) + "% " + ((1 - fill) * 100) + "% 0)";
    }

    if (!job.building) {
      job.building = true;
      el.classList.replace("fx-pending", "fx-building");
    }
    if (title) {
      el.style.transformOrigin = "0 0";
      el.style.scale = size;
      job.scale = size;
    }
    el.style.clipPath = clip;
    if (job.counter) {
      const count = String(Math.round(Number(job.counter.dataset.count) * ease((t - .4) / .56)));
      if (job.counter.textContent !== count) job.counter.textContent = count;
    }
    box(x, y, bw, bh, show && bw > 65 && (guides || h > 44 || id % 3 === 1));
    if (leave) tool = "arrow";
    cursor(id, cx + (right ? 48 : -38) * leave, cy + 28 * leave, tool,
      !reading && (show || guides) && t < .77 && (tool === "drag" || guides));
    ctx.restore();
  }

  function tick(now) {
    frame = 0;
    try {
      ctx.clearRect(0, 0, width, height);
      // Read geometry in a batch so sticky headers and scrolling stay aligned.
      const batch = Array.from(active, ([el, job]) => [el, job, el.getBoundingClientRect()]);
      for (const [el, job, r] of batch) {
        const t = (now - job.start) / job.duration;
        if (t >= 1 || r.bottom < 0 || r.top > height || !r.width) finish(el);
        else if (t >= 0 || job.launch) draw(el, job, r, t);
      }
      if (active.size) requestTick();
      else canvas.hidden = true;
    } catch (error) {
      stop();
      console.warn("Reveal disabled", error);
    }
  }
  function requestTick() {
    canvas.hidden = false;
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function schedule(elements, opening) {
    const anchor = opening && document.querySelector(".portrait, .cover-heading");
    const r = anchor && anchor.getBoundingClientRect();
    const center = r && r.top >= 0 && r.bottom < height && {
      x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2,
      radius: Math.min(width * .32, r.width / 2 + 38)
    };
    let order = 0;
    for (const el of elements) {
      const first = opening && el.closest(".hero, .cover, .hdr");
      let delay = Math.min(order * 75, el.closest(".prose") ? 110 : 400);
      if (first) {
        delay = Number(el.dataset.delay ?? Math.min(order * 55, 250));
        if (el.matches(".hero-bio p")) delay = el.previousElementSibling ? 720 : 540;
      } else if (el.closest("[data-stage]") && !el.hasAttribute("data-stage")) {
        delay += 150;
      }
      const launch = center && el.matches(".hero-bio p, .hero-links a, .cover-actions a, .cover-lede, .pin");
      enter(el, delay, launch && center);
      order++;
    }
  }
  let opening = true;
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(e => e.isIntersecting && e.target.classList.contains("fx-pending"));
    try {
      schedule(visible.map(e => e.target), opening);
      opening = false;
    } catch (error) {
      stop();
      console.warn("Reveal unavailable", error);
    }
  });
  function stop() {
    observer.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    active.forEach((_, el) => finish(el));
    document.querySelectorAll(".fx-pending").forEach(el => el.classList.remove("fx-pending"));
    root.classList.remove("fx-reveal", "fx-ready");
    canvas.hidden = true;
    replay.hidden = true;
  }
  try {
    all().forEach(el => {
      el.classList.add("fx-pending");
      observer.observe(el);
    });
    root.classList.add("fx-ready");
    replay.hidden = false;
    replay.addEventListener("click", () => {
      active.forEach((_, el) => finish(el));
      const visible = all().filter(el => {
        const r = el.getBoundingClientRect();
        return r.width && r.top < height && r.bottom > 0;
      });
      visible.forEach(el => el.classList.add("fx-pending"));
      schedule(visible, true);
    });
    // Keyboard focus and direct interaction take precedence.
    const revealTarget = e => {
      let el = e.target.closest(".fx-pending, .fx-building");
      while (el) {
        finish(el);
        el = el.parentElement.closest(".fx-pending, .fx-building");
      }
    };
    document.addEventListener("focusin", revealTarget);
    document.addEventListener("pointerdown", revealTarget);
    window.addEventListener("resize", () => {
      if (root.clientWidth !== width) active.forEach((_, el) => finish(el));
      resize();
    });
    motion.addEventListener("change", stop, { once: true });
    // Release the backing store when a page goes into the back-forward cache.
    window.addEventListener("pagehide", () => { canvas.width = 0; });
    window.addEventListener("pageshow", e => {
      if (e.persisted) { resize(); active.forEach((_, el) => finish(el)); }
    });
  } catch (error) {
    stop();
    console.warn("Reveal unavailable", error);
  }
})();
