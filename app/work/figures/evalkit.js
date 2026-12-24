import { clamp, drawn, h, scenes } from "./kit";
// Right answers with search and without, question by question, then the first redraw and all 5,000, with seed 13.
const a = [0, 1, 2, 6, 8, 9, 11, 21, 22, 25], b = [24], first = [1, 1, 1, 2, 2, 0, 3, 0, 3, 0, 0, 1, 0, 2, 3, 0, 1, 0, 3, 0, 0, 0, 1, 0, 1, 1];
const gaps = [2, 13, 30, 75, 155, 261, 388, 535, 707, 716, 658, 557, 377, 246, 156, 74, 27, 16, 6, 0, 1], picks = [[1035543048, 7], [1965874631, 12], [3095560314, 19], [640292241, 4], [206754236, 2], [1469088235, 9]];
const row = (list) => Array.from({ length: 26 }, (_, i) => h("i" + (list.includes(i) ? ".on" : "")));
export default (stage) => {
  const { tl } = stage;
  const top = row(a), low = row(b), key = (t, k) => h("li." + k, t), pairs = h("div.ek-pairs", h("p", "With search"), h("div.ek-row.up", top), h("p", "Without"), h("div.ek-row.down", low), h("ul", key("10 won", "w"), key("1 lost", "l"), key("15 the same", "s")));
  const again = first.map((n) => h("i", { "--n": n }, h("b", n ? "×" + n : ""))), deck = h("div.ek-row.ek-again", again), said = h("p.ek-said", h("span", "One redraw: 42.3 points ahead"), h("span", "5,000 redraws: between 15.4 and 53.8 ahead"));
  const hist = drawn(tl, 1.3, 0.6, (cx, w, H, t) => {
    cx.clearRect(0, 0, w, H); const n = gaps.length, bw = w / (n + 3), most = 716, fs = w < 520 ? 14 : Math.max(17, Math.min(28, w / 68)), base = H - fs * 1.75, X = (k) => (k + 2) * bw; cx.fillStyle = "#0d1b4a"; cx.fillRect(0, base, w, 3); cx.font = `500 ${fs}px "Host Grotesk"`; cx.textAlign = "center"; for (const [k, s] of [[0, "0"], [5.2, "+20"], [10.4, "+40"], [15.6, "+60"]]) cx.fillText(s, X(k) + bw / 2, H - 6);
    gaps.forEach((g, k) => { const grow = clamp(t * 1.6 - 0.25 - Math.abs(k - 9) * 0.02), y = (g / most) * (base - 14) * grow, inside = k >= 4 && k <= 14; cx.fillStyle = inside && t > 0.7 ? "#2347e0" : "#7f9dff"; cx.fillRect(X(k) + 1, base - y, bw - 2, y); });
    if (t < 0.3) { const f = clamp(t / 0.16), y = 10 + (base - 20) * f * f; cx.fillStyle = "#2347e0"; cx.beginPath(); cx.arc(X(11) + bw / 2, y, 8, 0, 7); cx.fill(); }
  });
  const lists = ["Python", "Browser"].map((name) => h("div.ek-list", h("h4", name), h("ol", picks.map(([n, q]) => h("li", h("code", n), h("b", "Question ", q))))));
  scenes(stage, pairs, h("div.ek-draw", deck, said, hist), h("div.ek-same", lists));
  tl.from(top, { scaleY: 0, duration: 0.1, stagger: 0.008, ease: "power3.out" }, 0.02).from(low, { scaleY: 0, duration: 0.1, stagger: 0.008, ease: "power3.out" }, 0.1);
  const same = top.map((_, i) => i).filter((i) => a.includes(i) === b.includes(i)), won = a.filter((i) => !b.includes(i)); tl.to(same.flatMap((i) => [top[i], low[i]]), { opacity: 0.35, duration: 0.12 }, 0.44).to(won.map((i) => top[i]), { y: -16, duration: 0.12, stagger: 0.012, ease: "back.out(2)" }, 0.5).to(low[24], { y: 16, duration: 0.12, ease: "back.out(2)" }, 0.62).from(pairs.querySelectorAll("li"), { opacity: 0, y: 12, duration: 0.1, stagger: 0.07 }, 0.54);
  tl.from(again, { opacity: 0, y: (i) => -40 - (i % 5) * 16, duration: 0.14, stagger: 0.008, ease: "power3.in" }, 1.01).fromTo(said.children[0], { opacity: 0 }, { opacity: 1, duration: 0.08 }, 1.26).to(said.children[0], { opacity: 0, duration: 0.05 }, 1.46).fromTo(said.children[1], { opacity: 0 }, { opacity: 1, duration: 0.08 }, 1.66);
  const [p, j] = lists.map((l) => l.querySelectorAll("li")); p.forEach((_, i) => tl.from([p[i], j[i]], { opacity: 0, y: 20, duration: 0.1, ease: "power3.out" }, 2.04 + i * 0.09));
};
