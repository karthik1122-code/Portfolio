"use client";
import { useEffect, useRef } from "react";
import { CONDITIONS, media, prefersReducedMotion } from "./motion";
import gsap from "gsap";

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

  useEffect(() => {
    if (!media(CONDITIONS.fine) || prefersReducedMotion()) return;

    const card = peek.current;
    const label = tag.current;
    const images = /** @type {HTMLElement[]} */ ([...card.children]);
    const rows = [...document.querySelectorAll(".story-demo")];
    const plates = [...document.querySelectorAll(".folio .project-window[data-slug]")];
    const magnets = /** @type {HTMLElement[]} */ ([
      // .engineer .quick went with the hero rewrite, so the magnet had no
      // targets at all and the third behaviour above silently did nothing.
      ...document.querySelectorAll(".hx-pills a, .hx-pills button, .fx-actions a, .fx-actions button, .copy-contact"),
    ]);

    let target = { x: 0, y: 0 };
    let at = null;
    let running = false;
    let event = null;

    // One pass per frame on GSAP's ticker: ease the preview towards the
    // pointer, lean the hero buttons, then sleep once everything has settled.
    function frame() {
      // Read every button box first, then write, so the frame lays out once.
      if (event) {
        const { clientX, clientY } = event;
        const boxes = magnets.map((element) => element.getBoundingClientRect());
        magnets.forEach((element, i) => lean(element, boxes[i], clientX, clientY));
        event = null;
      }
      const now = at || (at = { ...target });
      const ease = 1 - Math.pow(1 - 0.17, gsap.ticker.deltaRatio());
      now.x += (target.x - now.x) * ease;
      now.y += (target.y - now.y) * ease;
      const position = `${now.x}px ${now.y}px`;
      card.style.translate = position;
      label.style.translate = position;
      if (Math.abs(target.x - now.x) < 0.1 && Math.abs(target.y - now.y) < 0.1) {
        gsap.ticker.remove(frame);
        running = false;
      }
    }
    function lean(element, box, x, y) {
      const dx = x - (box.left + box.width / 2);
      const dy = y - (box.top + box.height / 2);
      const reach = Math.max(box.width, 120) * 1.5;
      const pull = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
      element.style.translate = `${dx * pull * 0.3}px ${dy * pull * 0.34}px`;
    }
    function move(pointer) {
      target = { x: pointer.clientX, y: pointer.clientY };
      event = pointer;
      if (!running) {
        running = true;
        gsap.ticker.add(frame);
      }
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
      const release = () => {
        element.style.translate = "0px 0px";
      };
      // The settle back to rest uses the shared state duration and the enter
      // curve rather than a one-off 0.5s and a curve of its own, so these
      // buttons move at the same speed as every other state change.
      element.style.transition = "translate 0.3s var(--ease-enter)";
      element.addEventListener("pointerleave", release);
      return () => {
        element.removeEventListener("pointerleave", release);
        release();
      };
    });

    return () => {
      removeEventListener("pointermove", move);
      gsap.ticker.remove(frame);
      running = false;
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
                srcSet={`/art/${project.slug}-480.webp 480w, /art/${project.slug}-800.webp 800w, /art/${project.slug}.webp 1200w`}
                sizes="280px"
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
