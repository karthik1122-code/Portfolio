// One explainer film: one piece of the product up close, a sentence with a rolling word, the real product being worked, the result, the name.
// Every number is from the project's README or its test run. render.mjs steps it frame by frame; ?cover=1 holds the first scene as the cover.
import gsap from "gsap";
import { demos } from "../app/live/demos.js";
import { PIECES } from "../app/live/pieces.js";
import { marks } from "../app/marks.js";
import { products } from "../app/products.js";
import { perform } from "./film.js";

const W = (t) => t.split(" ").map((w) => `<span class="w"><span>${w}</span></span>`).join(" ");
/** line: the sentence, with the words that roll. result: big line and small line. */
const PLAN = {
  signoff: { line: ["Let AI", ["send your email", "refund money", "run commands"], "and still decide"], result: ["44 attacks", "37 blocked, 7 held for a person. None got through."] },
  kvstore: { line: ["Pull the plug", ["halfway through", "mid-write", "20 times"], "and lose nothing"], result: ["3,530 writes", "Killed 20 times. Everything it had confirmed came back."] },
  tinygpt: { line: ["Watch AI pick", ["the first word", "the next word", "every word"], "and pick for it"], result: ["50,176 numbers", "That’s the whole model, running in your browser."] },
  nanoscope: { line: ["Find the switch for", ["places", "feelings", "food"], "inside a small AI"], result: ["One switch, one idea", "Pick a switch and read the words that turn it on."] },
  footnote: { line: ["Answers with", ["the page", "the paragraph", "the exact line"], "they came from"], result: ["30 of 35 questions", "had the right passage in the top three. If it’s not there, it says so."] },
  comeback: { line: ["Sort out", ["slow banks", "expired cards", "disputes"], "without guessing"], result: ["200 copies, counted once", "The same payment event, sent 200 times at the same moment."] },
  evalkit: { line: ["Is your AI", ["better,", "sharper,", "smarter,"], "or just lucky?"], result: ["5,000 redraws", "One honest answer about your score."] },
  dogear: { line: ["Turn notes into", ["tasks", "names", "dates"], "with one fold"], result: ["One line, one task", "With the person and the date read from the line. No AI needed."] },
};
const params = new URLSearchParams(location.search), slug = params.get("p"), p = products.find((x) => x.slug === slug), plan = PLAN[slug], root = document.getElementById("film"); root.className = "f " + slug; root.dataset.p = slug;
const make = (cls, html, to = root) => { const e = document.createElement("div"); e.className = cls; if (html) e.innerHTML = html; to.append(e); return e; }, wait = (s) => new Promise((r) => { gsap.delayedCall(s, r); });
const logo = `<svg viewBox="0 0 32 32">${marks[slug]}</svg>`, up = (el, o = {}) => gsap.fromTo(el.querySelectorAll(".w>span"), { yPercent: 118, rotation: 3 }, { yPercent: 0, rotation: 0, duration: 0.75, stagger: 0.045, ease: "expo.out", ...o });
const show = (s) => { root.querySelectorAll(".sc").forEach((e) => { e.style.visibility = e === s ? "visible" : "hidden"; }); gsap.fromTo(s.querySelector(".hold") ?? s.firstElementChild, { scale: 0.94 }, { scale: 1, duration: 0.9, ease: "expo.out" }); };

const FLAT = { signoff: "#5a34e6", kvstore: "#2f6a70", tinygpt: "#7a45ae", nanoscope: "#ffa3c1", footnote: "#115a3a", comeback: "#2347f5", evalkit: "#bdd0ff", dogear: "#ffdf3d" }, C2 = getComputedStyle(root).getPropertyValue("--c2").trim();
/** Blocks of the next scene's colour sweep in, the scene changes behind them, and they clear. */
const wipe = async (to, color) => {
  const cv = root.querySelector(".wipe"), x = cv.getContext("2d"), S = 60, cells = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 32; i++) for (let j = 0; j < 18; j++) cells.push([i * S, j * S, (i / 32) * 0.62 + rnd() * 0.38]);
  const draw = (t, out) => { x.clearRect(0, 0, 1920, 1080); x.fillStyle = color; for (const [a, b, k] of cells) if (out ? k > t : k <= t) x.fillRect(a, b, S, S); }, v = { t: 0 };
  gsap.to(v, { t: 1, duration: 0.3, ease: "power1.in", onUpdate: () => draw(v.t, false) }); await wait(0.31); show(to); const o = { t: 0 }; draw(0, true); gsap.to(o, { t: 1.01, duration: 0.34, ease: "power1.out", onUpdate: () => draw(o.t, true) });
};
async function ready() {
  const a = make("sc one", `<div class="cam"><div class="piece hold"><div class="pc">${PIECES[slug].html}</div></div></div>`), b = make("sc two", `<h1 class="hold"><span class="row">${W(plan.line[0])} <span class="roll2"><i class="cap"></i><span class="col">${plan.line[1].map((t) => `<span>${t}</span>`).join("")}</span></span></span><span class="tail">${W(plan.line[2])}</span></h1>`), c = make("sc three", `<h2 class="hd"></h2><div class="cam"><div class="rig"><div class="win stage light ${p.tone} ${slug}"><div class="demo"></div></div></div></div>`), d = make("sc four", `<div class="hold"><h2>${W(plan.result[0])}</h2><p>${plan.result[1]}</p></div>`), e = make("sc five", `<div class="hold"><div class="nm">${logo}<b>${p.name}</b></div><p><u>karthikuppari.vercel.app</u></p></div><i class="arrow"><svg viewBox="0 0 24 24"><path d="M4 2.5 19.5 12l-6.9 1.5L9.4 20z"/></svg></i>`), sheet = document.createElement("canvas"); sheet.width = 1920; sheet.height = 1080; sheet.className = "wipe"; root.append(sheet);
  const q = (x) => a.querySelectorAll(x), piece = a.querySelector(".piece"), act = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } }); PIECES[slug].play(act, q);
  if (params.has("cover")) { root.classList.add("cov"); show(a); act.progress(1); make("nameplate", `${logo}<b>${p.name}</b><span>${p.kind}</span>`, a); globalThis.set = true; return; }
  const win = c.querySelector(".win"), rig = c.querySelector(".rig"), hd = c.querySelector(".hd"); await demos[slug](win.firstElementChild); const ANG = [[9, -15], [7, 13], [10, -10], [6, 14], [3, 0]]; let shot = 0;
  const say = (t) => { const old = hd.querySelectorAll(".w>span"), next = () => { hd.innerHTML = W(t); up(hd); }; if (old.length) gsap.to(old, { yPercent: -118, duration: 0.25, stagger: 0.015, ease: "power2.in", onComplete: next }); else next(); const [x, y] = ANG[shot++ % ANG.length]; gsap.to(rig, { rotationX: x, rotationY: y, duration: 2.4, ease: "power2.inOut" }); };
  root.querySelectorAll(".sc").forEach((s) => { s.style.visibility = "hidden"; });
  globalThis.play = async () => {
    show(a); act.play(0); gsap.fromTo(piece, { rotationX: 24, rotationY: -30, rotationZ: 5, z: -300 }, { rotationX: 10, rotationY: 16, rotationZ: -2, z: 60, duration: 3.3, ease: "power2.out" }); await wait(2.95);
    await wipe(b, C2); const h = b.querySelector("h1"), row = b.querySelector(".row"), col = b.querySelector(".col"), w = [...col.children], box = b.querySelector(".roll2"), cap = b.querySelector(".cap"), wide = w.map((x) => x.offsetWidth), size = Math.min(150, (150 * 1640) / (row.offsetWidth - box.offsetWidth + Math.max(...wide))); h.style.fontSize = size + "px"; const fit = wide.map((x) => (x * size) / 150);
    gsap.set(box, { width: fit[0] }); gsap.set(w, { opacity: (n) => (n ? 0 : 1) }); gsap.set(b.querySelectorAll(".tail .w>span"), { yPercent: 118 }); up(row, { delay: 0.02 }); gsap.from(col, { y: 90, opacity: 0, duration: 0.6, delay: 0.18, ease: "expo.out" }); gsap.fromTo(cap, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.55, delay: 0.3, ease: "expo.out" }); gsap.to(w[1], { opacity: 0.2, duration: 0.4, delay: 0.4 }); await wait(1.05);
    for (const n of [1, 2]) { gsap.to(col, { y: -n * 1.24 * size, duration: 0.5, ease: "back.out(1.5)" }); w.forEach((x, k) => gsap.to(x, { opacity: k === n ? 1 : Math.abs(k - n) === 1 ? 0.2 : 0, duration: 0.3 })); gsap.to(box, { width: fit[n], duration: 0.42, ease: "power3.out" }); gsap.fromTo(cap, { scale: 1.06 }, { scale: 1, duration: 0.4, ease: "power2.out" }); await wait(n === 2 ? 0.55 : 0.75); }
    gsap.to(w[1], { opacity: 0, duration: 0.2 }); gsap.to(b.querySelectorAll(".tail .w>span"), { yPercent: 0, duration: 0.7, stagger: 0.05, ease: "expo.out" }); await wait(1.35);
    show(c); gsap.timeline().fromTo(rig, { scale: 2.1, x: 520, y: 330, rotationX: 40, rotationY: -36, rotationZ: 10 }, { scale: 1.75, x: -240, y: 120, rotationX: 30, rotationY: 24, rotationZ: -6, duration: 1.15, ease: "sine.inOut" }).to(rig, { scale: 1, x: 0, y: 0, rotationX: 10, rotationY: -8, rotationZ: 0, duration: 0.95, ease: "power4.inOut" }); await wait(1.85); await perform(win, slug, say); await wait(0.05); await wipe(d, C2); up(d); [...d.querySelectorAll("h2 .w>span")].slice(0, 1).forEach((x) => { const n = Number(x.textContent.replace(/,/g, "")); if (n > 9) { const v = { n: 0 }; gsap.to(v, { n, duration: 1.1, ease: "power3.out", onUpdate: () => { x.textContent = Math.round(v.n).toLocaleString("en-US"); } }); } }); gsap.from(d.querySelector("p"), { y: 40, opacity: 0, duration: 0.7, delay: 0.4, ease: "power3.out" }); await wait(3);
    show(e); gsap.from(e.querySelector(".nm svg"), { scale: 0, rotation: -50, duration: 0.8, ease: "back.out(1.7)" }); gsap.fromTo(e.querySelector("b"), { clipPath: "inset(-20% 100% -20% 0)", x: -50 }, { clipPath: "inset(-20% -5% -20% 0)", x: 0, duration: 0.8, delay: 0.12, ease: "expo.out" }); gsap.from(e.querySelector("p"), { opacity: 0, y: 24, duration: 0.6, delay: 0.5 }); const cur = e.querySelector(".arrow"), u = e.querySelector("u").getBoundingClientRect(); gsap.fromTo(cur, { x: 1500, y: 1120, opacity: 1 }, { x: u.left + u.width * 0.72, y: u.top + u.height * 0.62, duration: 0.95, delay: 0.75, ease: "power3.inOut" }); await wait(1.8); gsap.fromTo(cur.firstChild, { scale: 1 }, { keyframes: { scale: [1, 0.74, 1] }, duration: 0.36 }); gsap.to(e.querySelector("u"), { backgroundSize: "100% 5px", duration: 0.45, ease: "power3.out" }); await wait(1.7); globalThis.over = true;
  };
  globalThis.set = true;
}
ready();
