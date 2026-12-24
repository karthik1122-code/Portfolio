"use client";
import { useEffect } from "react";
import { demos } from "../../live/demos";
import { shell } from "../../live/views";
import { products } from "../../products";

/** Starts the product inside the box above it, as it comes into view, so its first move is seen. */
export default function Live({ slug }) {
  useEffect(() => {
    const el = document.querySelector(`[data-live="${slug}"]`), eye = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; eye.disconnect(); Promise.resolve().then(async () => { const peek = await demos[slug](el); shell(slug, el.parentElement, el.firstElementChild, peek, products.find((p) => p.slug === slug)); }).catch((err) => { console.error(err); el.textContent = "This one didn’t start. Open the project instead."; }); }, { rootMargin: "0px 0px -22% 0px" });
    eye.observe(el); return () => eye.disconnect();
  }, [slug]);
  return null;
}
