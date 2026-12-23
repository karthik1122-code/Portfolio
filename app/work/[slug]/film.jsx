"use client";
import { useEffect, useRef } from "react";

/** The explainer. Plays silently when it is on screen, unless the visitor asks for less motion. */
export default function Film({ slug, name }) {
  const ref = useRef(null);
  useEffect(() => { const v = ref.current; if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; const w = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.35 }); w.observe(v); return () => w.disconnect(); }, []);
  return <section className="film" aria-label={name + " film"}><video ref={ref} src={`/films/${slug}.mp4`} poster={`/films/${slug}.webp`} width="1920" height="1080" muted loop playsInline controls preload="metadata" /></section>;
}
