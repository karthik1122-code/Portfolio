"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Registered here rather than relying on motion.js: this component has to work
// on any route, and registerPlugin is idempotent.
gsap.registerPlugin(ScrollTrigger);

/**
 * Publishes document scroll progress as --progress on :root, 0 to 1.
 *
 * Native scrolling is untouched: this reads the position the browser already
 * scrolled to and writes one custom property, so any element can respond by
 * reading a variable rather than adding a listener of its own. There is no
 * smooth-scroll wrapper and no hijack, per .claude/motion-reference.md.
 *
 * It rides ScrollTrigger, which already runs on scroll, rather than adding a
 * per-frame callback that would do work while the page is still.
 *
 * Mount once, near the root. Renders nothing.
 */
export function ScrollProgress() {
  useGSAP(() => {
    const root = document.documentElement;
    const write = (value) =>
      root.style.setProperty("--progress", String(Math.round(value * 1e4) / 1e4));

    // Anchored to the document element, top-top to bottom-bottom. A numeric
    // start with no trigger is not valid config and throws during hydration.
    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => write(self.progress),
      onRefresh: (self) => write(self.progress),
    });

    return () => {
      trigger.kill();
      root.style.removeProperty("--progress");
    };
  }, []);

  return null;
}
