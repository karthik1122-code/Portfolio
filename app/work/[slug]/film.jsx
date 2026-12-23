"use client";
import { useEffect, useRef, useState } from "react";

/** The launch film. It carries on from where the home page left it, plays on its own while it's on screen, and stays silent until asked. */
export default function Film({ slug, name }) {
  const ref = useRef(null), [loud, setLoud] = useState(false);
  useEffect(() => {
    const v = ref.current; try { const [s, t] = (sessionStorage.getItem("film") ?? "").split(" "); sessionStorage.removeItem("film"); if (s === slug && +t > 0) v.currentTime = +t; } catch { /* storage blocked */ }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; const w = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.3 }); w.observe(v); return () => w.disconnect();
  }, [slug]);
  const sound = () => { const v = ref.current, on = v.muted; v.muted = !on; if (on) { v.currentTime = 0; v.volume = 0.8; v.play().catch(() => {}); } setLoud(on); };
  return <section className="film" aria-label={name + " film"}><video ref={ref} src={`/films/${slug}.mp4`} poster={`/films/${slug}.webp`} width="1920" height="1080" muted loop playsInline controls preload="metadata" onVolumeChange={(e) => setLoud(!e.currentTarget.muted)} /><button type="button" onClick={sound} aria-pressed={loud}><i className={loud ? "on" : ""} aria-hidden="true"><b /><b /><b /></i>{loud ? "Sound off" : "Watch with sound"}</button></section>;
}
