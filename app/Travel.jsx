import gsap from "gsap";
import { useEffect, useRef } from "react";
import { travels } from "./motion";
import { COLOURS, plan, settle } from "./Evidence";

/**
 * The tests on the first screen are the evidence for the projects below it, so
 * they go there. As the reader scrolls, each set leaves its place, waits as a
 * small stack in the lower left corner, and settles into its own project.
 * Everything is worked out from the scroll position alone, so scrolling back,
 * jumping by the header and reloading halfway all land in the right state.
 */
const SETS = ["documind", "agentgate", "recoverflow"];
const DOCK = { pitch: 5, rows: 5, left: 28, bottom: 26, gap: 14 };
const between = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const mix = (a, b, t) => a + (b - a) * t;

export function Travel() {
  const canvas = useRef(null);
  useEffect(() => {
    /** @type {HTMLCanvasElement} */
    const el = canvas.current;
    const pen = el.getContext("2d");
    const sets = SETS.map(set => ({
      set,
      from: /** @type {HTMLCanvasElement} */ (document.querySelector(`.hz .ev[data-set="${set}"] canvas`)),
      to: /** @type {HTMLCanvasElement} */ (document.querySelector(`[data-entry="${set}"] .ev canvas`)),
      a: null, b: null, wide: 0, high: 0, end: 0, dock: 0,
    })).filter(s => s.from && s.to);
    if (!sets.length) return;
    let w = 0, h = 0, busy = false, last = "";
    const show = (s, hero, strip) => { s.from.style.opacity = hero ? "" : "0"; s.to.style.opacity = strip ? "" : "0"; };
    const reset = () => sets.forEach(s => show(s, true, true));

    // Layouts only change with the size of the boxes, not with scrolling.
    const measure = () => {
      if (innerWidth !== w || innerHeight !== h) {
        w = innerWidth; h = innerHeight;
        const scale = Math.min(2, devicePixelRatio || 1);
        el.width = w * scale; el.height = h * scale;
        pen.setTransform(scale, 0, 0, scale, 0, 0);
        last = "";
      }
      let x = DOCK.left;
      for (const s of sets) {
        if (s.wide !== s.from.clientWidth || s.high !== s.from.clientHeight || s.end !== s.to.clientWidth) {
          s.wide = s.from.clientWidth; s.high = s.from.clientHeight; s.end = s.to.clientWidth;
          s.a = plan(s.set, s.wide, s.high, false); s.b = plan(s.set, s.end, 260, true);
        }
        s.dock = x;
        x += Math.ceil(s.a.at.length / DOCK.rows) * DOCK.pitch + DOCK.gap;
      }
    };

    const frame = () => {
      if (!travels()) { if (busy) { busy = false; reset(); pen.clearRect(0, 0, w, h); } return; }
      // Rows ease into place after the scroll has stopped, so watch where the
      // boxes are and not only the scroll position.
      measure();
      const boxes = sets.map(s => [s.from.getBoundingClientRect(), s.to.getBoundingClientRect()]);
      const key = boxes.map(([a, b]) => `${a.top},${b.top}`).join();
      if (key === last) return;
      last = key;
      pen.clearRect(0, 0, w, h);
      busy = true;
      const step = sets.map((s, k) => ({
        s, box: boxes[k][0], goal: boxes[k][1],
        leave: between(scrollY, h * 0.06, h * 0.72), arrive: between(-boxes[k][1].top, -h * 0.98, -h * 0.6),
      }));
      // Stacks that are waiting get a paper backing, so they never sit on text.
      const waiting = step.filter(x => x.leave > 0.7 && x.arrive < 0.35);
      if (waiting.length) {
        const first = waiting[0].s, end = waiting[waiting.length - 1].s;
        const x = first.dock - 10, wide = end.dock + Math.ceil(end.a.at.length / DOCK.rows) * DOCK.pitch - x + 8;
        const y = h - DOCK.bottom - (DOCK.rows - 1) * DOCK.pitch - 10, tall = DOCK.rows * DOCK.pitch + 18;
        pen.globalAlpha = Math.min(1, (waiting[0].leave - 0.7) / 0.3);
        pen.fillStyle = "#fdfcf8";
        pen.fillRect(x, y, wide, tall);
        pen.strokeStyle = COLOURS.paper.line;
        pen.lineWidth = 1;
        pen.strokeRect(x + 0.5, y + 0.5, wide, tall);
        pen.globalAlpha = 1;
      }
      for (const { s, box, goal, leave, arrive } of step) {
        // Leave as the first screen scrolls off; settle while the strip rises
        // through the lower half of the window.
        show(s, leave === 0, arrive === 1);
        if (leave === 0 || arrive === 1) continue;
        const ink = COLOURS.ink, paper = COLOURS.paper, n = s.a.at.length;
        // Over the ink chapter marks stay light; past its edge they turn cobalt.
        const edge = s.from.closest(".chapter").getBoundingClientRect().bottom;
        for (let i = 0; i < n; i++) {
          const m = s.a.at[i], z = s.b.at[i];
          const out = settle(between(leave, (i * 7 % n) / n * 0.45, (i * 7 % n) / n * 0.45 + 0.55));
          const come = settle(between(arrive, z.order * 0.5, z.order * 0.5 + 0.5));
          const px = s.dock + Math.floor(i / DOCK.rows) * DOCK.pitch, py = h - DOCK.bottom - (i % DOCK.rows) * DOCK.pitch;
          // A shallow arc, so a crowd of marks reads as a stream and not a slide.
          const swing = Math.sin(out * Math.PI) * 46 * ((i % 5) - 2) / 2;
          const x = mix(mix(box.left + m.x, px, out) + swing, goal.left + z.x, come);
          const y = mix(mix(box.top + m.y, py, out), goal.top + z.y, come) - Math.sin(come * Math.PI) * 40;
          const pitch = mix(mix(s.a.pitch, DOCK.pitch, out), s.b.pitch, come), size = pitch * 0.7;
          const c = m.kind, light = y < edge, tone = light ? ink[c] : paper[c];
          const line = Math.max(1, size * 0.1);
          pen.fillStyle = pen.strokeStyle = tone;
          pen.lineWidth = line;
          if (c === "hollow") pen.strokeRect(x + line / 2, y + line / 2, size - line, size - line);
          else pen.fillRect(x, y, size, size);
        }
      }
    };
    gsap.ticker.add(frame);
    return () => { gsap.ticker.remove(frame); reset(); };
  }, []);
  return <canvas ref={canvas} className="travel" aria-hidden="true" />;
}
