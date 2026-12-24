/** @typedef {{ box: HTMLElement, gsap: any, tl: any, still: boolean }} Stage A figure draws into `box` and puts its movement on `tl`. Step n runs from n to n + 1. */

/** Makes an element. `h("p.big", { title: "x" }, "text", child)` */
export function h(what, ...rest) {
  const [tag, ...cls] = what.split("."), el = document.createElement(tag || "div"); if (cls.length) el.className = cls.join(" ");
  if (rest[0] && Object.getPrototypeOf(rest[0]) === Object.prototype) for (const [k, v] of Object.entries(rest.shift())) k.startsWith("--") ? el.style.setProperty(k, v) : el.setAttribute(k, v);
  el.append(...rest.flat().filter((x) => x != null).map((x) => (typeof x === "number" ? String(x) : x))); return el;
}
/** One scene for each step. They share the space and take turns, except when motion is off: then each stands under its own step. */
export function scenes({ box, tl, still }, ...list) {
  list.forEach((s, i) => { s.classList.add("scene"); box.append(s); if (still) return; if (i) tl.fromTo(s, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, ease: "none" }, i - 0.02); if (i < list.length - 1) tl.to(s, { autoAlpha: 0, duration: 0.09, ease: "none" }, i + 0.9); });
  return list;
}
/** A canvas that redraws whenever the timeline moves a number. `paint(cx, w, h, t)` gets t from 0 to 1. */
export function drawn(tl, at, length, paint) {
  const c = document.createElement("canvas"), cx = /** @type {CanvasRenderingContext2D} */ (c.getContext("2d")), s = { t: 0 }; let w = 0, ht = 0;
  const draw = () => { if (w) paint(cx, w, ht, s.t); };
  new ResizeObserver(() => { w = c.clientWidth; ht = c.clientHeight; if (!w) return; const k = Math.min(2, devicePixelRatio || 1); c.width = w * k; c.height = ht * k; cx.setTransform(k, 0, 0, k, 0, 0); draw(); }).observe(c);
  tl.to(s, { t: 1, duration: length, ease: "none", onUpdate: draw }, at); return c;
}
/** A steady random source, so a figure looks the same every time. */
export const dice = (seed) => () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };
export const clamp = (x) => Math.max(0, Math.min(1, x)), soft = (t) => t * t * (3 - 2 * t);
