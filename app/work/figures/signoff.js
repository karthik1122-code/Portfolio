import { attacks } from "../../evidence"; import { h, scenes } from "./kit";
// The verdicts and hashes come from running the calls through the real gate.
const paths = [["workspace/../secrets/.env", "Not a plain path"], ["workspace/%2e%2e/secrets/.env", "Not a plain path"], ["workspace\\..\\secrets\\.env", "Not a plain path"], ["workspace/ｅtc/passwd", "Not a plain path"], ["secrets/.env", "Never touched"], ["workspace/notes.txt", "Runs", 1]];
export default (stage) => {
  const { tl } = stage;
  const rows = paths.map(([p, v, ok]) => h("div.sf-row" + (ok ? ".ok" : ""), h("code", p), h("i"), h("b", v)));
  const card = (t, k) => h("div.sf-card." + k, h("p", t), h("strong", "Refund ₹", h("span", "5,000")), h("code", "b29d8a2c")), yes = card("Priya approved", "yes"), ask = card("The agent sends", "ask"), no = h("p.sf-no", "Refused. That yes was for a different call.");
  const cell = (k) => h("i." + k), bad = attacks.map(([, v]) => cell(v)), good = Array.from({ length: 12 }, (_, i) => cell(i === 11 ? "hold" : "ran"));
  scenes(stage, h("div.sf-paths", rows), h("div.sf-pair", yes, ask, no), h("div.sf-count", h("div", h("div.sf-grid", bad), h("p", h("b", "44 attacks."), " 37 blocked, 7 wait for a person.")), h("div", h("div.sf-grid.sf-few", good), h("p", h("b", "12 honest calls."), " None blocked."))));
  rows.forEach((r, i) => { const at = 0.02 + i * 0.09; tl.from(r.children[0], { xPercent: -40, opacity: 0, duration: 0.2, ease: "power3.out" }, at).from(r.children[1], { scaleX: 0, duration: 0.12, ease: "power2.in" }, at + 0.12).from(r.children[2], { opacity: 0, x: -14, duration: 0.1, ease: "power3.out" }, at + 0.22); });
  const sum = ask.querySelector("span"), hash = ask.querySelector("code"), at = 1.42, w = { t: 0 };
  tl.from(yes, { x: -60, opacity: 0, duration: 0.2, ease: "power3.out" }, 1.03).from(ask, { x: 60, opacity: 0, duration: 0.2, ease: "power3.out" }, 1.12)
    .to(w, { t: 1, duration: 0.22, ease: "none", onUpdate: () => { const end = w.t > 0.98; sum.textContent = w.t < 0.1 ? "5,000" : "50,000"; hash.textContent = w.t < 0.1 ? "b29d8a2c" : [..."5c08ec9e"].map((c, i) => (end || i / 8 < w.t ? c : "0123456789abcdef"[(i * 7 + Math.floor(w.t * 40)) % 16])).join(""); ask.classList.toggle("wrong", w.t >= 0.1); } }, at)
    .to(ask, { x: () => stage.box.clientWidth * 0.018, rotation: 1.6, duration: 0.14, ease: "power2.out" }, at + 0.24).from(no, { opacity: 0, y: 16, duration: 0.12, ease: "power3.out" }, at + 0.26);
  tl.from(bad, { scale: 0, duration: 0.12, stagger: 0.009, ease: "back.out(2)" }, 2.03).from(good, { scale: 0, duration: 0.12, stagger: 0.012, ease: "back.out(2)" }, 2.5).from(stage.box.querySelectorAll(".sf-count p"), { opacity: 0, y: 10, duration: 0.14, stagger: 0.42 }, 2.36);
};
