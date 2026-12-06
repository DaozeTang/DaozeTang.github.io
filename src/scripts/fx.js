/* ============================================================================
   Voltage kit · fx.js
   Shared visual effects for dztang.net and blog.dztang.net. Everything here is
   progressive enhancement: pages read and navigate without it, and reduced
   motion keeps the field still and skips entrance animation.
   Keep identical in both repositories (npm run kit:check).
   ========================================================================= */
(function () {
    "use strict";

    var root = document.documentElement;
    var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    var fineQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    var still = reduceQuery.matches;
    var each = function (selector, fn) { Array.prototype.forEach.call(document.querySelectorAll(selector), fn); };
    var listen = function (query, fn) {
        if (query.addEventListener) query.addEventListener("change", fn); else if (query.addListener) query.addListener(fn);
    };

    /* ------------------------------------------------------------------ header */
    var header = document.querySelector(".hdr");
    if (header) {
        var syncHeader = function () { header.classList.toggle("is-scrolled", window.scrollY > 16); };
        window.addEventListener("scroll", syncHeader, { passive: true });
        syncHeader();
    }

    /* ------------------------------------------------------------------ reveal */
    var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    if (still || !("IntersectionObserver" in window)) {
        root.classList.remove("fx-reveal");
    } else if (reveals.length) {
        each("[data-stagger]", function (group) {
            Array.prototype.forEach.call(group.querySelectorAll("[data-reveal]"), function (el, i) {
                el.style.setProperty("--i", String(Math.min(i, 10)));
            });
        });
        root.classList.add("fx-reveal");
        var revealer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-in");
                revealer.unobserve(entry.target);
            });
        }, { rootMargin: "0px 0px -7% 0px", threshold: 0 });
        reveals.forEach(function (el) { revealer.observe(el); });
        window.addEventListener("beforeprint", function () { reveals.forEach(function (el) { el.classList.add("is-in"); }); });
    }

    /* --------------------------------------------------------------- spotlight */
    if (fineQuery.matches) {
        var spotTarget = null, spotX = 0, spotY = 0, spotQueued = false;
        document.addEventListener("pointermove", function (event) {
            var el = event.target && event.target.closest ? event.target.closest(".spot") : null;
            if (!el) return;
            spotTarget = el; spotX = event.clientX; spotY = event.clientY;
            if (spotQueued) return;
            spotQueued = true;
            window.requestAnimationFrame(function () {
                spotQueued = false;
                var rect = spotTarget.getBoundingClientRect();
                spotTarget.style.setProperty("--mx", (spotX - rect.left).toFixed(1) + "px");
                spotTarget.style.setProperty("--my", (spotY - rect.top).toFixed(1) + "px");
            });
        }, { passive: true });
    }

    /* -------------------------------------------------------- tilt and magnet */
    each("[data-tilt]", function (el) {
        if (!fineQuery.matches) return;
        var max = parseFloat(el.getAttribute("data-tilt")) || 7;
        var frame = 0;
        el.addEventListener("pointermove", function (event) {
            if (still) return;
            var rect = el.getBoundingClientRect();
            var px = (event.clientX - rect.left) / rect.width - 0.5;
            var py = (event.clientY - rect.top) / rect.height - 0.5;
            window.cancelAnimationFrame(frame);
            frame = window.requestAnimationFrame(function () {
                el.style.setProperty("--ry", (px * max).toFixed(2) + "deg");
                el.style.setProperty("--rx", (-py * max).toFixed(2) + "deg");
                el.style.setProperty("--gx", ((px + 0.5) * 100).toFixed(1) + "%");
                el.style.setProperty("--gy", ((py + 0.5) * 100).toFixed(1) + "%");
            });
        });
        el.addEventListener("pointerleave", function () {
            window.cancelAnimationFrame(frame);
            el.style.setProperty("--rx", "0deg");
            el.style.setProperty("--ry", "0deg");
        });
    });

    each("[data-magnetic]", function (el) {
        if (!fineQuery.matches) return;
        el.addEventListener("pointermove", function (event) {
            if (still) return;
            var rect = el.getBoundingClientRect();
            var x = event.clientX - rect.left - rect.width / 2;
            var y = event.clientY - rect.top - rect.height / 2;
            el.style.translate = (x * 0.16).toFixed(1) + "px " + (y * 0.26).toFixed(1) + "px";
        });
        el.addEventListener("pointerleave", function () { el.style.translate = ""; });
    });

    /* ---------------------------------------------------------------- counters */
    var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
    if (counters.length && !still && "IntersectionObserver" in window) {
        var runCounter = function (el) {
            var start = performance.now(), duration = 1500;
            (function step(now) {
                var k = Math.min(1, (now - start) / duration);
                var eased = 1 - Math.pow(1 - k, 4);
                el._fxVisual.textContent = k >= 1 ? el._fxFinal : Math.round(el._fxTarget * eased).toLocaleString("en-US");
                if (k < 1) window.requestAnimationFrame(step);
            })(start);
        };
        var counterWatch = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                counterWatch.unobserve(entry.target);
                runCounter(entry.target);
            });
        }, { threshold: 0.5 });
        counters.forEach(function (el) {
            var target = parseFloat(el.getAttribute("data-count"));
            if (!isFinite(target)) return;
            var final = el.textContent.trim();
            var spoken = document.createElement("span");
            spoken.className = "visually-hidden";
            spoken.textContent = final;
            var visual = document.createElement("span");
            visual.setAttribute("aria-hidden", "true");
            visual.textContent = "0";
            el.textContent = "";
            el.appendChild(spoken);
            el.appendChild(visual);
            el._fxVisual = visual; el._fxFinal = final; el._fxTarget = target;
            counterWatch.observe(el);
        });
    }

    /* ------------------------------------------------------------------- clock */
    each("[data-clock]", function (el) {
        var format;
        try {
            format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: el.getAttribute("data-clock") });
        } catch (e) { return; }
        var tick = function () { el.textContent = format.format(new Date()); };
        tick();
        window.setInterval(tick, 1000);
    });

    /* ---------------------------------------------------------------- scramble */
    var GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/";
    function scramble(el) {
        if (still || el._fxBusy) return;
        var text = el._fxText || (el._fxText = el.textContent);
        var frame = 0, total = text.length + 10;
        el._fxBusy = true;
        var timer = window.setInterval(function () {
            frame += 1;
            var out = "";
            for (var i = 0; i < text.length; i++) {
                var ch = text.charAt(i);
                out += (ch === " " || i < frame - 8) ? ch : GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
            }
            el.textContent = out;
            if (frame >= total) { window.clearInterval(timer); el.textContent = text; el._fxBusy = false; }
        }, 32);
    }
    each("[data-scramble]", function (el) {
        el.setAttribute("aria-label", el.textContent);
        var host = el.closest("a, button") || el;
        host.addEventListener("pointerenter", function () { scramble(el); });
        if (el.hasAttribute("data-scramble-load")) window.setTimeout(function () { scramble(el); }, 450);
    });

    /* ------------------------------------------------------------------- field */
    // Thermal topography: domain-warped value noise, coloured from the CSS
    // palette (--field-*), cut by contour lines, nudged by the pointer.
    var VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    var FRAG = [
        "#ifdef GL_FRAGMENT_PRECISION_HIGH",
        "precision highp float;",
        "#else",
        "precision mediump float;",
        "#endif",
        "uniform vec2 R;uniform float T;uniform vec3 M;uniform vec3 F;",
        "uniform vec3 A;uniform vec3 B;uniform vec3 C;uniform vec3 D;uniform vec3 G;uniform vec3 L;",
        "uniform float S;uniform float Z;uniform float E;uniform float Q;",
        "float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}",
        "float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);",
        "return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),u.x),u.y);}",
        "float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);",
        "for(int i=0;i<5;i++){v+=a*n(p);p=r*p*2.03+vec2(1.7,9.2);a*=.5;}return v;}",
        "void main(){",
        " float s=min(R.x,R.y);",
        " vec2 p=(gl_FragCoord.xy-.5*R)/s*Z;",
        " vec2 m=(M.xy-.5)*R/s*Z;",
        " vec2 fo=(F.xy-.5)*R/s*Z;",
        " float t=T*.045+S;",
        " vec2 d=p-m;float md=exp(-dot(d,d)*2.2/(Z*Z))*M.z;",
        " vec2 q=vec2(fbm(p*1.15+vec2(t,-t*.6)),fbm(p*1.15+vec2(4.1,1.7)-t*.8));",
        " vec2 w=vec2(fbm(p*1.35+3.*q+vec2(1.7,9.2)+t*.9),fbm(p*1.35+3.*q+vec2(8.3,2.8)-t*.7));",
        " w+=d*md*.8;",
        " float f=fbm(p*1.1+2.6*w);",
        " vec2 df=p-fo;float focus=F.z*exp(-dot(df,df)*3.2/(Z*Z));",
        " float v=f+.12*q.x+focus+md*.2;",
        " float th=.67-E;",
        " float k=clamp((v-th)/.14,0.,1.);",
        " float k2=mix(k,floor(k*6.+.5)/6.,.7);",
        " vec3 c=mix(A,B,smoothstep(0.,.38,k2));",
        " c=mix(c,C,smoothstep(.34,.68,k2));",
        " c=mix(c,D,smoothstep(.66,1.,k2));",
        " float e=smoothstep(th,th+.012,v);",
        " float halo=smoothstep(th-.12,th,v)*(1.-e);",
        " vec3 col=mix(G,A,halo*halo*.28);",
        " col=mix(col,c,e);",
        " float band=v*22.;",
        " float ln=1.-smoothstep(.02,.09,abs(fract(band)-.5));",
        " col=mix(col,mix(L,G,e),ln*(.085+.16*e)*Q);",
        " col+=(h(gl_FragCoord.xy+fract(T*.37)*91.)-.5)*.045;",
        " gl_FragColor=vec4(col,1.);",
        "}"
    ].join("\n");

    var fields = [];
    var pointer = { x: -1, y: -1, active: false };

    function parseColor(value, fallback) {
        var v = String(value || "").trim();
        var m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
        if (m) {
            var hex = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
            return [parseInt(hex.slice(0, 2), 16) / 255, parseInt(hex.slice(2, 4), 16) / 255, parseInt(hex.slice(4, 6), 16) / 255];
        }
        m = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
        if (m) return [m[1] / 255, m[2] / 255, m[3] / 255];
        return fallback;
    }

    function Field(host) {
        this.host = host;
        this.visible = false;
        this.time = parseFloat(host.getAttribute("data-field-time")) || 26;
        this.mouse = [0.68, 0.42, 0];
        var focus = (host.getAttribute("data-field-focus") || "0.72,0.45,0.18").split(",").map(parseFloat);
        this.focus = [focus[0] || 0.5, focus[1] || 0.5, focus[2] || 0];
        this.zoom = parseFloat(host.getAttribute("data-field-zoom")) || 1;
        this.energy = parseFloat(host.getAttribute("data-field-energy")) || 0;
        this.seed = parseFloat(host.getAttribute("data-field-seed")) || 0;
        this.lines = host.hasAttribute("data-field-lines") ? parseFloat(host.getAttribute("data-field-lines")) : 1;
        var canvas = document.createElement("canvas");
        canvas.setAttribute("aria-hidden", "true");
        var gl = null;
        try {
            var opts = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true, preserveDrawingBuffer: false };
            gl = canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts);
        } catch (e) { gl = null; }
        if (!gl) { this.dead = true; return; }
        var compile = function (type, src) {
            var sh = gl.createShader(type);
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
        };
        var vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG);
        if (!vs || !fs) { this.dead = true; return; }
        var prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { this.dead = true; return; }
        gl.useProgram(prog);
        var buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(prog, "p");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        this.u = {};
        var self = this;
        "R T M F A B C D G L S Z E Q".split(" ").forEach(function (name) { self.u[name] = gl.getUniformLocation(prog, name); });
        this.gl = gl;
        this.canvas = canvas;
        canvas.addEventListener("webglcontextlost", function (event) { event.preventDefault(); self.dead = true; host.classList.remove("is-live"); });
        host.appendChild(canvas);
        this.readPalette();
        this.resize();
    }

    Field.prototype.readPalette = function () {
        var style = window.getComputedStyle(this.host);
        var get = function (name, fb) { return parseColor(style.getPropertyValue(name), fb); };
        this.palette = {
            A: get("--field-a", [0.42, 0.29, 1]),
            B: get("--field-b", [1, 0.24, 0.54]),
            C: get("--field-c", [1, 0.48, 0.18]),
            D: get("--field-d", [0.84, 1, 0.24]),
            G: get("--field-bg", [0.035, 0.035, 0.05]),
            L: get("--field-line", [0.96, 0.96, 0.94])
        };
    };

    Field.prototype.resize = function () {
        if (this.dead) return;
        var rect = this.host.getBoundingClientRect();
        var w = Math.max(1, rect.width), h = Math.max(1, rect.height);
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var scale = Math.min(dpr * 0.62, Math.sqrt(460000 / (w * h)));
        this.canvas.width = Math.max(2, Math.round(w * scale));
        this.canvas.height = Math.max(2, Math.round(h * scale));
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        this.draw();
    };

    Field.prototype.draw = function () {
        if (this.dead) return;
        var gl = this.gl, u = this.u, p = this.palette;
        gl.uniform2f(u.R, this.canvas.width, this.canvas.height);
        gl.uniform1f(u.T, this.time);
        gl.uniform3f(u.M, this.mouse[0], this.mouse[1], this.mouse[2]);
        gl.uniform3f(u.F, this.focus[0], 1 - this.focus[1], this.focus[2]);
        gl.uniform3fv(u.A, p.A); gl.uniform3fv(u.B, p.B); gl.uniform3fv(u.C, p.C);
        gl.uniform3fv(u.D, p.D); gl.uniform3fv(u.G, p.G); gl.uniform3fv(u.L, p.L);
        gl.uniform1f(u.S, this.seed);
        gl.uniform1f(u.Z, this.zoom);
        gl.uniform1f(u.E, this.energy);
        gl.uniform1f(u.Q, this.lines);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!this.host.classList.contains("is-live")) this.host.classList.add("is-live");
    };

    Field.prototype.step = function (dt) {
        var rect = this.host.getBoundingClientRect();
        var inside = pointer.active && pointer.x >= rect.left && pointer.x <= rect.right && pointer.y >= rect.top && pointer.y <= rect.bottom;
        var tx = inside ? (pointer.x - rect.left) / rect.width : this.mouse[0];
        var ty = inside ? 1 - (pointer.y - rect.top) / rect.height : this.mouse[1];
        var k = 1 - Math.pow(0.0025, dt);
        this.mouse[0] += (tx - this.mouse[0]) * k;
        this.mouse[1] += (ty - this.mouse[1]) * k;
        this.mouse[2] += ((inside ? 1 : 0) - this.mouse[2]) * (1 - Math.pow(0.05, dt));
        this.time += dt;
        this.draw();
    };

    var lastFrame = 0, running = false;
    function loop(now) {
        var dt = Math.min(0.05, (now - lastFrame) / 1000 || 0.016);
        lastFrame = now;
        var any = false;
        fields.forEach(function (f) { if (f.visible && !f.dead) { f.step(dt); any = true; } });
        if (any && !still && !document.hidden) window.requestAnimationFrame(loop);
        else running = false;
    }
    function kick() {
        if (still) { fields.forEach(function (f) { f.draw(); }); return; }
        if (running) return;
        running = true;
        lastFrame = performance.now();
        window.requestAnimationFrame(loop);
    }

    var hosts = document.querySelectorAll("[data-field]");
    if (hosts.length && "IntersectionObserver" in window) {
        var sight = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var field = entry.target._fxField;
                if (!field) {
                    if (!entry.isIntersecting) return;
                    field = entry.target._fxField = new Field(entry.target);
                    if (field.dead) return;
                    fields.push(field);
                    if ("ResizeObserver" in window) new ResizeObserver(function () { field.resize(); }).observe(entry.target);
                }
                field.visible = entry.isIntersecting;
            });
            kick();
        }, { rootMargin: "80px 0px" });
        Array.prototype.forEach.call(hosts, function (host) { sight.observe(host); });

        window.addEventListener("pointermove", function (event) { pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true; }, { passive: true });
        document.addEventListener("pointerleave", function () { pointer.active = false; });
        document.addEventListener("visibilitychange", function () { if (!document.hidden) kick(); });
        listen(reduceQuery, function (event) { still = event.matches; kick(); });
        new MutationObserver(function () {
            fields.forEach(function (f) { f.readPalette(); f.draw(); });
        }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    }

    /* ------------------------------------------------------------ theme swap */
    // Circular reveal from the toggle when View Transitions are available.
    function themeSwap(apply, origin) {
        if (still || typeof document.startViewTransition !== "function") { apply(); return; }
        var x = window.innerWidth - 48, y = 40;
        if (origin && origin.getBoundingClientRect) {
            var r = origin.getBoundingClientRect();
            x = r.left + r.width / 2; y = r.top + r.height / 2;
        }
        var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        root.classList.add("vt-theme");
        var transition = document.startViewTransition(function () {
            apply();
            fields.forEach(function (f) { f.readPalette(); f.draw(); });
        });
        transition.ready.then(function () {
            root.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
                { duration: 760, easing: "cubic-bezier(.76,0,.24,1)", pseudoElement: "::view-transition-new(root)" });
        }).catch(function () {});
        transition.finished.then(function () { root.classList.remove("vt-theme"); }, function () { root.classList.remove("vt-theme"); });
    }

    window.DZFX = { themeSwap: themeSwap, scramble: scramble };
})();
