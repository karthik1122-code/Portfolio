import { rounds } from "../../evidence"; import { h, scenes } from "./kit";
// Record layout from src/record.h. These are the real bytes of one record, and the real checksum.
const log = [["city", "Pune"], ["score", "130"], ["name", "Karthik"], ["city", "Hyderabad"], ["score", "131"], ["lang", "te"], ["mode", "fast"], ["score", "132"]];
const parts = [["Checksum", "9c 3a 2f 1d"], ["Number", "16 00 00 00 00 00 00 00"], ["Key size", "04 00 00 00"], ["Value size", "09 00 00 00"], ["Key", "63 69 74 79", "city"], ["Value", "48 79 64 65 72 61 62 61 64", "Hyderabad"]];
export default (stage) => {
  const { tl } = stage;
  const blocks = log.map(([k, v], i) => { const old = log.findIndex((x, j) => j > i && x[0] === k); return Object.assign(h("div.kv-rec", { "--w": 20 + k.length + v.length }, h("span", k), h("b", v)), { old }); }), head = h("i.kv-head"), tape = h("div.kv-tape", blocks, head);
  const cells = [], groups = parts.map(([name, hex, text]) => { const bs = hex.split(" ").map((x) => { const c = h("i", x); cells.push(c); return c; }); return h("div.kv-part", h("p", name), h("div", bs), text ? h("b", text) : null); }), hit = cells[24], sums = h("p.kv-sum", h("span", "Stored ", h("code", "9c 3a 2f 1d")), h("span.now", "Counted again ", h("code", "9c 3a 2f 1d")));
  const most = Math.max(...rounds), bars = rounds.map((n) => h("div.kv-bar", { "--n": n / most }, h("i"), h("b", n)));
  scenes(stage, h("div.kv-log", tape), h("div.kv-one", h("div.kv-parts", groups), sums), h("div.kv-kills", h("div.kv-bars", bars), h("p", "Writes confirmed before each of 20 kills. Every one was still there.")));
  blocks.forEach((b, i) => { const at = 0.02 + i * 0.095; tl.from(b, { y: -90, opacity: 0, duration: 0.09, ease: "power3.in" }, at); blocks.forEach((o) => { if (o.old === i) tl.to(o, { opacity: 0.32, duration: 0.05 }, at + 0.09); }); });
  tl.fromTo(tape, { x: 0 }, { x: () => Math.min(0, tape.parentElement.clientWidth - tape.scrollWidth - 40), duration: 0.7, ease: "none" }, 0.12);
  tl.from(cells, { opacity: 0, y: 14, duration: 0.08, stagger: 0.007, ease: "power2.out" }, 1.02).from(stage.box.querySelectorAll(".kv-part p,.kv-part>b"), { opacity: 0, duration: 0.1 }, 1.24).from(sums.children, { opacity: 0, y: 12, duration: 0.1, stagger: 0.08 }, 1.32);
  const flip = { t: 0 }; tl.to(flip, { t: 1, duration: 0.02, onUpdate: () => { const bad = flip.t > 0.5; hit.textContent = bad ? "68" : "48"; hit.classList.toggle("bad", bad); groups[5].lastChild.textContent = bad ? "hyderabad" : "Hyderabad"; sums.classList.toggle("bad", bad); sums.lastChild.lastChild.textContent = bad ? "22 1d 38 f7" : "9c 3a 2f 1d"; } }, 1.58).fromTo(hit, { scale: 1 }, { scale: 1.5, duration: 0.05, yoyo: true, repeat: 1 }, 1.57);
  tl.from(bars.map((b) => b.firstChild), { scaleY: 0, duration: 0.24, stagger: 0.016, ease: "power2.out" }, 2.03).to(bars.map((b) => b.firstChild), { "--back": 1, duration: 0.2, stagger: 0.012, ease: "none" }, 2.46).from(bars.map((b) => b.lastChild), { opacity: 0, duration: 0.06, stagger: 0.016 }, 2.2);
};
