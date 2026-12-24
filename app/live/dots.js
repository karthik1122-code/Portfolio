// 3,809 dots. Each is one row in evidence.js: a question, an attack, a delivery or a write.
// A dot carries its project's colour. When its turn comes, that project's field pours over the page from where the dots are.
import { attacks, deliveries, questions, rounds } from "../evidence";
const total = questions.length + attacks.length + deliveries + rounds.reduce((a, b) => a + b, 0), ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const NIGHT = "#0c0c0e", GROUPS = ["#ffd94a", "#9d82ff", "#ffd23f", "#e4fff5"];
/** The field, the dust, and what each dot looks like, at every stop. */
const WORLDS = [
  { field: NIGHT, dust: "#333338", dot: GROUPS },
  { field: "#fdfdf9", dust: "#0d332524", dot: ["#0d3325"], miss: "#e5484d" },
  { field: "#07050f", glow: "#2a1a66", dust: "#9d82ff40", dot: ["#9d82ff"], ring: "#ffffff" },
  { field: "#1a3ada", dust: "#ffffff2e", dot: ["#ffd23f"], ring: "#ffffffa6" },
  { field: "#05292d", dust: "#17a39b80", dot: ["#8ff5dc"] },
  { field: NIGHT, dust: "#333338", dot: GROUPS },
];
const smooth = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * x * (x * (x * 6 - 15) + 10); };

export function dots(canvas) {
  const cx = canvas.getContext("2d"), N = total, a = questions.length, b = a + attacks.length, c = b + deliveries, seed = Float32Array.from({ length: N * 3 }, (_, i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); }); let W = 0, H = 0, ox = 0, oy = 0, far = 0, shapes = [], hollow = new Set();
  /** Where every dot sits at each stop. Dots that aren't in the picture drift as dust. */
  function lay() {
    W = canvas.clientWidth; H = canvas.clientHeight; const k = Math.min(1.75, devicePixelRatio || 1); canvas.width = W * k; canvas.height = H * k; cx.setTransform(k, 0, 0, k, 0, 0); const wide = W > 760, box = wide ? { x: W * 0.47, y: H * 0.16, w: W * 0.47, h: H * 0.66 } : { x: W * 0.07, y: H * 0.13, w: W * 0.86, h: H * 0.36 };
    ox = box.x + box.w / 2; oy = box.y + box.h / 2; far = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) + 4;
    const dust = () => { const o = new Float32Array(N * 3); for (let i = 0; i < N; i++) { o[i * 3] = seed[i * 3] * W; o[i * 3 + 1] = seed[i * 3 + 1] * H; o[i * 3 + 2] = 0.9 + seed[i * 3 + 2] * 1.1; } return o; };
    const grid = (o, from, to, cols, fill = 0.62) => { const n = to - from, r = Math.ceil(n / cols), s = Math.min(box.w / cols, box.h / r), x = box.x + (box.w - s * cols) / 2, y = box.y + (box.h - s * r) / 2; for (let i = 0; i < n; i++) { const j = (from + i) * 3; o[j] = x + (i % cols + 0.5) * s; o[j + 1] = y + (Math.floor(i / cols) + 0.5) * s; o[j + 2] = s * fill / 2; } return { s, x, y, r }; };
    const cloud = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const t = seed[i * 3] * 6.283, r = Math.sqrt(seed[i * 3 + 1]) * (wide ? Math.min(W * 0.27, H * 0.44) : W * 0.42); cloud[i * 3] = (wide ? W * 0.7 : W * 0.5) + Math.cos(t) * r; cloud[i * 3 + 1] = (wide ? H * 0.5 : H * 0.33) + Math.sin(t) * r; cloud[i * 3 + 2] = 1.3 + seed[i * 3 + 2] * 1.9; }
    const q = dust(), g = grid(q, 0, a, wide ? 6 : 7), hits = questions.map((x, i) => [x[1] > 0 && x[1] <= 3, i]), order = [...hits.filter((x) => x[0]), ...hits.filter((x) => !x[0])]; order.forEach(([hit], i) => { const cols = wide ? 6 : 7, up = hits.filter((x) => x[0]).length, n = hit ? i : i - up, row = hit ? Math.floor(n / cols) : Math.ceil(up / cols) + 0.45, j = i * 3; q[j] = g.x + (n % cols + 0.5) * g.s; q[j + 1] = g.y + (row + 0.2) * g.s; });
    const s = dust(); grid(s, a, b, wide ? 8 : 9); hollow = new Set(attacks.map((x, i) => (x[1] === "hold" ? a + i : -1)));
    const d = dust(); grid(d, b, c, 20, 0.5); const w = dust(); { const top = Math.max(...rounds), cell = box.w / rounds.length; let per = 1, z = 10; for (; z > 1.6; z -= 0.1) { per = Math.max(1, Math.floor((cell - 5) / z)); if (Math.ceil(top / per) * z < box.h) break; } let i = c; rounds.forEach((n, r) => { for (let m = 0; m < n; m++, i++) { w[i * 3] = box.x + (r + 0.5) * cell + (m % per - (per - 1) / 2) * z; w[i * 3 + 1] = box.y + box.h - Math.floor(m / per) * z; w[i * 3 + 2] = z * 0.4; } }); }
    // Last stop: the claim itself, spelled in dots.
    const t = document.createElement("canvas"), tx = t.getContext("2d"), lines = wide ? ["until the", "numbers", "hold up."] : ["until the", "numbers", "hold up."], fs = Math.min(W / (wide ? 4.6 : 4.3), H / 3.5); t.width = W = Math.round(W); t.height = H = Math.round(H); tx.font = `600 ${fs}px Mona,sans-serif`; tx.letterSpacing = `${-fs * 0.05}px`; tx.textAlign = "center"; tx.textBaseline = "middle"; lines.forEach((l, i) => tx.fillText(l, W / 2, H / 2 + (i - 1) * fs * 0.86)); const px = tx.getImageData(0, 0, W, H).data, spots = []; let step = 14; for (; step > 2; step -= 0.05) { spots.length = 0; for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (px[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 120) spots.push(x, y); if (spots.length / 2 >= N) break; }
    const word = new Float32Array(N * 3), M = Math.max(1, spots.length / 2); for (let i = 0; i < N; i++) { const j = i * 1597 % M * 2; word[i * 3] = spots[j] ?? W / 2; word[i * 3 + 1] = spots[j + 1] ?? H / 2; word[i * 3 + 2] = step * 0.46; }
    shapes = [cloud, q, s, d, w, word];
  }
  const main = [[0, N], [0, a], [a, b], [b, c], [c, N], [0, N]];
  /** at: 0 to 5. Whole numbers are the stops. */
  function draw(at, time, mx, my) {
    if (!shapes.length) return; const s = Math.min(4, Math.floor(at)), f = at - s, A = shapes[s], B = shapes[s + 1], inA = main[s], inB = main[s + 1], from = WORLDS[s], to = WORLDS[s + 1], pour = smooth((f - 0.06) / 0.58), R = pour * far, R2 = R * R;
    const field = (w) => { cx.fillStyle = w.field; cx.fillRect(0, 0, W, H); if (w.glow) { const g = cx.createRadialGradient(ox, oy, 0, ox, oy, far * 0.62); g.addColorStop(0, w.glow); g.addColorStop(1, w.glow + "00"); cx.fillStyle = g; cx.fillRect(0, 0, W, H); } };
    if (pour < 1) field(from); if (pour > 0) { cx.save(); if (pour < 1) { cx.beginPath(); cx.arc(ox, oy, R, 0, 7); cx.clip(); } field(to); cx.restore(); }
    const plain = new Map(), rings = new Map(), put = (m, col, x, y, r) => { let l = m.get(col); if (!l) m.set(col, l = []); l.push(x, y, r); };
    for (let i = 0; i < N; i++) {
      const j = i * 3, lag = seed[j + 2] * 0.34, t = ease(Math.max(0, Math.min(1, (f - lag) / 0.66))), was = i >= inA[0] && i < inA[1] ? 1 : 0, is = i >= inB[0] && i < inB[1] ? 1 : 0, on = was + (is - was) * t, float = (1 - on) * 14 + (s === 0 ? (1 - t) * 6 : 0);
      let x = A[j] + (B[j] - A[j]) * t + Math.sin(time * 0.5 + seed[j] * 40) * float, y = A[j + 1] + (B[j + 1] - A[j + 1]) * t + Math.cos(time * 0.4 + seed[j + 1] * 40) * float; const r = A[j + 2] + (B[j + 2] - A[j + 2]) * t, dx = x - mx, dy = y - my, q = dx * dx + dy * dy; if (q < 12100) { const p = (1 - Math.sqrt(q) / 110) ** 2 * 46, l = Math.sqrt(q) || 1; x += dx / l * p; y += dy / l * p; }
      // A dot takes the colours of whichever field it is over.
      const over = (x - ox) ** 2 + (y - oy) ** 2 < R2, stop = over ? s + 1 : s, w = over ? to : from, group = i < a ? 0 : i < b ? 1 : i < c ? 2 : 3;
      if (on < 0.5) put(plain, w.dust, x, y, r); else if (w.miss && i >= 30 && i < a) put(plain, w.miss, x, y, r); else if ((stop === 2 && hollow.has(i)) || (stop === 3 && i > b)) put(rings, w.ring, x, y, r); else put(plain, w.dot[group] ?? w.dot[0], x, y, r);
    }
    for (const [col, l] of plain) { cx.fillStyle = col; cx.beginPath(); for (let i = 0; i < l.length; i += 3) { if (l[i + 2] < 1.7) cx.rect(l[i] - l[i + 2], l[i + 1] - l[i + 2], l[i + 2] * 2, l[i + 2] * 2); else { cx.moveTo(l[i] + l[i + 2], l[i + 1]); cx.arc(l[i], l[i + 1], l[i + 2], 0, 7); } } cx.fill(); }
    cx.lineWidth = 2; for (const [col, l] of rings) { cx.strokeStyle = col; cx.beginPath(); for (let i = 0; i < l.length; i += 3) { cx.moveTo(l[i] + l[i + 2] - 1, l[i + 1]); cx.arc(l[i], l[i + 1], Math.max(1, l[i + 2] - 1), 0, 7); } cx.stroke(); }
  }
  return { lay, draw };
}
