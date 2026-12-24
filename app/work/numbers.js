// The one number that sums a project up, built out of that project's own material: 4,000 or so small pieces that
// arrive as you scroll and react to the pointer. The text underneath is the real one; this only draws over it.
import { attacks } from "../evidence";

const TAU = Math.PI * 2, clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => 1 - (1 - x) ** 3;
const round = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };

/* Each material: cell size, the order pieces arrive in, and how one piece looks at v (0 away, 1 in place) and heat h (0 to 1, near the pointer).
   `all` also draws the pieces outside the number. `move` shifts a piece. Looks are drawn once to sprites, then stamped. */
const materials = {
  // keys on the gate's own board: a refused call's letters, pressed in
  signoff: (() => { const words = attacks.map((a) => a[0]).join("  ·  ").replace(/\s+/g, " "); return { size: [15, 21], order: (x) => x * 0.86, hot: 3, letters: words, look(c, w, h, v, heat, ink, paper, ch) { const solid = heat > 0.3 || v < 1; c.fillStyle = heat > 0.3 ? "#fff" : ink; c.globalAlpha = v; round(c, 0.75, 0.75, w - 1.5, h - 1.5, 3); c.globalAlpha = solid ? v : 1; c.fillStyle = heat > 0.3 ? "#5a34e6" : paper; c.font = `500 ${h * 0.66}px ui-monospace,SFMono-Regular,Menlo,monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ch, w / 2, h * 0.54); c.globalAlpha = 1; } }; })(),
  // blocks on a disk: kill some and they come back
  kvstore: { size: [13, 13], order: (x, y, s) => s * 0.7 + y * 0.2, hot: 5, slow: 0.965, look(c, w, h, v, heat, ink) { if (v < 0.34) return; const k = v < 0.67 ? 0.5 : 1 - Math.round(heat * 4) / 5.5; c.fillStyle = heat > 0.2 ? "#ff6b6b" : ink; const s = (w - 1.5) * k; c.fillRect((w - s) / 2, (h - s) / 2, s, s); } },
  // the film's glass balls, pushed aside by the pointer
  tinygpt: { size: [14, 14], order: (x, y) => Math.hypot(x - 0.2, y - 0.5) * 0.72, hot: 1, push: 34, look(c, w, h, v, heat, ink) { const r = (w / 2 - 0.4) * ease(v), g = c.createRadialGradient(w * 0.36, h * 0.3, 0, w / 2, h / 2, r + 0.1); g.addColorStop(0, "#8a6bff"); g.addColorStop(1, ink); c.fillStyle = g; c.beginPath(); c.arc(w / 2, h / 2, Math.max(0, r), 0, TAU); c.fill(); } },
  // a wall of switches: the ones inside the number are on
  nanoscope: { size: [27, 17], all: true, order: (x, y, s) => x * 0.5 + s * 0.34, hot: 8, slow: 0.95, look(c, w, h, v, heat, ink) { const on = clamp(v), W = w - 4, H = h - 4, r = H / 2; c.fillStyle = `rgb(255 244 248/${0.13 + on * 0.87})`; round(c, 2, 2, W, H, r); c.fillStyle = on > 0.5 ? "#e8336c" : "#ffb3cb"; c.beginPath(); c.arc(2 + r + on * (W - H), 2 + r, r - 2, 0, TAU); c.fill(); }, flip: true },
  // lines on a page, marked one after another
  footnote: { size: [5, 15], order: (x, y) => y * 0.62 + x * 0.24, hot: 1, look(c, w, h, v, heat, ink) { c.fillStyle = ink; c.fillRect(0, 1.1, w * v + 0.8, h - 2.2); }, page: true },
  // coins that turn over
  comeback: { size: [18, 18], order: (x, y) => (x + y) * 0.42, hot: 9, slow: 0.955, look(c, w, h, v, heat, ink, paper) { const a = v * Math.PI + heat * Math.PI, k = Math.abs(Math.cos(a)), back = Math.cos(a) > 0; if (v < 0.04) return; c.save(); c.translate(w / 2, h / 2); c.scale(Math.max(0.06, k), 1); c.fillStyle = back ? "#fff" : ink; c.beginPath(); c.arc(0, 0, w / 2 - 0.8, 0, TAU); c.fill(); c.fillStyle = back ? "#1a3ada" : paper; c.font = `600 ${h * 0.6}px Geist,sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("₹", 0, h * 0.04); c.restore(); } },
  // one dot per redraw, falling into place
  evalkit: { size: [11, 11], order: (x, y, s) => (1 - y) * 0.42 + s * 0.24, hot: 1, push: 26, fall: true, look(c, w, h, v, heat, ink) { c.globalAlpha = clamp(v * 5); c.fillStyle = ink; c.beginPath(); c.arc(w / 2, h / 2, w * 0.42, 0, TAU); c.fill(); c.globalAlpha = 1; } },
  // leaves with a corner turned down
  dogear: { size: [19, 19], order: (x, y) => (x * 0.7 + (1 - y) * 0.3) * 0.72, hot: 9, slow: 0.95, look(c, w, h, v, heat, ink) { const s = w - 2, f = s * (0.28 + 0.66 * Math.max(heat, 1 - v)); if (v < 0.04) return; c.translate(1, 1); c.fillStyle = ink; c.beginPath(); c.moveTo(0, 0); c.lineTo(s - f, 0); c.lineTo(s, f); c.lineTo(s, s); c.lineTo(0, s); c.fill(); c.fillStyle = "#fff8d6"; c.beginPath(); c.moveTo(s - f, 0); c.lineTo(s, f); c.lineTo(s - f, f); c.fill(); c.translate(-1, -1); } },
};
const STEPS = 12;

export default async function number({ strong, canvas, slug, gsap }) {
  const m = materials[slug], cx = canvas.getContext("2d"); let cells = [], sprites = null, vw = innerWidth, W = 0, H = 0, cw = 0, ch = 0, k = 1, near = false, dirty = true, warm = false, seen = -1, page = null; const at = { x: -1e4, y: -1e4, on: false };
  const prose = m.page ? await fetch("/engine/footnote/docs.json").then((r) => r.json()).then((d) => (Array.isArray(d) ? d : Object.values(d)).map((x) => x.text ?? x).join(" ").replace(/```[\s\S]*?```/g, " ").replace(/[#>*`_[\]()|]/g, " ").replace(/\s+/g, " ").slice(4000, 16000)).catch(() => "") : "";
  // as wide as the window, or as tall as it can be
  const fit = () => { strong.style.fontSize = ""; const r = document.createRange(); r.selectNodeContents(strong); const room = strong.clientWidth, was = parseFloat(getComputedStyle(strong).fontSize), tall = innerHeight * (slug === "footnote" ? 0.6 : 0.62); strong.style.fontSize = Math.min(tall, was * (room / r.getBoundingClientRect().width) * 1.004) + "px"; };
  const build = () => {
    if (innerWidth > 760) fit(); else strong.style.fontSize = "";
    const look = getComputedStyle(strong), ink = look.getPropertyValue("--i2").trim(), paper = look.getPropertyValue("--b2").trim(), box = canvas.getBoundingClientRect(); W = box.width; H = box.height; if (!W || !H) return; k = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    const grow = Math.max(0.46, Math.min(1.6, W < 760 ? 0.46 : W / 1700)); cw = m.size[0] * grow; ch = m.size[1] * grow;
    // where the letters are: draw the same text, letter by letter, at a few samples per piece
    const probe = document.createElement("i"); probe.style.cssText = "display:inline-block;width:0;height:0"; strong.append(probe); const base = probe.getBoundingClientRect().bottom - box.top; probe.remove();
    const S = 3, cols = Math.ceil(W / cw), rows = Math.ceil(H / ch), o = document.createElement("canvas"); o.width = cols * S; o.height = rows * S; const oc = o.getContext("2d", { willReadFrequently: true }); oc.scale(S / cw, S / ch); oc.font = `${look.fontWeight} ${look.fontSize} ${look.fontFamily}`;
    const node = [...strong.childNodes].find((n) => n.nodeType === 3), range = document.createRange(); [...node.data].forEach((c, i) => { range.setStart(node, i); range.setEnd(node, i + 1); oc.fillText(c, range.getBoundingClientRect().left - box.left, base); });
    const px = oc.getImageData(0, 0, o.width, o.height).data; cells = []; let seed = 7, n = 0; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { let a = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) a += px[((r * S + j) * o.width + q * S + i) * 4 + 3]; const inside = a / (S * S * 255) > 0.46; const s = rnd(); if (inside || m.all) cells.push({ x: q * cw, y: r * ch, inside, t: Math.min(0.72, Math.max(0, m.order(q / cols, r / rows, s))), s, h: 0, g: m.letters ? m.letters[n++ % m.letters.length] : "" }); }
    // every look, once
    const glyphs = m.letters ? [...new Set(m.letters)] : [""], heats = m.hot + 1, sw = Math.ceil(cw * k) + 2, sh = Math.ceil(ch * k) + 2, sheet = document.createElement("canvas"); sheet.width = sw * (STEPS + 1) * heats; sheet.height = sh * glyphs.length; const sc = sheet.getContext("2d");
    glyphs.forEach((g, y) => { for (let h = 0; h < heats; h++) for (let v = 0; v <= STEPS; v++) { sc.save(); sc.translate((h * (STEPS + 1) + v) * sw, y * sh); sc.scale(k, k); m.look(sc, cw, ch, v / STEPS, m.hot > 1 ? h / m.hot : 0, ink, paper, g); sc.restore(); } });
    sprites = { sheet, sw, sh, row: new Map(glyphs.map((g, i) => [g, i])) };
    if (m.page) { page = document.createElement("canvas"); page.width = canvas.width; page.height = canvas.height; const pc = page.getContext("2d"); pc.scale(k, k); pc.fillStyle = "#ffd94a"; pc.font = `500 ${ch * 0.6}px "Instrument Sans",sans-serif`; pc.textBaseline = "middle"; let from = 0; for (let r = 0; r < rows; r++) { let len = Math.ceil(W / (ch * 0.27)); const line = prose.slice(from, from + len); pc.fillText(line, 0, r * ch + ch * 0.53); from += len; } }
    dirty = true;
  };
  const paint = (p) => {
    const { sheet, sw, sh, row } = sprites, reach = Math.min(W * 0.085, 150), slow = m.slow ?? 0.93; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, canvas.width, canvas.height); warm = false;
    for (const c of cells) {
      const dx = c.x + cw / 2 - at.x, dy = c.y + ch / 2 - at.y, d = at.on ? Math.hypot(dx, dy) : 1e9, want = d < reach ? 1 - (d / reach) ** 2 : 0; c.h = want > c.h ? c.h + (want - c.h) * 0.3 : Math.max(want, c.h * slow); if (c.h < 0.02) c.h = 0; else warm = true;
      const v = clamp((p - c.t) / 0.28), here = c.inside ? v : 0; if (!m.all && v <= 0) continue; const heat = Math.round(c.h * m.hot), val = m.flip ? Math.abs(here - Math.min(1, c.h * 1.5)) : here; let x = c.x, y = c.y;
      if (m.push && c.h) { const f = (c.h * m.push) / (d < 1e8 ? Math.max(8, d) : 40); x += dx * f; y += dy * f; } if (m.fall) y -= (1 - v) ** 2 * (H * 0.9 + c.s * 120);
      cx.drawImage(sheet, ((m.hot > 1 ? heat : 0) * (STEPS + 1) + Math.round(val * STEPS)) * sw, (row.get(c.g) ?? 0) * sh, sw, sh, Math.round(x * k), Math.round(y * k), sw, sh);
    }
    if (page) { cx.globalCompositeOperation = "source-atop"; cx.globalAlpha = 0.55; cx.drawImage(page, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; }
  };
  await document.fonts.ready; build(); strong.classList.add("drawn");
  const tick = () => { if (!near || !sprites) return; const r = canvas.getBoundingClientRect(), p = clamp((innerHeight * 0.98 - r.top) / (r.height * 0.55 + innerHeight * 0.36)); if (!dirty && !warm && !at.on && Math.abs(p - seen) < 0.0004) return; seen = p; dirty = false; paint(p); };
  const move = (e) => { const r = canvas.getBoundingClientRect(); at.x = e.clientX - r.left; at.y = e.clientY - r.top; at.on = true; }, out = () => { at.on = false; warm = true; };
  const host = canvas.closest("section"), eye = new IntersectionObserver(([e]) => { near = e.isIntersecting; dirty = true; }, { rootMargin: "10% 0px" }), size = new ResizeObserver(() => { const r = canvas.getBoundingClientRect(); if (Math.abs(r.width - W) > 1 || (innerWidth !== vw && Math.abs(r.height - H) > 1)) { vw = innerWidth; build(); } });
  eye.observe(canvas); size.observe(canvas); host.addEventListener("pointermove", move, { passive: true }); host.addEventListener("pointerleave", out); gsap.ticker.add(tick);
  return () => { gsap.ticker.remove(tick); eye.disconnect(); size.disconnect(); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", out); };
}
