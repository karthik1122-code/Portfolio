// Small shared tools. No scenes, colours, type or transitions live here: each film brings its own.
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { marks } from "../app/marks.js";
gsap.registerPlugin(CustomEase);
export { gsap };
export const W = 1920, H = 1080;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
export const out = (t) => 1 - (1 - t) ** 4, inOut = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2), back = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
/** 0 to 1 while t goes from a to b. */
export const seg = (t, a, b, e = (x) => x) => e(clamp((t - a) / (b - a)));
export const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const el = (to, cls, html = "", style = "") => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html; e.style.cssText = style; to.append(e); return e; };
export const canvas = (to, cls = "", w = W, h = H) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.className = cls; to.append(c); return /** @type {any} */ (c.getContext("2d", { willReadFrequently: true })); };
/** Text split so words stay whole. <b>…</b> marks a word that needs its own treatment. */
export const chars = (to, cls, text, style = "") => { const e = el(to, cls, "", style); for (const w of text.split(" ")) { const s = document.createElement("span"); s.className = "wd" + (w.startsWith("*") ? " em" : ""); s.innerHTML = [...w.replace(/\*/g, "")].map((c) => `<i>${c}</i>`).join(""); e.append(s, " "); } return e; };
export const marks_ = marks;
export const mark = (slug, cls = "") => `<svg class="${cls}" viewBox="0 0 32 32">${marks[slug]}</svg>`;
/** Shows an element between two times. */
export const span = (tl, e, a, b) => { tl.set(e, { visibility: "visible" }, a); if (b !== undefined) hide(tl, e, b); return e; };
/** Hides an element with everything inside it, whatever its children were set to. */
export const hide = (tl, e, at) => tl.set(e, { visibility: "hidden", clipPath: "inset(50%)" }, at);
/** A held phrase is never quite still: it keeps moving towards you until it leaves. */
export const drift = (tl, e, a, b, to = 1.05, o = "50% 50%") => tl.fromTo(e, { scale: 1, transformOrigin: o }, { scale: to, duration: b - a, ease: "none", immediateRender: false }, a);
/** A camera shake that dies away. */
export const shake = (t, at, amp = 18, len = 0.5) => { const k = (t - at) / len; if (k < 0 || k > 1) return [0, 0]; const a = amp * (1 - k) ** 2; return [Math.sin(t * 91) * a, Math.cos(t * 77) * a]; };
