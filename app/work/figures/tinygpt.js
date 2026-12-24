import { drawn, h, scenes, clamp, soft, dice } from "./kit";
// The merges for this word, in the order the tokenizer learned them, and the same scores from both versions.
const word = [..."screen"], merges = [[-1, 0, 3], [2, 3, 10], [4, 5, 93], [-1, 1, 237], [-1, 3, 238], [-1, 5, 239]];
const same = [["in", 8.408096, 8.408095], ["through", 8.278878, 8.278878], ["near", 8.091147, 8.091146], ["behind", 7.737457, 7.737457], ["under", 7.635884, 7.635883], ["over", 7.615876, 7.615876]];
export default (stage) => {
  const { tl } = stage;
  const at = (i) => Math.max(0, i), joins = merges.map(([a, b]) => h("i", { "--a": at(a), "--b": at(b) + 1 })), letters = word.map((c) => h("b", c)), note = h("p", h("span", "Six letters"));
  const steps = ["Six letters", "3rd pair learned: the space joins the s", "10th pair learned: re", "93rd: en", "237th: sc", "238th: scre", "239th: one piece"];
  const rnd = dice(7), kept = new Set(); while (kept.size < 400) kept.add(Math.floor(rnd() * 6400)); const seat = new Map([...kept].sort((a, b) => a - b).map((k, i) => [k, i]));
  const lines = drawn(tl, 1, 0.86, (cx, w, H, t) => {
    cx.clearRect(0, 0, w, H); const tall = w < 520, cols = tall ? 64 : 100, rows = 6400 / cols, aw = tall ? w : w * 0.66, ah = tall ? H * 0.62 : H * 0.9, gx = aw / cols, gy = ah / rows, bx = tall ? 0 : w * 0.76, by = tall ? H * 0.74 : 0, bc = tall ? 40 : 20, bg = tall ? w / 40 : (w * 0.24) / 20, bh = tall ? (H * 0.24) / 10 : ah / 20;
    for (let i = 0; i < 6400; i++) { const x = (i % cols) * gx, y = Math.floor(i / cols) * gy, k = seat.get(i), show = clamp(t * 5 - (i / 6400) * 0.8); if (k === undefined) { cx.globalAlpha = 0.5 * show; cx.fillStyle = "#fff"; cx.fillRect(x, y, gx * 0.72, Math.max(1.4, gy * 0.34)); } }
    cx.fillStyle = "#ffd1e4"; for (const [i, k] of seat) { const x = (i % cols) * gx, y = Math.floor(i / cols) * gy, go = soft(clamp((t - 0.28 - (k / 400) * 0.22) / 0.34)), tx = bx + (k % bc) * bg, ty = by + Math.floor(k / bc) * bh; cx.globalAlpha = clamp(t * 5 - (i / 6400) * 0.8); cx.fillRect(x + (tx - x) * go, y + (ty - y) * go - Math.sin(go * 3.14) * 40, gx * 0.72 + (bg * 0.74 - gx * 0.72) * go, Math.max(1.4, gy * 0.34) + (bh * 0.4 - gy * 0.34) * go); } cx.globalAlpha = 1;
  });
  const rows = same.map(([w, a, b]) => h("tr", h("th", w), h("td", Number(a).toFixed(6)), h("td", Number(b).toFixed(6))));
  scenes(stage, h("div.tg-word", h("div.tg-letters", joins, letters), note), h("div.tg-lines", lines, h("p", h("b", "6,000 lines to learn from"), h("b", "400 kept back"))), h("div.tg-same", h("table", h("thead", h("tr", h("th", "Next word"), h("td", "PyTorch"), h("td", "JavaScript"))), h("tbody", rows)), h("p", "Furthest apart across all 512 pieces: 0.0000014")));
  const s = { n: 0 }, tell = () => { note.firstChild.textContent = steps[Math.round(s.n)]; };
  tl.from(letters, { y: 60, opacity: 0, duration: 0.16, stagger: 0.02, ease: "back.out(1.6)" }, 0.01); joins.forEach((j, i) => tl.fromTo(j, { scaleX: 0.3, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.09, ease: "back.out(1.7)" }, 0.22 + i * 0.1)); tl.to(s, { n: 6, duration: 0.6, ease: "steps(6)", onUpdate: tell }, 0.17);
  tl.from(rows, { opacity: 0, y: 18, duration: 0.1, stagger: 0.05, ease: "power3.out" }, 2.03).from(stage.box.querySelector(".tg-same p"), { opacity: 0, duration: 0.12 }, 2.42);
};
