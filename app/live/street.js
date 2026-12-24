// A street in Hyderabad at night, with lamps that switch on when something comes down the road, as the ones Karthik worked on at T-Works did.
// p runs from 0 to 1. The auto stays in place and the city goes past.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), WARM = "255,232,184", LAMP = "255,221,150", COOL = "170,190,255";
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sheet = (w, h, k = 1) => { const c = document.createElement("canvas"); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = /** @type {CanvasRenderingContext2D} */ (c.getContext("2d")); x.scale(k, k); return { c, x, w, h }; };

/** @param {HTMLCanvasElement} canvas @param {number} count */
export function street(canvas, count) {
  const cx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d")), lit = Array(count).fill(0), since = Array(count).fill(-1), motes = Array.from({ length: 90 }, (_, i) => { const r = rng(i + 5); return [r(), r(), r(), r()]; });
  let W = 0, H = 0, k = 1, gap = 0, travel = 0, first = 0, G = 0, road = 0, size = 0, seat = 0, reach = 0, headY = 0, arm = 0, far, mid, windows = [], cone, halo, beam, ray, auto, shade, pos = -1, speed = 0, turned = 0, sky, wet, edge;

  /** Light that fades at its edges, made once from many thin layers. */
  const glow = (r, rgb) => { const s = sheet(r * 2, r * 2), g = s.x.createRadialGradient(r, r, 0, r, r, r); for (const [at, a] of [[0, 1], [0.08, 0.72], [0.2, 0.36], [0.42, 0.13], [0.7, 0.035], [1, 0]]) g.addColorStop(at, `rgba(${rgb},${a})`); s.x.fillStyle = g; s.x.fillRect(0, 0, r * 2, r * 2); return s.c; };
  const shaft = (w, h, top, bottom, rgb, power) => { const s = sheet(w, h), n = 22; for (let i = 0; i < n; i++) { const f = i / (n - 1), a = top * (0.35 + f * 0.65), b = bottom * (0.3 + f * 0.7), g = s.x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(${rgb},${power / n * 1.7})`); g.addColorStop(0.35, `rgba(${rgb},${power / n * 0.72})`); g.addColorStop(1, `rgba(${rgb},0)`); s.x.fillStyle = g; s.x.beginPath(); s.x.moveTo(w / 2 - a / 2, 0); s.x.lineTo(w / 2 + a / 2, 0); s.x.lineTo(w / 2 + b / 2, h); s.x.lineTo(w / 2 - b / 2, h); s.x.fill(); } return s.c; };

  /** What a headlight throws ahead of it: narrow at the lamp, wide and faint further on. */
  const headlight = (w, h) => { const s = sheet(w, h), n = 16; for (let i = 0; i < n; i++) { const f = (i + 1) / n, g = s.x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, `rgba(255,248,222,${1.5 / n})`); g.addColorStop(0.3, `rgba(255,248,222,${0.5 / n})`); g.addColorStop(1, "rgba(255,248,222,0)"); s.x.fillStyle = g; s.x.beginPath(); s.x.moveTo(0, h * 0.42 - 5 * f); s.x.lineTo(w, h * (0.42 - 0.24 * f)); s.x.lineTo(w, h * (0.42 + 0.56 * f)); s.x.lineTo(0, h * 0.42 + 6 * f); s.x.fill(); } const end = s.x.createLinearGradient(0, 0, w, 0); end.addColorStop(0, "#000"); end.addColorStop(0.35, "#000"); end.addColorStop(0.7, "#0004"); end.addColorStop(0.97, "#0000"); s.x.globalCompositeOperation = "destination-in"; s.x.fillStyle = end; s.x.fillRect(0, 0, w, h); return s.c; };
  /** The far city: towers in haze, and the cable bridge over Durgam Cheruvu. */
  function skyline(w, h) {
    const s = sheet(w, h, k), x = s.x, r = rng(41); let at = -20; const bridge = [w * 0.44, w * 0.44 + h * 1.75];
    while (at < w) { const bw = 34 + r() * 74, bh = h * (0.16 + r() ** 1.7 * 0.62), y = h - bh, kind = r(); if (at + bw > bridge[0] && at < bridge[1]) { at += bw; continue; }
      const g = x.createLinearGradient(0, y, 0, h); g.addColorStop(0, "#1a2048"); g.addColorStop(1, "#262c57"); x.fillStyle = g; x.beginPath(); if (kind < 0.2) x.roundRect(at, y, bw, bh, [bw / 2, bw / 2, 0, 0]); else if (kind < 0.45) { x.rect(at, y + bh * 0.16, bw, bh); x.rect(at + bw * 0.2, y, bw * 0.6, bh); } else x.rect(at, y, bw, bh); x.fill();
      if (kind > 0.8) { x.fillRect(at + bw / 2 - 1, y - 26, 2, 26); x.fillStyle = "#ff6b7d"; x.fillRect(at + bw / 2 - 1.5, y - 28, 3, 3); }
      for (let yy = y + 12; yy < h - 6; yy += 9) for (let xx = at + 6; xx < at + bw - 5; xx += 7) if (r() < 0.24 && (kind >= 0.45 || yy > y + bh * 0.2)) { x.fillStyle = r() < 0.7 ? `rgba(${WARM},${0.25 + r() * 0.5})` : `rgba(${COOL},${0.25 + r() * 0.45})`; x.fillRect(xx, yy, 2.4, 3.6); }
      at += bw + r() * 10; }
    const deck = h * 0.86, a = bridge[0], len = bridge[1] - a; x.strokeStyle = "#3a4279"; x.fillStyle = "#30376a"; x.fillRect(a - 60, deck, len + 120, 5);
    for (const f of [0.27, 0.73]) { const px = a + len * f, top = h * 0.2; x.beginPath(); x.moveTo(px - 13, h); x.lineTo(px - 2, top); x.lineTo(px + 2, top); x.lineTo(px + 13, h); x.lineTo(px + 8, h); x.lineTo(px, top + 34); x.lineTo(px - 8, h); x.fill(); x.lineWidth = 0.8; for (let i = 1; i < 12; i++) for (const d of [-1, 1]) { x.beginPath(); x.moveTo(px, top + i * 3.4); x.lineTo(px + d * i * len * 0.0205, deck); x.stroke(); } x.fillStyle = `rgba(${COOL},.9)`; x.fillRect(px - 1.5, top - 3, 3, 3); x.fillStyle = "#30376a"; }
    for (let i = 0; i < len + 100; i += 15) { x.fillStyle = `rgba(${WARM},.85)`; x.fillRect(a - 50 + i, deck - 3, 2, 2); }
    const haze = x.createLinearGradient(0, h * 0.35, 0, h); haze.addColorStop(0, "#2b315f00"); haze.addColorStop(1, "#2b315fcc"); x.globalCompositeOperation = "source-atop"; x.fillStyle = haze; x.fillRect(0, 0, w, h); return s;
  }
  /** The near side: flats with water tanks on the roof, shops, trees and wires. Their windows light up as you go by. */
  function houses(w, h) {
    const s = sheet(w, h, k), x = s.x, r = rng(17); windows = []; let at = -40; const poles = [];
    while (at < w) { const bw = 120 + r() * 190, bh = h * (0.34 + r() * 0.42), y = h - bh; const g = x.createLinearGradient(0, y, 0, h); g.addColorStop(0, "#0e1226"); g.addColorStop(1, "#0a0d1c"); x.fillStyle = g; x.fillRect(at, y, bw, bh); x.fillStyle = "#151a33"; x.fillRect(at - 4, y, bw + 8, 4);
      if (r() < 0.7) { const t = at + 14 + r() * (bw - 70); x.fillStyle = "#0d1123"; x.fillRect(t + 4, y - 13, 3, 13); x.fillRect(t + 31, y - 13, 3, 13); x.beginPath(); x.roundRect(t, y - 42, 38, 31, [9, 9, 4, 4]); x.fill(); x.fillRect(t + 13, y - 46, 12, 5); }
      if (r() < 0.4) { x.fillRect(at + bw * 0.8, y - 34, 2, 34); x.fillRect(at + bw * 0.8 - 9, y - 32, 20, 1.5); x.fillRect(at + bw * 0.8 - 6, y - 26, 14, 1.5); }
      const cols = Math.floor((bw - 24) / 32), rows = Math.floor((bh - 74) / 40); for (let j = 0; j < rows; j++) { for (let i = 0; i < cols; i++) { const wx = at + 18 + i * 32, wy = y + 20 + j * 40; x.fillStyle = "#111630"; x.fillRect(wx, wy, 15, 21); if (r() < 0.46) windows.push([wx, wy, r(), r() < 0.76 ? WARM : COOL, 0.42 + r() * 0.5]); } if (r() < 0.6) { x.fillStyle = "#141938"; x.fillRect(at + 10, y + 46 + j * 40, bw - 20, 2); } }
      if (r() < 0.62) { const sw = Math.min(bw - 30, 74 + r() * 50), sx = at + 15; x.fillStyle = "#171c39"; x.beginPath(); x.moveTo(sx - 7, h - 52); x.lineTo(sx + sw + 7, h - 52); x.lineTo(sx + sw, h - 62); x.lineTo(sx, h - 62); x.fill(); windows.push([sx, h - 50, r() * 0.6, WARM, 0.8, sw, 44]); }
      at += bw + (r() < 0.45 ? 26 + r() * 90 : 5); if (r() < 0.55) { x.fillStyle = "#080b17"; const tx = at - 10, ty = h - 74 - r() * 46; x.fillRect(tx - 3, ty, 6, h - ty); for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(tx + (r() - 0.5) * 78, ty - 8 + (r() - 0.6) * 50, 17 + r() * 17, 0, 7); x.fill(); } } if (r() < 0.6) poles.push(at - 30); }
    x.strokeStyle = "#0b0e1d"; x.lineWidth = 1.4; for (let i = 0; i < poles.length; i++) { const y = h * 0.42; x.fillStyle = "#0b0e1d"; x.fillRect(poles[i], y - 14, 4, h - y + 14); x.fillRect(poles[i] - 15, y - 4, 34, 3); if (i) for (const d of [-12, 2, 16]) { x.beginPath(); x.moveTo(poles[i - 1] + d, y - 4); x.quadraticCurveTo((poles[i - 1] + poles[i]) / 2 + d, y + 22, poles[i] + d, y - 4); x.stroke(); } }
    return s;
  }
  /** A Hyderabad auto, side on, 300 by 200, its nose to the right. Wheels are drawn apart so they can turn. */
  function rickshaw(s) {
    const o = sheet(300, 200, s), x = o.x, P = (d, f) => { x.fillStyle = f; x.fill(new Path2D(d)); }, L = (d, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.stroke(new Path2D(d)); };
    const paint = x.createLinearGradient(0, 88, 0, 158), front = x.createLinearGradient(214, 0, 268, 0); paint.addColorStop(0, "#ffdb52"); paint.addColorStop(0.5, "#f2c220"); paint.addColorStop(1, "#9c7208"); front.addColorStop(0, "#e0ad14"); front.addColorStop(0.7, "#ffdc55"); front.addColorStop(1, "#fff0a6");
    P("M58 30 L196 26 L222 92 L214 146 L70 146Z", "#0a0c16");                                                                                            // the inside
    P("M78 118 Q74 84 84 80 L99 80 Q106 82 107 92 L109 122 L146 122 Q153 123 152 134 L78 134Z", "#33293f"); P("M109 122 h38 v5 h-38Z", "#4a3c58");      // the bench
    P("M160 138 L158 96 Q157 76 172 73 Q188 71 191 88 L194 101 L217 107 L215 114 L189 112 L190 138Z", "#232a45"); P("M165 60 a12 13 0 1 1 24 0 a12 13 0 1 1 -24 0Z", "#2b2230"); // the driver
    L("M214 112 L224 97", "#0c0e18", 5); L("M208 108 L226 104", "#0c0e18", 4);                                                                           // the handlebar
    P("M203 30 L233 90 L214 96 L192 34Z", "#a9c4ff1c"); L("M201 25 L236 92", "#171b2e", 6); L("M207 40 L226 79", "#dfe8ff30", 2);                          // the windscreen
    P("M20 104 L25 50 Q30 17 64 14 L184 12 Q203 12 208 27 L211 35 L202 38 Q196 26 182 27 L78 30 Q62 31 61 47 L58 104Z", "#151823");                      // the soft top
    L("M29 58 Q33 24 65 20 L183 18 Q195 18 201 27", "#454c6e", 1.8); L("M41 102 L47 46 Q49 34 60 31", "#0a0c14", 1.6); P("M31 60 Q32 54 38 54 L50 54 L48 82 L29 82Z", "#28304f"); L("M108 29 L112 100", "#1d2236", 4);
    P("M16 102 L112 102 Q117 104 118 112 L122 137 L188 139 Q198 139 201 128 L207 104 Q209 96 218 94 L236 89 Q243 88 248 95 Q261 110 262 128 Q262 134 256 134 Q244 121 228 123 Q210 126 205 146 Q203 156 194 156 L98 156 A33 33 0 0 0 32 152 L22 150 Q15 148 15 140 L14 110 Q14 103 16 102Z", paint); // the body
    P("M214 96 L236 89 Q243 88 248 95 Q261 110 262 128 Q262 134 256 134 Q247 124 236 122 Q216 112 214 96Z", front); P("M16 102 L112 102 L114 107 L15 107Z", "#fff2b4"); P("M15 122 h105 l1.500 8 h-106.500Z", "#1a1c26"); P("M122 137 L188 139 L186 147 L122 147Z", "#3a2e0e"); L("M124 137 L187 139", "#ffe58a", 1.4);
    P("M232 58 q9 -3 12 5 q1 13 -6 14 q-8 0 -6 -19Z", "#2f3552"); L("M228 72 L234 69", "#171b2e", 3); P("M11 112 h6 v16 h-6Z", "#ff4a5c"); P("M249 100 q11 3 12 13 q-5 7 -11 4 q-4 -9 -1 -17Z", "#fffbe6"); L("M236 134 L238 158", "#2a3050", 6);        // mirror, lights, fork
    return o.c;
  }

  function lay() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; k = Math.min(devicePixelRatio || 1, Math.sqrt(2.6e6 / (W * H)), 2); canvas.width = W * k; canvas.height = H * k; const wide = W > 760;
    gap = wide ? Math.max(620, W * 0.56) : W * 0.96; first = W * 1.04; travel = first + gap * (count - 1) - W * (wide ? 0.47 : 0.13); G = H * (wide ? 0.765 : 0.72); road = G + H * 0.045; headY = H * (wide ? 0.13 : 0.15); arm = Math.min(170, H * 0.17); size = wide ? clamp(W * 0.19, 220, 330) / 300 : 0.6; seat = W * (wide ? 0.3 : 0.32); reach = wide ? W * 0.56 : W * 0.72;
    far = skyline(W + travel * 0.1 + 60, H * 0.4); mid = houses(W + travel * 0.34 + 60, H * 0.44); cone = shaft(760, G - headY + 60, 96, 700, LAMP, 1.0); halo = glow(230, LAMP); beam = glow(200, "255,250,226"); ray = headlight(620, 250); auto = rickshaw(Math.max(1, size * k * 1.2)); shade = document.createElement("canvas"); shade.width = auto.width; shade.height = auto.height; const night = shade.getContext("2d"); if (night) { night.drawImage(auto, 0, 0); night.globalCompositeOperation = "source-in"; night.fillStyle = "#05060c"; night.fillRect(0, 0, shade.width, shade.height); }
    sky = cx.createLinearGradient(0, 0, 0, G); sky.addColorStop(0, "#05060c"); sky.addColorStop(0.45, "#0b0f24"); sky.addColorStop(0.8, "#1a2049"); sky.addColorStop(1, "#2b315f"); wet = cx.createLinearGradient(0, road, 0, H); wet.addColorStop(0, "#10132290"); wet.addColorStop(0, "#111527"); wet.addColorStop(1, "#06070d");
    edge = cx.createLinearGradient(0, 0, 0, H); edge.addColorStop(0, "#0c0c0e"); edge.addColorStop(0.16, "#0c0c0e00"); edge.addColorStop(0.9, "#0c0c0e00"); edge.addColorStop(1, "#0c0c0e");
  }

  /** Draws one moment. Returns where each lamp is, how bright it is, and how far the street has moved. `asked` is someone switching the last one on. */
  function draw(p, time, dt, asked) {
    if (!W) return null; const want = p * travel, was = pos; pos = pos < 0 || Math.abs(want - pos) > W ? want : want + (pos - want) * Math.exp(-9 * dt); const moved = was < 0 ? 0 : pos - was; speed += (moved / Math.max(dt, 0.001) - speed) * (1 - Math.exp(-8 * dt)); turned += moved / (20 * size); cx.setTransform(k, 0, 0, k, 0, 0);
    const lamp = (i) => first + i * gap - pos, enter = clamp(p / 0.05), ax = seat - (1 - enter * (2 - enter)) * (seat + 330 * size), nose = ax + 260 * size;
    for (let i = 0; i < count; i++) {
      const x = lamp(i), last = i === count - 1, seen = x < reach && enter > 0.3; if (!seen) since[i] = -1; else if (since[i] < 0) since[i] = time; const t = since[i] < 0 ? -1 : time - since[i];
      const start = t < 0 ? 0 : t < 0.07 ? 0.75 : t < 0.14 ? 0.12 : t < 0.2 ? 0.9 : t < 0.3 ? 0.35 : 1, to = last ? (asked ? 1 : t >= 0 && t < 1.5 ? [0.8, 0, 0, 0.55, 0, 0.3, 0, 0, 0.12, 0][Math.floor(t / 0.15)] : 0) : start * (x < -gap * 0.2 ? 0.45 : 1); lit[i] = to + (lit[i] - to) * Math.exp(-(t < 0.4 && !asked ? 40 : 7) * dt);
    }
    const lampsAt = lit.map((_, i) => lamp(i)), words = W > 760 ? Math.max(440, W * 0.36) : W;
    // sky, stars, the two rows of city
    cx.fillStyle = sky; cx.fillRect(0, 0, W, G + 2); for (let i = 0; i < 70; i++) { const m = motes[i % 90]; cx.fillStyle = `rgba(214,222,255,${(0.2 + m[2] * 0.55) * (0.7 + 0.3 * Math.sin(time * (0.6 + m[3]) + i))})`; const z = 0.8 + m[3] * 0.9; cx.fillRect((((m[0] * W * 1.3 - pos * 0.02) % W) + W) % W, m[1] * G * 0.5 * (i < 45 ? 1 : 0.6), z, z); }
    cx.drawImage(far.c, -pos * 0.1 - 20, G - far.h, far.w, far.h); const mx = -pos * 0.34 - 20, my = G - mid.h; cx.drawImage(mid.c, mx, my, mid.w, mid.h);
    for (const [wx, wy, when, rgb, a, ww = 15, wh = 21] of windows) { const x = mx + wx; if (x < -140 || x > W) continue; let clear = 1; for (const q of lampsAt) if (x + ww > q + 10 && x < q + words) clear = Math.min(clear, clamp((q + 60 - x - ww) / 50 + clamp((x - q - words + 90) / 90), ww === 15 ? 0.07 : W > 760 ? 1 : 0.2)); const on = clear * clamp((nose + W * 0.34 - x) / (W * 0.18) - when * 1.6 + (asked ? 2 : 0)); if (on <= 0) continue; cx.fillStyle = `rgba(${rgb},${a * on * (ww > 15 ? 0.5 : 0.62)})`; cx.fillRect(x, my + wy, ww, wh); if (ww === 15) { cx.fillStyle = "#0a0d1c"; cx.fillRect(x + 7, my + wy, 1, wh); } else { cx.globalCompositeOperation = "lighter"; cx.globalAlpha = 0.16 * on; cx.drawImage(halo, x + ww / 2 - 110, my + wy - 70, 220, 170); cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; } }
    // footpath, painted kerb, wet road
    cx.fillStyle = "#151a30"; cx.fillRect(0, G, W, road - G); cx.fillStyle = "#1f2544"; cx.fillRect(0, G, W, 1.5); const kerb = 54, off = pos % (kerb * 2); for (let x = -off - kerb; x < W + kerb; x += kerb * 2) { cx.fillStyle = "#56502f"; cx.fillRect(x, road - 9, kerb, 9); cx.fillStyle = "#0b0d17"; cx.fillRect(x + kerb, road - 9, kerb, 9); }
    cx.fillStyle = "#111527"; cx.fillRect(0, road, W, H - road); cx.fillStyle = wet; cx.fillRect(0, road, W, H - road); const lane = road + (H - road) * 0.8, dash = 120, o2 = (pos * 1.12) % (dash * 2); cx.fillStyle = "#59607f66"; for (let x = -o2 - dash; x < W + dash; x += dash * 2) { cx.beginPath(); cx.moveTo(x + 8, lane); cx.lineTo(x + dash + 8, lane); cx.lineTo(x + dash, lane + 7); cx.lineTo(x, lane + 7); cx.fill(); }
    // light: on the ground, in the air, and in the wet
    cx.globalCompositeOperation = "lighter";
    for (let i = 0; i < count; i++) {
      const b = lit[i], hx = lamp(i) + arm; if (b < 0.01 || hx < -500 || hx > W + 500) continue; cx.globalAlpha = b * 0.92; cx.drawImage(cone, hx - 380, headY + 6); cx.globalAlpha = b * 0.5; cx.drawImage(halo, hx - 520, G - 74, 1040, 190); cx.globalAlpha = b * 0.3; cx.drawImage(halo, hx - 340, road - 12, 680, (H - road) * 1.25);
      for (let j = 0; j < 34; j++) { const f = j / 34, y = road + 2 + f * (H - road), w = (120 + f * 120) * (0.84 + 0.16 * Math.sin(time * 1.7 + j * 1.3) + 0.1 * Math.sin(time * 2.9 + j * 2.7)); cx.globalAlpha = b * 0.2 * (1 - f * 0.7); cx.drawImage(halo, hx - w / 2 + Math.sin(time * 1.1 + j * 0.9) * (1.5 + f * 8), y - 13, w, 30); }
      cx.globalAlpha = b; cx.drawImage(halo, hx - 150, headY - 138, 300, 300);
      for (let j = 0; j < 46; j++) { const m = motes[j], f = (m[1] + time * (0.016 + m[2] * 0.018)) % 1, half = 40 + f * 270, x = hx + (m[0] * 2 - 1) * half + Math.sin(time * 0.6 + j) * 12; cx.globalAlpha = b * (0.14 + m[2] * 0.42) * Math.sin(f * 3.14); cx.fillStyle = `rgb(${WARM})`; const z = 1 + m[3] * 1.7; cx.fillRect(x, headY + 20 + f * (G - headY - 30), z, z); }
    }
    cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
    // lamps: a pole, an arm, a flat head, and the sensor that watches the road
    for (let i = 0; i < count; i++) {
      const x = lamp(i), b = lit[i]; if (x < -300 || x > W + 60) continue; const pole = new Path2D(`M${x - 5} ${G + 9} L${x - 2.6} ${headY + 74} C${x - 2.6} ${headY + 20} ${x + 18} ${headY} ${x + 58} ${headY} L${x + arm - 34} ${headY} L${x + arm - 34} ${headY + 5} L${x + 58} ${headY + 5.5} C${x + 24} ${headY + 5.5} ${x + 3} ${headY + 26} ${x + 3} ${headY + 74} L${x + 5} ${G + 9}Z`);
      cx.fillStyle = "#2b3256"; cx.fill(pole); if (b > 0.02) { const rim = cx.createLinearGradient(0, headY, 0, G); rim.addColorStop(0, `rgba(${WARM},${0.85 * b})`); rim.addColorStop(0.5, `rgba(${WARM},${0.3 * b})`); rim.addColorStop(1, `rgba(${WARM},${0.42 * b})`); cx.fillStyle = rim; cx.fill(pole); }
      cx.fillStyle = "#20264a"; cx.fillRect(x - 9, G + 3, 18, 8); cx.fillStyle = "#39416e"; cx.beginPath(); cx.roundRect(x + arm - 50, headY - 4, 100, 11, [6, 6, 3, 3]); cx.fill(); cx.fillStyle = b > 0.02 ? `rgba(255,248,226,${0.25 + b * 0.75})` : "#1a1f3c"; cx.beginPath(); cx.roundRect(x + arm - 43, headY + 5, 86, 4.5, 2); cx.fill();
      const sy = headY + (G - headY) * 0.24, t = since[i] < 0 ? -1 : time - since[i], green = i === count - 1 && !asked ? "255,217,74" : "143,245,220"; cx.fillStyle = "#39416e"; cx.beginPath(); cx.roundRect(x - 7, sy - 10, 14, 20, 5); cx.fill(); cx.fillStyle = t >= 0 ? `rgb(${green})` : "#59638f"; cx.beginPath(); cx.arc(x, sy, 2.7, 0, 7); cx.fill();
      if (t >= 0 && t < 1.1) for (const d of [0, 0.16]) { const f = clamp((t - d) / 0.9); if (!f) continue; cx.strokeStyle = `rgba(${green},${(1 - f) * 0.75})`; cx.lineWidth = 2; cx.beginPath(); cx.arc(x, sy, 8 + f * 78, 1.9, 4.4); cx.stroke(); }
    }
    // the auto
    let shine = 0; for (let i = 0; i < count; i++) shine = Math.max(shine, lit[i] * clamp(1 - Math.abs(lamp(i) + arm - (ax + 140 * size)) / 420)); const ground = road + (H - road) * 0.42, bob = Math.sin(pos * 0.05) * 1.1 + Math.sin(time * 13) * 0.35, ay = ground - 178 * size + bob * size, pitch = clamp(speed / 9000, -0.014, 0.014);
    cx.fillStyle = "#04050acc"; cx.beginPath(); cx.ellipse(ax + 142 * size, ground + 2, 138 * size, 9 * size, 0, 0, 7); cx.fill();
    cx.save(); cx.translate(0, ground + 2); cx.scale(1, -0.62); cx.globalAlpha = 0.2 + shine * 0.12; cx.drawImage(auto, ax, -178 * size, 300 * size, 200 * size); cx.restore(); cx.globalAlpha = 1;
    cx.globalCompositeOperation = "lighter"; const go = 0.74 + 0.05 * Math.sin(time * 9); cx.globalAlpha = go; cx.drawImage(ray, nose - 8 * size, ay + 12 * size, 600 * size, 226 * size); cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
    const wheel = (x) => { cx.save(); cx.translate(ax + x * size, ground - 20 * size); cx.fillStyle = "#08090f"; cx.beginPath(); cx.arc(0, 0, 21 * size, 0, 7); cx.fill(); cx.rotate(turned); cx.fillStyle = "#3d4467"; cx.beginPath(); cx.arc(0, 0, 11.5 * size, 0, 7); cx.fill(); cx.strokeStyle = "#8089b8"; cx.lineWidth = 2 * size; for (let i = 0; i < 5; i++) { cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(i * 1.2566) * 10 * size, Math.sin(i * 1.2566) * 10 * size); cx.stroke(); } cx.restore(); };
    wheel(65); wheel(238); cx.save(); cx.translate(ax + 142 * size, ay + 150 * size); cx.rotate(pitch); cx.translate(-142 * size, -150 * size); cx.drawImage(auto, 0, 0, 300 * size, 200 * size); cx.globalAlpha = 0.4 * (1 - shine); cx.drawImage(shade, 0, 0, 300 * size, 200 * size); cx.restore();
    cx.globalCompositeOperation = "lighter"; cx.globalAlpha = 0.9; cx.drawImage(beam, nose - 38 * size, ay + 78 * size, 62 * size, 62 * size); cx.globalAlpha = 0.5 + (speed < 30 ? 0.35 : 0); cx.fillStyle = "#ff4a5c"; cx.beginPath(); cx.ellipse(ax + 14 * size, ay + 120 * size, 10 * size, 12 * size, 0, 0, 7); cx.globalAlpha *= 0.35; cx.fill();
    // the faster you go, the more the passing traffic smears
    const rush = clamp(Math.abs(speed) / 2600); if (rush > 0.02) for (let i = 0; i < 9; i++) { const m = motes[i + 30], len = (120 + m[0] * 380) * rush, x = (((m[1] * W * 2 - pos * (1.4 + m[2])) % (W * 1.6)) + W * 1.6) % (W * 1.6) - W * 0.3, y = road + 6 + m[3] * (H - road) * 0.16, g = cx.createLinearGradient(x, 0, x + len, 0), c = i % 3 ? WARM : "255,90,110"; g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},1)`); cx.globalAlpha = rush * 0.5; cx.fillStyle = g; cx.fillRect(x, y, len, 1.6); }
    cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; cx.fillStyle = edge; cx.fillRect(0, 0, W, H);
    return { x: lit.map((_, i) => lamp(i)), lit, pos };
  }
  return { lay, draw };
}
