"use client";
import { useEffect, useRef } from "react";

// Three pointer behaviours that belong to the same hand.
//
//   1. Over a project card, the result that project measured rides along with
//      the cursor, so the number arrives before the click does.
//   2. Over a demo link, that project's cover lifts to the cursor.
//   3. Near a hero or contact button, the button leans towards the cursor.
//
// All three are off for touch and for reduced motion.
export default function Pointer({ projects }) {
  const peek = useRef(null);
  const tag = useRef(null);
  const frame = useRef(null);

  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || still.matches) return;

    const card = peek.current;
    const label = tag.current;
    const images = /** @type {HTMLElement[]} */ ([...card.children]);
    const rows = [...document.querySelectorAll(".story-demo")];
    const plates = [...document.querySelectorAll(".folio .project-window[data-slug]")];
    const magnets = /** @type {HTMLElement[]} */ ([
      ...document.querySelectorAll(".engineer .quick a, .engineer .quick button, .copy-contact"),
    ]);

    let target = { x: 0, y: 0 };
    let at = null;

    function follow() {
      const now = at || (at = { ...target });
      now.x += (target.x - now.x) * 0.17;
      now.y += (target.y - now.y) * 0.17;
      const position = `${now.x}px ${now.y}px`;
      card.style.translate = position;
      label.style.translate = position;
      frame.current = requestAnimationFrame(follow);
    }
    function move(event) {
      target = { x: event.clientX, y: event.clientY };
      if (!frame.current) frame.current = requestAnimationFrame(follow);
    }
    addEventListener("pointermove", move, { passive: true });

    // 1. Project cards carry their measured result.
    const plateOff = plates.map((plate) => {
      const slug = plate.getAttribute("data-slug");
      const project = projects.find((item) => item.slug === slug);
      const enter = () => {
        label.textContent = project ? project.result : "Open case study";
        label.dataset.shown = "true";
      };
      const leave = () => {
        label.dataset.shown = "false";
      };
      plate.addEventListener("pointerenter", enter);
      plate.addEventListener("pointerleave", leave);
      return () => {
        plate.removeEventListener("pointerenter", enter);
        plate.removeEventListener("pointerleave", leave);
      };
    });

    // 2. Demo links lift their cover.
    const rowOff = rows.map((row) => {
      const index = projects.findIndex(project => project.live === row.getAttribute("href"));
      const enter = () => {
        images.forEach((image, i) => {
          image.style.opacity = i === index ? "1" : "0";
        });
        card.dataset.shown = "true";
      };
      const leave = () => {
        card.dataset.shown = "false";
      };
      row.addEventListener("pointerenter", enter);
      row.addEventListener("pointerleave", leave);
      row.addEventListener("focus", leave);
      return () => {
        row.removeEventListener("pointerenter", enter);
        row.removeEventListener("pointerleave", leave);
        row.removeEventListener("focus", leave);
      };
    });

    // 3. Hero and contact buttons lean towards the cursor.
    const magnetOff = magnets.map((element) => {
      const lean = (event) => {
        const box = element.getBoundingClientRect();
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height / 2);
        const reach = Math.max(box.width, 120) * 1.5;
        const pull = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
        element.style.translate = `${dx * pull * 0.3}px ${dy * pull * 0.34}px`;
      };
      const release = () => {
        element.style.translate = "0px 0px";
      };
      element.style.transition = "translate .5s cubic-bezier(.22,.9,.24,1)";
      addEventListener("pointermove", lean, { passive: true });
      element.addEventListener("pointerleave", release);
      return () => {
        removeEventListener("pointermove", lean);
        element.removeEventListener("pointerleave", release);
        release();
      };
    });

    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(frame.current);
      frame.current = null;
      [...plateOff, ...rowOff, ...magnetOff].forEach((off) => off());
    };
  }, [projects]);

  return (
    <>
      <div className="peek" ref={peek} aria-hidden="true" data-shown="false">
        {projects.map((project) => (
          <img
            key={project.slug}
            src={`/art/${project.slug}.webp`}
            alt=""
            width="1200"
            height="800"
            loading="lazy"
          />
        ))}
      </div>
      <span className="cursor-tag" ref={tag} aria-hidden="true" data-shown="false" />
    </>
  );
}
