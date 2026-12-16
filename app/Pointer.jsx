"use client";
import { useEffect, useRef } from "react";

// Two pointer behaviours that belong to the same hand:
// a cover that follows the cursor across the demo list, and buttons
// that lean a little towards the cursor before you reach them.
export default function Pointer({ slugs }) {
  const peek = useRef(null);
  const frame = useRef(null);

  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || still.matches) return;

    const card = peek.current;
    const images = /** @type {HTMLElement[]} */ ([...card.children]);
    const rows = [...document.querySelectorAll(".demo-links a")];
    const magnets = /** @type {HTMLElement[]} */ ([
      ...document.querySelectorAll(".engineer .quick a, .engineer .quick button"),
    ]);
    let target = { x: 0, y: 0 };
    let at = null;

    function follow() {
      const now = at || (at = { ...target });
      now.x += (target.x - now.x) * 0.16;
      now.y += (target.y - now.y) * 0.16;
      card.style.translate = `${now.x}px ${now.y}px`;
      frame.current = requestAnimationFrame(follow);
    }
    function move(event) {
      target = { x: event.clientX, y: event.clientY };
      if (!frame.current) frame.current = requestAnimationFrame(follow);
    }
    function show(index) {
      images.forEach((img, i) => {
        img.style.opacity = i === index ? "1" : "0";
      });
      card.dataset.shown = "true";
    }
    function hide() {
      card.dataset.shown = "false";
    }

    rows.forEach((row, i) => {
      row.addEventListener("pointerenter", () => show(i));
      row.addEventListener("pointerleave", hide);
      row.addEventListener("focus", hide);
    });
    addEventListener("pointermove", move, { passive: true });

    const pulls = magnets.map((el) => {
      function lean(event) {
        const box = el.getBoundingClientRect();
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height / 2);
        const reach = Math.max(box.width, 120);
        const strength = Math.max(0, 1 - Math.hypot(dx, dy) / (reach * 1.5));
        el.style.translate = `${dx * strength * 0.3}px ${dy * strength * 0.34}px`;
      }
      function release() {
        el.style.translate = "0px 0px";
      }
      el.style.transition = "translate .5s cubic-bezier(.22,.9,.24,1)";
      addEventListener("pointermove", lean, { passive: true });
      el.addEventListener("pointerleave", release);
      return () => {
        removeEventListener("pointermove", lean);
        el.removeEventListener("pointerleave", release);
        release();
      };
    });

    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(frame.current);
      frame.current = null;
      pulls.forEach((off) => off());
    };
  }, []);

  return (
    <div className="peek" ref={peek} aria-hidden="true" data-shown="false">
      {slugs.map((slug) => (
        <img
          key={slug}
          src={`/art/${slug}.webp`}
          alt=""
          width="1200"
          height="800"
          loading="lazy"
          style={{ position: "absolute", inset: 0, opacity: 0, transition: "opacity .3s ease" }}
        />
      ))}
    </div>
  );
}
