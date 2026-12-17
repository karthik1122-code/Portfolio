"use client";

import { useRef } from "react";

/**
 * A card whose hairline gains ink density toward the cursor.
 *
 * A glow spotlight is a dark-surface idiom; on paper it reads as haze. The
 * equivalent here is pressure on a nib: the 1px rule darkens and turns toward
 * --signal nearest the pointer and relaxes back to --line behind it. The fill
 * of the card never changes, so text contrast is unaffected.
 *
 * Performance: the box is read once on pointerenter and cached. pointermove
 * does arithmetic on the cached numbers and writes two custom properties -
 * no layout read inside a listener, and no tween per pointermove, which is
 * what .claude/motion-reference.md requires. A custom-property write does not
 * invalidate layout, so this never costs a reflow.
 *
 * Under prefers-reduced-motion the effect is skipped: it is decoration, and
 * the card's information does not depend on it.
 *
 * Any further props - style, aria-*, onClick - pass through to the element.
 *
 * @param {{ as?: any, className?: string } & Record<string, any>} props
 */
export function SpotlightCard({ as: Tag = "div", className = "", ...rest }) {
  const box = useRef(null);
  const node = useRef(null);

  function measure(event) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.current = event.currentTarget.getBoundingClientRect();
    node.current = event.currentTarget;
    event.currentTarget.dataset.lit = "true";
  }

  function track(event) {
    const r = box.current;
    if (!r) return;
    // Arithmetic only. No getBoundingClientRect here.
    node.current.style.setProperty(
      "--mx",
      ((event.clientX - r.left) / r.width) * 100 + "%",
    );
    node.current.style.setProperty(
      "--my",
      ((event.clientY - r.top) / r.height) * 100 + "%",
    );
  }

  function release(event) {
    box.current = null;
    delete event.currentTarget.dataset.lit;
  }

  return (
    <Tag
      className={`spotlight ${className}`.trim()}
      onPointerEnter={measure}
      onPointerMove={track}
      onPointerLeave={release}
      {...rest}
    />
  );
}
