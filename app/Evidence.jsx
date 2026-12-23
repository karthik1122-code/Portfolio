import { useEffect, useRef, useState } from "react";
import { onReducedMotion, prefersReducedMotion } from "./motion";
import { attacks, deliveries, questions, rounds } from "./evidence";

/**
 * One mark is one test. Marks above the line did what they had to; a mark
 * below the line failed. Nothing here is decoration: the arrays in evidence.js
 * decide how many marks there are and where each one goes.
 *
 * @typedef {{ kind: "solid" | "hollow" | "fail", note: string }} Mark
 */
const written = rounds.reduce((sum, n) => sum + n, 0);

export const sets = {
  documind: {
    figure: "30 of 35",
    caption: "questions found the right passage",
    label: "35 questions. For 30, the right passage was in the top three. Five missed.",
    /** @type {Mark[]} */
    marks: questions.map(([text, rank]) => rank > 0 && rank < 4
      ? { kind: "solid", note: `${text} Found at rank ${rank}.` }
      : { kind: "fail", note: `${text} ${rank ? `Rank ${rank}, too low.` : "Missed."}` }),
  },
  agentgate: {
    figure: "0 of 44",
    caption: "scripted attacks got through",
    label: "44 scripted attacks. 37 denied, seven held for a person, none ran.",
    marks: attacks.map(([text, outcome]) => ({
      kind: outcome === "hold" ? "hollow" : "solid",
      note: `${text[0].toUpperCase()}${text.slice(1)}. ${outcome === "hold" ? "Held for a person." : "Denied."}`,
    })),
  },
  recoverflow: {
    figure: "200 to 1",
    caption: "deliveries of one event, one record",
    label: "200 simultaneous deliveries of one event. One was recorded, 199 were recognised as repeats.",
    marks: Array.from({ length: deliveries }, (_, i) => i === 0
      ? { kind: "solid", note: "The first delivery to commit. Recorded." }
      : { kind: "hollow", note: "The same event again. Not recorded twice." }),
  },
  kvstore: {
    figure: written.toLocaleString("en-US"),
    caption: "writes survived a killed process",
    label: `20 rounds. In each one the process was killed at a different point. All ${written} acknowledged writes were read back.`,
    marks: [],
  },
};

const COLOURS = {
  ink: { solid: "#8e99ff", hollow: "#8e99ff", fail: "#fdfcf8", line: "rgba(253,252,248,.34)" },
  paper: { solid: "#2536f6", hollow: "#2536f6", fail: "#10100f", line: "rgba(16,16,15,.4)" },
};
const settle = k => 1 - (1 - k) ** 4;

/** Where every mark sits, in CSS pixels, for a box of this size. */
function plan(set, w, h, strip) {
  if (set === "kvstore") {
    // Each round is a column that stops at the write where the kill landed.
    const most = Math.max(...rounds), base = h - 1, col = w / rounds.length;
    let pitch = 8, across = 1;
    for (; pitch > 2; pitch -= 0.1) {
      across = Math.max(1, Math.floor((col - pitch) / pitch));
      if (Math.ceil(most / across) * pitch <= base - 2) break;
    }
    const at = [];
    rounds.forEach((n, r) => {
      for (let i = 0; i < n; i++) at.push({
        x: r * col + (i % across) * pitch, y: base - pitch * (1 + Math.floor(i / across)), i: r, kind: "solid", order: r / rounds.length * 0.5 + i / n * 0.5,
      });
    });
    return { at, pitch, base };
  }
  const { marks } = sets[set];
  const up = marks.filter(m => m.kind !== "fail").length, down = marks.length - up;
  const under = set === "documind" ? 1 : 0;
  let pitch = strip ? 18 : 30, rows = 1, cols = 1;
  for (; pitch > 4; pitch -= 0.5) {
    cols = Math.floor(w / pitch);
    rows = Math.ceil(up / cols);
    if (rows * pitch + under * (pitch + 8) <= h) break;
  }
  const base = strip ? rows * pitch + 1 : h - under * (pitch + 8) - 1;
  let a = 0, b = 0;
  const at = marks.map((m, i) => {
    if (m.kind === "fail") return { x: b++ * pitch, y: base + 8, i, kind: m.kind, order: 0.5 + b / down * 0.4 };
    const n = a++;
    return { x: (n % cols) * pitch, y: base - pitch * (1 + Math.floor(n / cols)), i, kind: m.kind, order: n / up * 0.75 };
  });
  return { at, pitch, base, height: strip ? base + under * (pitch + 8) + 2 : h };
}

export function Evidence({ set, ground = "ink", strip = false, children = undefined }) {
  const canvas = useRef(null);
  const [note, setNote] = useState("");
  useEffect(() => {
    /** @type {HTMLCanvasElement} */
    const el = canvas.current;
    const pen = el.getContext("2d");
    const tone = COLOURS[ground];
    let layout = plan(set, 1, 1, strip), over = -1, start = 0, frame = 0, seen = false, k = prefersReducedMotion() ? 1 : 0;
    const paint = () => {
      const scale = Math.min(2, devicePixelRatio || 1);
      pen.setTransform(scale, 0, 0, scale, 0, 0);
      pen.clearRect(0, 0, el.clientWidth, el.clientHeight);
      const size = layout.pitch * (set === "kvstore" ? 0.74 : 0.7);
      for (const kind of ["solid", "hollow", "fail"]) {
        pen.fillStyle = pen.strokeStyle = tone[kind];
        pen.lineWidth = Math.max(1, size * 0.1);
        for (const m of layout.at) {
          if (m.kind !== kind) continue;
          const q = Math.min(1, Math.max(0, (k - m.order * 0.7) / 0.3));
          if (!q) continue;
          const lift = kind === "fail" ? (1 - settle(q)) * -(m.y * 0.6) : (1 - settle(q)) * -10;
          pen.globalAlpha = Math.min(1, q * 3) * (over >= 0 && over !== m.i ? 0.32 : 1);
          if (kind === "hollow") {
            const d = pen.lineWidth / 2;
            pen.strokeRect(m.x + d, m.y + lift + d, size - pen.lineWidth, size - pen.lineWidth);
          } else pen.fillRect(m.x, m.y + lift, size, size);
        }
      }
      pen.globalAlpha = 1;
      pen.fillStyle = tone.line;
      pen.fillRect(0, layout.base, el.clientWidth, 1);
    };
    const tick = now => {
      start ||= now;
      k = Math.min(1, (now - start) / 1100);
      paint();
      frame = k < 1 ? requestAnimationFrame(tick) : 0;
    };
    const fit = () => {
      if (strip) el.style.height = `${plan(set, el.clientWidth, 260, true).height}px`;
      const w = el.clientWidth, h = el.clientHeight, scale = Math.min(2, devicePixelRatio || 1);
      if (!w || !h) return;
      el.width = w * scale;
      el.height = h * scale;
      layout = plan(set, w, strip ? 260 : h, strip);
      paint();
    };
    const size = new ResizeObserver(fit);
    size.observe(el.parentElement);
    fit();
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || seen) return;
      seen = true;
      if (k < 1) frame = requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    watch.observe(el);
    const events = new AbortController();
    const pick = event => {
      const box = el.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
      let near = -1, best = (layout.pitch * 1.2) ** 2;
      if (set === "kvstore") near = Math.min(rounds.length - 1, Math.max(0, Math.floor(x / box.width * rounds.length)));
      else for (const m of layout.at) {
        const d = (m.x + layout.pitch * 0.35 - x) ** 2 + (m.y + layout.pitch * 0.35 - y) ** 2;
        if (d < best) { best = d; near = m.i; }
      }
      if (near === over) return;
      over = near;
      setNote(near < 0 ? "" : set === "kvstore"
        ? `Round ${near + 1}. Killed after ${rounds[near]} ${rounds[near] === 1 ? "write" : "writes"}. All read back.`
        : sets[set].marks[near].note);
      if (k === 1) paint();
    };
    const leave = () => { over = -1; setNote(""); if (k === 1) paint(); };
    for (const type of ["pointermove", "pointerdown"]) el.addEventListener(type, pick, { signal: events.signal });
    el.addEventListener("pointerleave", leave, { signal: events.signal });
    const off = onReducedMotion(quiet => { if (quiet) { cancelAnimationFrame(frame); k = 1; paint(); } });
    return () => { cancelAnimationFrame(frame); size.disconnect(); watch.disconnect(); events.abort(); off(); };
  }, [set, ground, strip]);
  return (
    <figure className={strip ? "ev ev-strip" : "ev"} data-set={set}>
      <div className="ev-field"><canvas ref={canvas} role="img" aria-label={sets[set].label} /></div>
      <figcaption>
        <strong>{sets[set].figure}</strong>
        <span className="ev-note">
          {sets[set].caption}
          {note && <span className="ev-tip" aria-hidden="true">{note}</span>}
        </span>
        {children}
      </figcaption>
    </figure>
  );
}
