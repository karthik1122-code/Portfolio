"use client";
import { useEffect, useRef } from "react";

const figures = { signoff: () => import("../figures/signoff"), kvstore: () => import("../figures/kvstore"), tinygpt: () => import("../figures/tinygpt"), nanoscope: () => import("../figures/nanoscope"), footnote: () => import("../figures/footnote"), comeback: () => import("../figures/comeback"), evalkit: () => import("../figures/evalkit"), dogear: () => import("../figures/dogear") };

/** How the project works, in three steps, beside a figure that acts each one out as you scroll. With motion off, every step stands on its own with its finished figure. */
export default function Build({ slug, steps }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current, box = el.querySelector(".b-fig"), caps = [...el.querySelectorAll(".b-caps > li")], still = matchMedia("(prefers-reduced-motion: reduce)").matches; let off = () => {}, gone = false;
    const start = async () => {
      const [{ gsap }, { default: figure }, { speak }] = await Promise.all([import("gsap"), figures[slug](), import("../voices")]); if (gone) return; const tl = gsap.timeline({ paused: true }); figure({ box, gsap, tl, still }); tl.set({}, {}, 3);
      if (still) { el.classList.add("still"); [...box.children].forEach((s, i) => { const f = document.createElement("div"); f.className = "b-fig"; f.setAttribute("aria-hidden", "true"); f.append(s); caps[i].append(f); }); box.remove(); tl.time(3); return; }
      let now = -1, step = -1, top = 0, run = 1; const size = () => { const r = el.getBoundingClientRect(); top = r.top + scrollY; run = r.height - innerHeight; }; size();
      const seen = new ResizeObserver(size); seen.observe(document.body); let near = true; const eye = new IntersectionObserver(([e]) => { near = e.isIntersecting; }); eye.observe(el);
      const tick = (_, dt) => { if (!near) return; const want = Math.max(0, Math.min(1, (scrollY - top + innerHeight * 0.35) / (run + innerHeight * 0.35))) * 2.99; now = now < 0 ? want : Math.abs(want - now) < 0.0005 ? want : want + (now - want) * Math.exp(-dt * 0.011); if (Math.abs(tl.time() - now) > 0.0002) tl.time(now); const s = Math.min(2, Math.floor(now + 0.06)); if (s !== step) { const first = step < 0; step = s; if (!first || now < 0.5) speak(slug, caps[s].querySelector("h3"), 0.06); caps.forEach((c, i) => { c.classList.toggle("on", i === s); c.classList.toggle("past", i < s); }); } };
      gsap.ticker.add(tick); off = () => { gsap.ticker.remove(tick); seen.disconnect(); eye.disconnect(); tl.kill(); };
    };
    const wake = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; wake.disconnect(); start().catch(console.error); }, { rootMargin: "120% 0px" }); wake.observe(el);
    return () => { gone = true; wake.disconnect(); off(); box.replaceChildren(); };
  }, [slug]);
  return <section className="build" id="how" ref={ref} aria-labelledby="how-t"><div className="b-pin"><div className="b-text"><h2 id="how-t">How it’s built</h2><ol className="b-caps">{steps.map(([h, t], i) => <li key={h} className={i ? "" : "on"}><h3>{h}</h3><p>{t}</p></li>)}</ol></div><div className="b-fig" aria-hidden="true" /></div></section>;
}
