"use client";
import { useEffect, useRef, useState } from "react";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** A headline that arrives in its project's own way, once, when it's on screen. */
export function Say({ slug, children, delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    if (calm()) return; const el = ref.current; let gone = false;
    const eye = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; eye.disconnect(); Promise.all([import("../voices"), document.fonts.ready]).then(([{ speak }]) => { if (!gone) speak(slug, el, delay); }).catch(() => el.classList.add("said")); }, { threshold: 0.35 });
    eye.observe(el); return () => { gone = true; eye.disconnect(); el.hush?.(); };
  }, [slug, delay]);
  return <span className="say" ref={ref}>{children}</span>;
}
/** The project's one big number, made of its own material. */
export function Big({ slug, children }) {
  const text = useRef(null), art = useRef(null);
  useEffect(() => {
    if (calm()) return; let gone = false, off = () => {}; const el = text.current;
    const wake = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; wake.disconnect(); Promise.all([import("../numbers"), import("gsap")]).then(async ([{ default: number }, { gsap }]) => { const stop = await number({ strong: el, canvas: art.current, slug, gsap }); if (gone) stop(); else off = stop; }).catch(console.error); }, { rootMargin: "90% 0px" });
    wake.observe(el); return () => { gone = true; wake.disconnect(); off(); };
  }, [slug]);
  return <div className="st-big"><strong ref={text} style={/** @type {any} */ ({ "--ch": children.length })}>{children}</strong><canvas ref={art} aria-hidden="true" /></div>;
}
/** Copies the commands as one line, and says so. */
export function Copy({ text }) {
  const [said, say] = useState("Copy the command");
  return <button type="button" aria-live="polite" onClick={async () => { try { await navigator.clipboard.writeText(text); say("Copied"); } catch { say("Couldn’t copy"); } setTimeout(() => say("Copy the command"), 1800); }}>{said}</button>;
}
