import { clamp, drawn, h, scenes, soft } from "./kit";
// Switches that fired on "the" in the held-out text, and the sweep from docs/sae_sweep.json.
const on = [1801, 619, 1707, 463, 428, 1893, 533, 168, 79, 2276, 2995, 592, 2549, 942, 765, 274, 1770, 988, 2520, 1654, 2282];
const sweep = [[126.81, 77.01], [75.12, 63.71], [28.25, 37.09], [5.48, -13.13]];
export default (stage) => {
  const { tl } = stage, parts = ["Attention", "Rotary positions", "RMS norm", "SwiGLU"];
  const slabs = Array.from({ length: 6 }, (_, i) => h("div.ns-slab" + (i === 3 ? ".read" : ""), { "--i": i })), tags = h("ul.ns-tags", parts.map((t) => h("li", t))), stack = h("div.ns-stack", slabs);
  const dots = drawn(tl, 1, 0.86, (cx, w, H, t) => {
    cx.clearRect(0, 0, w, H); const cols = w < 520 ? 48 : 96, rows = 3072 / cols, g = Math.min(w / cols, H / rows), ox = (w - g * cols) / 2, oy = (H - g * rows) / 2, lit = new Map(on.map((k, i) => [k, i]));
    for (let i = 0; i < 3072; i++) { const x = ox + ((i % cols) + 0.5) * g, y = oy + (Math.floor(i / cols) + 0.5) * g, n = lit.get(i), show = clamp(t * 4 - ((i % cols) / cols) * 1.1), go = n === undefined ? 0 : soft(clamp((t - 0.46 - (n / 21) * 0.2) / 0.12)); cx.globalAlpha = show; cx.fillStyle = go ? "#d11a50" : "#e98aa9"; const dim = n === undefined ? 1 - 0.55 * clamp((t - 0.44) * 6) : 1; cx.globalAlpha = show * dim; cx.beginPath(); cx.arc(x, y, g * (0.2 + go * 0.38), 0, 7); cx.fill(); } cx.globalAlpha = 1;
  });
  const say = h("p.ns-say", h("b", "21"), " of 3,072 on, for an average word");
  const chart = drawn(tl, 2, 0.9, (cx, w, H, t) => {
    cx.clearRect(0, 0, w, H); const small = w < 520, fs = small ? 14 : Math.max(17, Math.min(30, w / 66)), L = small ? 8 : 4, R = small ? 12 : 40, T = fs * 2.5, B = fs * 2.9, X = (v) => L + ((w - L - R) * v) / 140, Y = (v) => T + ((H - T - B) * (90 - v)) / 115; cx.font = `500 ${fs}px "Instrument Sans"`; cx.fillStyle = "#2b0513"; cx.lineCap = "round";
    const zero = clamp(t * 4); cx.strokeStyle = "#2b051355"; cx.lineWidth = 1.5; cx.setLineDash([5, 6]); cx.beginPath(); cx.moveTo(L, Y(0)); cx.lineTo(L + (w - L - R) * zero, Y(0)); cx.stroke(); cx.setLineDash([]); cx.globalAlpha = zero; cx.textAlign = "right"; cx.fillText("No better than guessing the average", w - R, Y(0) + fs + 8); cx.textAlign = "left"; cx.fillText("Switches on for each word", L, H - 8); cx.fillText("How much of the layer it keeps", L, 18); cx.globalAlpha = 1;
    const p = clamp((t - 0.16) / 0.42) * 3; cx.strokeStyle = "#e8336c"; cx.lineWidth = small ? 4 : fs * .36; cx.beginPath(); sweep.slice().reverse().forEach(([x, y], i, all) => { if (i > p + 1) return; if (i <= p) i ? cx.lineTo(X(x), Y(y)) : cx.moveTo(X(x), Y(y)); else { const [a, b] = all[i - 1], f = p - (i - 1); if (f > 0) cx.lineTo(X(a + (x - a) * f), Y(b + (y - b) * f)); } }); cx.stroke();
    sweep.slice().reverse().forEach(([x, y], i) => { const go = clamp((p - i + 0.2) * 3); if (!go) return; cx.globalAlpha = go; cx.fillStyle = "#e8336c"; cx.beginPath(); cx.arc(X(x), Y(y), (small ? 6 : fs * .5) * go, 0, 7); cx.fill(); cx.fillStyle = "#2b0513"; const text = y < 0 ? "Worse" : Math.round(y) + "%"; cx.fillText(text, X(x) + fs * .85, Y(y) + (y < 0 ? fs * .35 : fs * 1.4)); }); cx.globalAlpha = 1;
    const f = clamp((t - 0.66) / 0.16); if (f) { cx.globalAlpha = f; cx.fillStyle = "#2b0513"; cx.beginPath(); cx.arc(X(21.06), Y(76.76), (small ? 8 : fs * .72) * f, 0, 7); cx.fill(); cx.font = `600 ${fs + 3}px "Instrument Sans"`; cx.fillText(small ? "The one I kept: 21 on, 76.8%" : "The one I kept, trained longer: 21 on, 76.8%", X(21.06) - (small ? 12 : 14), Y(76.76) - (small ? 16 : fs * 1.35)); cx.globalAlpha = 1; }
  });
  scenes(stage, h("div.ns-model", stack, tags), h("div.ns-dots", dots, say), h("div.ns-chart", chart));
  tl.from(slabs, { opacity: 0, y: -80, duration: 0.18, stagger: 0.045, ease: "power3.out" }, 0.01).to(slabs[3], { "--out": 1, duration: 0.2, ease: "power3.inOut" }, 0.42).from(tags.children, { opacity: 0, x: -20, duration: 0.14, stagger: 0.05, ease: "power3.out" }, 0.52).from(say, { opacity: 0, y: 12, duration: 0.12 }, 1.42);
};
