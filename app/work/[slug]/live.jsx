"use client";
import { useEffect } from "react";
import { demos } from "../../live/demos";

/** Starts the product inside the poster above it. */
export default function Live({ slug }) {
  useEffect(() => { const el = document.querySelector(`[data-live="${slug}"]`); Promise.resolve().then(() => demos[slug](el)).catch((e) => { console.error(e); el.textContent = "This one didn’t start. Open the project instead."; }); }, [slug]);
  return null;
}
