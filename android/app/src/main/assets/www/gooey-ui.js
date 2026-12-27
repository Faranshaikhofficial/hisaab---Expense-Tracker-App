/* GradientWaves WebGL Background + Originkit GooeyDeleteConfirm (Vanilla JS port) */
(() => {
  "use strict";

  // ------------------------------------------------------------------
  // 1. GradientWaves WebGL Background
  // ------------------------------------------------------------------
  const GW_VERT = `
    attribute vec2 aPos;
    void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
  `;

  const GW_FRAG = `
    precision highp float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform vec3 uBase;
    uniform vec3 uWave;
    uniform vec3 uWave2;
    uniform float uAmp;
    uniform float uSwell;
    uniform float uLightAngle;

    float waveField(vec2 p, float t) {
      vec2 dir = vec2(cos(uLightAngle), sin(uLightAngle));
      float sw = clamp(uSwell * 0.045, 0.2, 2.4);
      float warpX = sin(p.y * 1.12 + t * 0.48) * sw * 0.52;
      float warpY = cos(p.x * 0.94 - t * 0.36) * sw * 0.42;
      vec2 q = p + vec2(warpX, warpY);
      float d1 = sin(q.x * 1.45 + q.y * 0.65 + t * 0.42) * cos(q.y * 1.05 - t * 0.26);
      float d2 = sin(q.x * 0.82 - q.y * 1.52 - t * 0.34);
      float d3 = cos(dot(q, dir) * 1.95 + t * 0.31 + d1 * 0.72);
      return (d1 * 0.46 + d2 * 0.32 + d3 * 0.22) * (uAmp * 0.58);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / max(uRes, vec2(1.0));
      float aspect = uRes.x / max(uRes.y, 1.0);
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.05;

      float t = uTime;
      float h  = waveField(p, t);
      float eps = 0.022;
      float hx = waveField(p + vec2(eps, 0.0), t);
      float hy = waveField(p + vec2(0.0, eps), t);

      vec3 n = normalize(vec3((h - hx) / eps * 0.72, (h - hy) / eps * 0.72, 1.0));
      vec3 lightDir = normalize(vec3(cos(uLightAngle), sin(uLightAngle), 0.68));
      float diff = clamp(dot(n, lightDir), 0.0, 1.0);
      float spec = pow(clamp(dot(reflect(-lightDir, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 22.0);
      float crest = smoothstep(-0.55, 0.95, h);

      float flow = smoothstep(-1.25, 1.25, dot(p, lightDir.xy) * 0.65 + sin(p.y * 0.8 + t * 0.2) * 0.28);
      vec3 col = mix(uBase, uWave2, crest * (0.28 + 0.22 * flow));
      col = mix(col, uWave, pow(diff, 2.0) * crest * 0.46);
      col += mix(uWave, vec3(1.0), 0.45) * spec * 0.22 * (0.35 + 0.65 * crest);

      // Keep outer edges grounded for maximum glass legibility
      float vig = smoothstep(1.75, 0.2, length((uv - vec2(0.5, 0.45)) * vec2(1.0, 1.08)));
      col = mix(uBase * 0.85, col, 0.55 + 0.45 * vig);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function hexToVec3(hex, fallback) {
    if (typeof hex !== "string") return fallback;
    const h = hex.replace("#", "").trim();
    if (h.length !== 6) return fallback;
    const n = parseInt(h, 16);
    if (isNaN(n)) return fallback;
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function initGradientWaves(canvas, opts = {}) {
    if (!canvas) return null;
    const config = {
      baseColor: opts.baseColor || "#09090B",
      waveColor: opts.waveColor || "#a1a1aa",
      waveColor2: opts.waveColor2 || "#3f3f46",
      amplitude: opts.amplitude ?? 2.2,
      swell: opts.swell ?? 30,
      lightAngle: ((opts.lightAngle ?? 130) * Math.PI) / 180,
      speed: opts.speed ?? 0.25,
    };

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false });
    if (!gl) {
      // Soft CSS fallback if WebGL context is unavailable
      canvas.style.background = `radial-gradient(circle at 80% 15%, ${config.waveColor}33, transparent 52%), radial-gradient(circle at 18% 82%, ${config.waveColor2}44, transparent 56%), ${config.baseColor}`;
      return {
        setTheme(isDark) {
          config.baseColor = isDark ? "#09090B" : "#F4F4F5";
          canvas.style.background = isDark
            ? `radial-gradient(circle at 80% 15%, #a1a1aa2e, transparent 52%), radial-gradient(circle at 18% 82%, #3f3f4644, transparent 56%), #09090B`
            : `radial-gradient(circle at 82% 14%, #a1a1aa2b, transparent 52%), radial-gradient(circle at 14% 84%, #d4d4d855, transparent 58%), #F4F4F5`;
        },
      };
    }

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader err");
      return s;
    };

    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, GW_VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, GW_FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "link err");
      gl.useProgram(prog);
    } catch {
      return null;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      res: gl.getUniformLocation(prog, "uRes"),
      time: gl.getUniformLocation(prog, "uTime"),
      base: gl.getUniformLocation(prog, "uBase"),
      wave: gl.getUniformLocation(prog, "uWave"),
      wave2: gl.getUniformLocation(prog, "uWave2"),
      amp: gl.getUniformLocation(prog, "uAmp"),
      swell: gl.getUniformLocation(prog, "uSwell"),
      angle: gl.getUniformLocation(prog, "uLightAngle"),
    };

    let baseV = hexToVec3(config.baseColor, [0.035, 0.032, 0.04]);
    let waveV = hexToVec3(config.waveColor, [0.98, 0.45, 0.1]);
    let wave2V = hexToVec3(config.waveColor2, [0.56, 0.18, 0.05]);

    const resize = () => {
      // Lower internal res keeps shader silky smooth on phones & looks soft like silk
      const scale = Math.min(window.devicePixelRatio || 1, 1.0) * 0.72;
      const w = Math.max(2, Math.round(window.innerWidth * scale));
      const h = Math.max(2, Math.round(window.innerHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    let raf = 0;
    let start = performance.now();
    let hidden = document.hidden;

    const draw = (now) => {
      if (hidden) {
        raf = 0;
        return;
      }
      const t = reduced ? 1.4 : ((now - start) / 1000) * config.speed;
      gl.uniform2f(loc.res, canvas.width, canvas.height);
      gl.uniform1f(loc.time, t);
      gl.uniform3f(loc.base, baseV[0], baseV[1], baseV[2]);
      gl.uniform3f(loc.wave, waveV[0], waveV[1], waveV[2]);
      gl.uniform3f(loc.wave2, wave2V[0], wave2V[1], wave2V[2]);
      gl.uniform1f(loc.amp, config.amplitude);
      gl.uniform1f(loc.swell, config.swell);
      gl.uniform1f(loc.angle, config.lightAngle);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced) raf = requestAnimationFrame(draw);
    };

    document.addEventListener("visibilitychange", () => {
      hidden = document.hidden;
      if (!hidden && !raf && !reduced) raf = requestAnimationFrame(draw);
    });

    raf = requestAnimationFrame(draw);

    return {
      setTheme(isDark) {
        if (isDark) {
          baseV = hexToVec3("#09090B", baseV);
          waveV = hexToVec3("#a1a1aa", waveV);
          wave2V = hexToVec3("#3f3f46", wave2V);
        } else {
          baseV = hexToVec3("#F4F4F5", baseV);
          waveV = hexToVec3("#a1a1aa", waveV);
          wave2V = hexToVec3("#e4e4e7", wave2V);
        }
        if (reduced) draw(performance.now());
      },
    };
  }

  // ------------------------------------------------------------------
  // 2. Gooey Delete Confirm — Vanilla JS port of Originkit component
  // ------------------------------------------------------------------
  const GOO_FRAG = `
    precision highp float;
    uniform vec2 uRes;
    uniform vec4 uA;
    uniform vec4 uB;
    uniform float uK;
    uniform vec3 uColA;
    uniform vec3 uColB;
    uniform vec3 uTop;
    uniform vec3 uTopB;
    uniform vec3 uEdge;
    uniform float uBorder;
    uniform vec3 uShadow;
    uniform vec2 uLook;

    float sdStadium(vec2 p, vec4 s) {
      float r = min(s.z, s.w);
      vec2 q = abs(p - s.xy) - s.zw + r;
      return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    }

    vec2 field(vec2 p) {
      float d1 = sdStadium(p, uA);
      float d2 = sdStadium(p, uB);
      float k = max(uK, 0.001);
      float h = clamp(0.5 + 0.5 * (d2 - d1) / k, 0.0, 1.0);
      float d = mix(d2, d1, h) - k * h * (1.0 - h);
      return vec2(d, h);
    }

    void main() {
      vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
      vec2 f = field(p);
      float d = f.x;
      vec3 base = mix(uColB, uColA, f.y);
      vec3 topC = mix(uTopB, uTop, f.y);
      float hh = max(mix(uB.w, uA.w, f.y), 1.0);
      float cy = mix(uB.y, uA.y, f.y);
      float ny = (p.y - cy) / hh;

      vec3 col = mix(base, topC, (1.0 - smoothstep(-0.95, 0.1, ny)) * 0.6);
      float rim = 1.0 - smoothstep(0.0, 0.35 * hh, -d);
      float lower = smoothstep(-0.2, 1.0, ny);
      col *= 1.0 - uLook.x * 0.16 * rim * lower;
      float band = uBorder + 2.0 * max(uBorder, 1.0);
      float hl = (1.0 - smoothstep(uBorder, band, -d)) * (1.0 - smoothstep(-0.8, 0.0, ny));
      col = mix(col, vec3(1.0), clamp(hl * uLook.y * 0.8, 0.0, 1.0));
      float bm = 1.0 - smoothstep(uBorder - 0.5, uBorder + 0.5, -d);
      col = mix(col, uEdge, bm * step(0.01, uBorder));

      float a = clamp(0.5 - d, 0.0, 1.0);
      float ds = field(p - vec2(0.0, uShadow.x)).x;
      float blurR = max(uShadow.y, 1.0);
      float sh = uShadow.z * (1.0 - smoothstep(-blurR * 0.5, blurR, ds));

      float outA = a + sh * (1.0 - a);
      vec3 outRgb = col * a;
      gl_FragColor = vec4(outRgb, outA);
    }
  `;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const cssOf = (c) => `rgba(${Math.round(clamp(c[0], 0, 1) * 255)},${Math.round(clamp(c[1], 0, 1) * 255)},${Math.round(clamp(c[2], 0, 1) * 255)},${c.length > 3 ? clamp(c[3], 0, 1) : 1})`;

  function makeBezier(x1, y1, x2, y2) {
    const bx = (t) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
    const by = (t) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let lo = 0, hi = 1;
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        if (bx(mid) < x) lo = mid;
        else hi = mid;
      }
      return by((lo + hi) / 2);
    };
  }

  function sdStadium(px, py, s) {
    const r = Math.min(s.hw, s.hh);
    const qx = Math.abs(px - s.cx) - s.hw + r;
    const qy = Math.abs(py - s.cy) - s.hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawTrash(ctx, x, y, s, color, alpha, slat) {
    if (alpha <= 0.01 || s < 1) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = color;
    const w = s * 0.84;
    const top = y - s / 2;
    const hw = w * 0.38;
    const hh = s * 0.12;
    const t = s * 0.075;
    ctx.beginPath();
    ctx.rect(x - hw / 2, top, hw, hh + t);
    ctx.rect(x - hw / 2 + t, top + t, hw - 2 * t, hh);
    ctx.fill("evenodd");

    const lidY = top + hh;
    const lidH = s * 0.13;
    ctx.beginPath();
    roundRectPath(ctx, x - w / 2, lidY, w, lidH, lidH * 0.35);
    ctx.fill();

    const bTop = lidY + lidH + s * 0.05;
    const bBot = y + s / 2;
    const tw = w * 0.8;
    const bw = w * 0.66;
    const r = s * 0.08;
    ctx.beginPath();
    ctx.moveTo(x - tw / 2, bTop);
    ctx.lineTo(x + tw / 2, bTop);
    ctx.lineTo(x + bw / 2, bBot - r);
    ctx.quadraticCurveTo(x + bw / 2, bBot, x + bw / 2 - r, bBot);
    ctx.lineTo(x - bw / 2 + r, bBot);
    ctx.quadraticCurveTo(x - bw / 2, bBot, x - bw / 2, bBot - r);
    ctx.closePath();
    const sw = Math.max(0.6, s * slat);
    const sTop = bTop + s * 0.1;
    const sH = Math.max(0, bBot - bTop - s * 0.2);
    for (const dx of [-w * 0.17, 0, w * 0.17]) ctx.rect(x + dx - sw / 2, sTop, sw, sH);
    ctx.fill("evenodd");
    ctx.restore();
  }

  function drawLabel(ctx, text, x, y, px, color, alpha, maxW) {
    if (alpha <= 0.01 || px < 1 || !text) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.font = `700 ${px}px Manrope, system-ui, -apple-system, sans-serif`;
    const w = ctx.measureText(text).width;
    if (w > maxW && maxW > 0) {
      px *= maxW / w;
      ctx.font = `700 ${px}px Manrope, system-ui, -apple-system, sans-serif`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = color;
    const m = ctx.measureText("H");
    const asc = m.actualBoundingBoxAscent || px * 0.72;
    const desc = m.actualBoundingBoxDescent || 0;
    ctx.fillText(text, x, y + (asc - desc) / 2);
    ctx.restore();
  }

  function createGooeyDeleteButton(container, options = {}) {
    if (!container) return null;
    const opts = {
      accent: options.accent || "#fa7319",
      confirmText: options.confirmText || "Confirm",
      cancelText: options.cancelText || "Cancel",
      size: options.size || 44,
      onConfirm: options.onConfirm || (() => {}),
      onStateChange: options.onStateChange || (() => {}),
    };

    container.innerHTML = "";
    container.classList.add("gooey-delete-wrap");
    const canvas = document.createElement("canvas");
    canvas.className = "gooey-delete-canvas";
    canvas.setAttribute("aria-label", "Delete");
    canvas.setAttribute("role", "button");
    canvas.tabIndex = 0;
    container.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    const glCanvas = document.createElement("canvas");
    let glr = null;
    try {
      const gl = glCanvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
      if (gl) {
        const comp = (type, src) => {
          const s = gl.createShader(type);
          gl.shaderSource(s, src);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("compile");
          return s;
        };
        const prog = gl.createProgram();
        gl.attachShader(prog, comp(gl.VERTEX_SHADER, GW_VERT));
        gl.attachShader(prog, comp(gl.FRAGMENT_SHADER, GOO_FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const aPos = gl.getAttribLocation(prog, "aPos");
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        const names = ["uRes", "uA", "uB", "uK", "uColA", "uColB", "uTop", "uTopB", "uEdge", "uBorder", "uShadow", "uLook"];
        const loc = {};
        names.forEach((n) => (loc[n] = gl.getUniformLocation(prog, n)));
        glr = { gl, loc };
      }
    } catch {
      glr = null;
    }

    const E = makeBezier(0.3, 0.4, 0.2, 1.0);
    const acc = hexToVec3(opts.accent, [0.98, 0.45, 0.1]);
    const sim = {
      open: false,
      u: 1,
      fa: 0,
      fb: 0,
      pa: 0,
      pb: 0,
      hc: 0,
      hconf: 0,
      hb: 0,
      dA: 0,
      dB: 0,
      gA: null,
      gB: null,
      ptr: { x: 0, y: 0, inside: false, down: false },
    };

    let W = 232, H = 56, dpr = 1;
    const resize = () => {
      const rect = container.getBoundingClientRect();
      W = Math.max(210, Math.round(rect.width || 232));
      H = Math.max(52, Math.round(rect.height || 56));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      glCanvas.width = canvas.width;
      glCanvas.height = canvas.height;
    };
    resize();

    const startTween = (open) => {
      sim.open = open;
      sim.u = 0;
      sim.fa = sim.pa;
      sim.fb = sim.pb;
      opts.onStateChange(open);
    };

    const hitTest = (x, y) => {
      if (!sim.gA) return null;
      if (sim.pb > 0.5 && sim.gB && sdStadium(x, y, sim.gB) < 0) return "B";
      if (sdStadium(x, y, sim.gA) < 0) return "A";
      return null;
    };

    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    canvas.addEventListener("pointermove", (e) => {
      const pt = getPos(e);
      sim.ptr.x = pt.x;
      sim.ptr.y = pt.y;
      sim.ptr.inside = true;
      canvas.style.cursor = hitTest(pt.x, pt.y) ? "pointer" : "default";
    });
    canvas.addEventListener("pointerleave", () => {
      sim.ptr.inside = false;
      sim.ptr.down = false;
    });
    canvas.addEventListener("pointerdown", (e) => {
      const pt = getPos(e);
      sim.ptr.x = pt.x;
      sim.ptr.y = pt.y;
      sim.ptr.inside = true;
      sim.ptr.down = true;
    });
    canvas.addEventListener("pointerup", (e) => {
      const pt = getPos(e);
      sim.ptr.down = false;
      const hit = hitTest(pt.x, pt.y);
      if (!hit) return;
      if (!sim.open && hit === "A") {
        startTween(true);
      } else if (sim.open && hit === "A") {
        startTween(false);
        opts.onConfirm();
      } else if (sim.open && hit === "B") {
        startTween(false);
      }
    });
    canvas.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!sim.open) startTween(true);
        else {
          startTween(false);
          opts.onConfirm();
        }
      } else if (e.key === "Escape" && sim.open) {
        startTween(false);
      }
    });

    let raf = 0;
    let last = -1;
    let alive = true;

    const frame = (now) => {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (!container.isConnected || container.offsetParent === null) {
        last = now;
        return;
      }
      const rect = container.getBoundingClientRect();
      if (Math.abs(rect.width - W) > 4 && rect.width > 50) resize();

      const dt = last < 0 ? 0.016 : Math.min(0.05, (now - last) / 1000);
      last = now;

      const dur = sim.open ? 0.62 : 0.42;
      if (sim.u < 1) {
        sim.u = Math.min(1, sim.u + dt / dur);
        if (sim.open) {
          sim.pa = sim.fa + (1 - sim.fa) * E(seg(sim.u, 0.14, 1));
          sim.pb = sim.fb + (1 - sim.fb) * E(seg(sim.u, 0, 0.78));
        } else {
          sim.pa = sim.fa * (1 - E(seg(sim.u, 0.05, 1)));
          sim.pb = sim.fb * (1 - E(seg(sim.u, 0, 0.46)));
        }
      }

      const hit = sim.ptr.inside ? hitTest(sim.ptr.x, sim.ptr.y) : null;
      const kk = 1 - Math.exp(-dt * 14);
      sim.hc += ((hit === "A" && !sim.open ? 1 : 0) - sim.hc) * kk;
      sim.hconf += ((hit === "A" && sim.open ? 1 : 0) - sim.hconf) * kk;
      sim.hb += ((hit === "B" && sim.open ? 1 : 0) - sim.hb) * kk;
      const kd = 1 - Math.exp(-dt * 24);
      sim.dA += ((sim.ptr.down && hit === "A" ? 1 : 0) - sim.dA) * kd;
      sim.dB += ((sim.ptr.down && hit === "B" ? 1 : 0) - sim.dB) * kd;

      const S = Math.min(opts.size, H - 8);
      const half = S / 2;
      const pw = Math.min(W * 0.46, S * 2.15);
      const sep = (pw + 11) / 2;
      const cx = W / 2;
      const cy = H / 2;

      const pa = clamp(sim.pa, 0, 1);
      const pb = clamp(sim.pb, 0, 1);
      const wA = Math.sin(Math.PI * pa);
      const wB = Math.sin(Math.PI * pb);
      const pressA = 1 - 0.05 * sim.dA;
      const pressB = 1 - 0.05 * sim.dB;

      const A = {
        cx: cx - sep * pa,
        cy,
        hw: lerp(half, pw / 2, pa) * (1 + 0.03 * wA) * pressA,
        hh: half * (1 - 0.03 * wA) * pressA,
      };
      const B = {
        cx: lerp(A.cx, cx + sep, pb),
        cy,
        hw: lerp(half * 0.4, pw / 2, pb) * (1 + 0.03 * wB) * pressB,
        hh: half * lerp(0.4, 1, pb) * (1 - 0.03 * wB) * pressB,
      };
      sim.gA = A;
      sim.gB = B;

      const motion = Math.max(wA, wB);
      const gooK = S * (0.075 + 0.4 * motion);

      const pill = [0.976, 0.976, 0.976];
      const circleTint = mix3([1, 1, 1], acc, 0.22);
      const confTint = mix3(pill, acc, 0.14);
      const colA = mix3(mix3(pill, circleTint, sim.hc), confTint, sim.hconf).map((c) => c * (1 - 0.07 * sim.dA));
      const colB = mix3(pill, [0.85, 0.85, 0.85], sim.hb).map((c) => c * (1 - 0.07 * sim.dB));
      const topA = mix3([1, 1, 1], colA, Math.max(sim.hc, sim.hconf) * 0.75);
      const topB = mix3([1, 1, 1], colB, sim.hb * 0.75);

      if (glr) {
        const { gl, loc } = glr;
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.uniform2f(loc.uRes, glCanvas.width, glCanvas.height);
        gl.uniform4f(loc.uA, A.cx * dpr, A.cy * dpr, A.hw * dpr, A.hh * dpr);
        gl.uniform4f(loc.uB, B.cx * dpr, B.cy * dpr, B.hw * dpr, B.hh * dpr);
        gl.uniform1f(loc.uK, gooK * dpr);
        gl.uniform3f(loc.uColA, colA[0], colA[1], colA[2]);
        gl.uniform3f(loc.uColB, colB[0], colB[1], colB[2]);
        gl.uniform3f(loc.uTop, topA[0], topA[1], topA[2]);
        gl.uniform3f(loc.uTopB, topB[0], topB[1], topB[2]);
        gl.uniform3f(loc.uEdge, 0.84, 0.84, 0.86);
        gl.uniform1f(loc.uBorder, 1.0 * dpr);
        gl.uniform3f(loc.uShadow, 2.5 * dpr, 7.0 * dpr, 0.16);
        gl.uniform2f(loc.uLook, 1.0, 1.0);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (glr) ctx.drawImage(glCanvas, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!glr) {
        ctx.fillStyle = cssOf(colB);
        ctx.beginPath();
        roundRectPath(ctx, B.cx - B.hw, B.cy - B.hh, B.hw * 2, B.hh * 2, Math.min(B.hw, B.hh));
        ctx.fill();
        ctx.fillStyle = cssOf(colA);
        ctx.beginPath();
        roundRectPath(ctx, A.cx - A.hw, A.cy - A.hh, A.hw * 2, A.hh * 2, Math.min(A.hw, A.hh));
        ctx.fill();
      }

      const accCss = cssOf(acc);
      const iconOut = smooth(0, 0.55, pa);
      drawTrash(ctx, A.cx - (A.hw - half) * 0.6, A.cy, S * 0.4 * (A.hh / half), accCss, 1 - iconOut, 0.07);
      const confIn = smooth(0.32, 1, pa);
      drawLabel(ctx, opts.confirmText, A.cx, A.cy, S * 0.3 * lerp(0.86, 1, confIn), accCss, confIn, pw - 18);
      const canIn = smooth(0.36, 1, pb);
      drawLabel(ctx, opts.cancelText, B.cx, B.cy, S * 0.3 * lerp(0.76, 1, canIn), "#111111", canIn, pw - 18);
    };

    raf = requestAnimationFrame(frame);

    return {
      reset() {
        sim.open = false;
        sim.u = 1;
        sim.pa = 0;
        sim.pb = 0;
        sim.fa = 0;
        sim.fb = 0;
      },
      destroy() {
        alive = false;
        cancelAnimationFrame(raf);
      },
    };
  }

  window.AboutMoneyFX = {
    initGradientWaves,
    createGooeyDeleteButton,
  };
})();
