import { useEffect, useRef, useState } from "react";
import { T, travels, onReducedMotion, prefersReducedMotion } from "./motion";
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

export const COLOURS = {
  ink: { solid: "#8e99ff", hollow: "#8e99ff", fail: "#fdfcf8", line: "rgba(253,252,248,.34)" },
  paper: { solid: "#2536f6", hollow: "#2536f6", fail: "#10100f", line: "rgba(16,16,15,.4)" },
};
export const settle = k => 1 - (1 - k) ** 4;

const span = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const order = ["documind", "agentgate", "recoverflow", "kvstore"];

/**
 * How each set acts out its own test while t runs from 0 to 1. Every scene
 * ends on the resting layout, so t = 1 is the picture reduced motion shows.
 * One object is reused: kvstore poses 3,530 marks a frame.
 */
const at = { x: 0, y: 0, alpha: 1, kind: "solid", grow: 1 };
const scenes = {
  // Every question starts unanswered in one grid. The search checks them in
  // turn, then the misses fall through the line and the rest close up.
  documind(m, t, { pitch, base, cols }) {
    const x = (m.i % cols) * pitch, y = base - pitch * (1 + Math.floor(m.i / cols));
    const check = 0.1 + (m.i / questions.length) * 0.44, seen = span(t, check, check + 0.08);
    const miss = m.kind === "fail", go = miss ? span(t, 0.62, 0.84) : settle(span(t, 0.76, 1));
    at.kind = seen ? m.kind : "hollow";
    at.alpha = span(t, 0, 0.08) * (seen ? 1 : 0.55);
    at.grow = seen ? 1 + 0.3 * (1 - seen) : 1;
    at.x = x + (m.x - x) * (miss ? settle(go) : go);
    at.y = y + (m.y - y) * (miss ? go * go : go);
  },
  // Every attack falls toward the line and stops on it. Seven then turn
  // hollow: held for a person instead of denied.
  agentgate(m, t, { pitch, base }) {
    const from = m.order * 0.72 + (m.i * 7 % 11) / 11 * 0.08, fall = span(t, from, from + 0.2);
    const top = Math.min(-pitch, base - pitch * 10), land = span(t, from + 0.2, from + 0.27);
    at.kind = m.kind === "hollow" && t > 0.84 + m.order * 0.12 ? "hollow" : "solid";
    at.alpha = fall ? 1 : 0;
    at.grow = 1;
    at.x = m.x;
    at.y = m.y + (top - m.y) * (1 - fall * fall) - Math.sin(land * Math.PI) * pitch * 0.16;
  },
  // 200 deliveries land together. One commits, and word of it spreads from
  // that mark: each of the others is recognised as a repeat.
  recoverflow(m, t, { pitch, base, cols }) {
    const land = settle(span(t, (m.i * 13 % 17) / 17 * 0.08, 0.3));
    const far = Math.hypot(m.x, base - pitch - m.y) / Math.hypot(cols * pitch, base);
    const told = span(t, 0.42 + far * 0.48, 0.5 + far * 0.48);
    at.kind = m.i && told ? "hollow" : "solid";
    at.alpha = land * (m.i && told ? 0.4 + told * 0.6 : 1);
    at.grow = m.i ? 1 - Math.sin(told * Math.PI) * 0.35 : 1 + Math.sin(span(t, 0.3, 0.52) * Math.PI) * 1.1;
    at.x = m.x;
    at.y = m.y - (1 - land) * base * 0.4;
  },
  // Each round writes, is killed, and is read back from the first write up.
  kvstore(m, t) {
    const from = m.i / rounds.length * 0.6, wrote = span(t, from + m.part * 0.13, from + m.part * 0.13 + 0.02);
    const dead = t > from + 0.16, read = span(t, from + 0.23 + m.part * 0.14, from + 0.26 + m.part * 0.14);
    at.kind = "solid";
    at.alpha = dead ? 0.2 + read * 0.8 : wrote;
    at.grow = 1;
    at.x = m.x;
    at.y = m.y;
  },
};

/** Where every mark sits, in CSS pixels, for a box of this size. */
export function plan(set, w, h, strip) {
  if (set === "kvstore") {
    // Each round is a column that stops at the write where the kill landed.
    const most = Math.max(...rounds), base = h - 1, col = w / rounds.length;
    let pitch = 8, across = 1;
    for (; pitch > 2; pitch -= 0.1) {
      across = Math.max(1, Math.floor((col - pitch) / pitch));
      if (Math.ceil(most / across) * pitch <= base - 2) break;
    }
    const placed = [];
    rounds.forEach((n, r) => {
      for (let i = 0; i < n; i++) placed.push({
        x: r * col + (i % across) * pitch, y: base - pitch * (1 + Math.floor(i / across)), i: r, kind: "solid", part: i / n, order: 0,
      });
    });
    return { at: placed, pitch, base, cols: rounds.length };
  }
  const { marks } = sets[set];
  const up = marks.filter(m => m.kind !== "fail").length, down = marks.length - up;
  const under = set === "documind" ? 1 : 0;
  let pitch = strip ? 18 : 30, rows = 1, cols = 1;
  for (; pitch > 4; pitch -= 0.5) {
    cols = Math.floor(w / pitch);
    // The opening grid holds the misses too, so it needs their row.
    rows = Math.ceil((strip ? up : marks.length) / cols);
    if (rows * pitch + under * (pitch + 8) <= h) break;
  }
  const base = strip ? rows * pitch + 1 : h - under * (pitch + 8) - 1;
  let b = 0;
  // A mark keeps its opening place. Only those past the end of the resting
  // grid move, into the gaps the misses leave.
  const gaps = marks.flatMap((m, i) => m.kind === "fail" && i < up ? [i] : []);
  const slot = marks.map((m, i) => m.kind === "fail" ? -1 : i < up ? i : gaps.shift());
  const placed = marks.map((m, i) => {
    if (m.kind === "fail") return { x: b++ * pitch, y: base + 8, i, kind: m.kind, order: 0.5 + b / down * 0.4 };
    const n = slot[i];
    return { x: (n % cols) * pitch, y: base - pitch * (1 + Math.floor(n / cols)), i, kind: m.kind, order: n / up * 0.75 };
  });
  return { at: placed, pitch, base, cols, height: strip ? base + under * (pitch + 8) + 2 : h };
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
      const rest = k === 1, act = scenes[set], thin = Math.max(1, size * 0.1);
      pen.lineWidth = thin;
      let kind = "";
      for (const m of layout.at) {
        if (rest) { at.x = m.x; at.y = m.y; at.kind = m.kind; at.alpha = 1; at.grow = 1; }
        else act(m, k, layout);
        if (at.alpha <= 0) continue;
        if (at.kind !== kind) { kind = at.kind; pen.fillStyle = pen.strokeStyle = tone[kind]; }
        pen.globalAlpha = at.alpha * (over >= 0 && over !== m.i ? 0.32 : 1);
        const wide = size * at.grow, off = (size - wide) / 2;
        if (kind === "hollow") pen.strokeRect(at.x + off + thin / 2, at.y + off + thin / 2, wide - thin, wide - thin);
        else pen.fillRect(at.x + off, at.y + off, wide, wide);
      }
      pen.globalAlpha = 1;
      pen.fillStyle = tone.line;
      pen.fillRect(0, layout.base, el.clientWidth, 1);
    };
    const tick = now => {
      // The hero plays its four scenes one after another, overlapping.
      start ||= now + (strip ? 0 : order.indexOf(set) * T.state * 1000);
      k = Math.min(1, Math.max(0, now - start) / (T.scene * 1000));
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
    // Marks that travel here from the first screen have already acted.
    if (strip && el.closest("[data-arrives]") && travels()) { seen = true; k = 1; paint(); }
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || seen) return;
      seen = true;
      if (k < 1) frame = requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    watch.observe(el);
    const events = new AbortController();
    const again = () => {
      if (prefersReducedMotion()) return;
      cancelAnimationFrame(frame);
      seen = true;
      start = k = 0;
      paint();
      frame = requestAnimationFrame(tick);
    };
    if (!strip) document.addEventListener("ku:run", again, { signal: events.signal });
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
