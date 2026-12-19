"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

import { CONDITIONS, media, onReducedMotion, prefersReducedMotion } from "./motion";

/**
 * A field of characters behind the close.
 *
 * adikrz runs a character canvas behind his footer, which is the one piece of
 * his page Karthik kept pointing at. This is the same idea in this page's own
 * alphabet: the field is made of 0 and 1 with the four figures the site
 * actually argues from scattered through it, and the cursor lights the
 * characters it passes over.
 *
 * Cost control, because this is decoration and must never be the reason a
 * frame is late:
 *   - the dim field is rasterised once into an offscreen canvas and blitted
 *   - only the characters inside the cursor's radius are drawn per frame
 *   - the loop runs on the existing gsap.ticker, not a second rAF
 *   - it stops entirely when the footer is off screen or the tab is hidden
 *   - it never starts under reduced motion, on touch, or on a coarse pointer
 */
export function Field() {
  const host = useRef(null);

  useEffect(() => {
    const canvas = /** @type {HTMLCanvasElement | null} */ (host.current);
    if (!canvas) return;

    /** @type {Array<() => void>} */
    const teardown = [];
    let stop = () => {};

    const start = () => {
      stop();
      if (prefersReducedMotion() || !media(CONDITIONS.fine)) {
        canvas.width = canvas.height = 0;
        return;
      }

      const ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) return;

      // Single characters only. Multi-character glyphs ("85.7", "395")
      // overran their cell and collided with the next one, which turned the
      // field into noise that competed with the type in front of it.
      const CELL = 26;
      const GLYPHS = ["0", "1", "0", "1", "0", "1", "·"];
      let dpr = 1,
        cols = 0,
        rows = 0,
        w = 0,
        h = 0;
      /** @type {string[]} */
      let chars = [];
      /** @type {HTMLCanvasElement | null} */
      let base = null;
      const pointer = { x: -9999, y: -9999, on: false };
      let running = false;

      const font = () => `400 11px ${getComputedStyle(canvas).getPropertyValue("--mono") || "monospace"}`;

      const build = () => {
        const rect = canvas.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) return false;
        dpr = Math.min(devicePixelRatio || 1, 2);
        w = rect.width;
        h = rect.height;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        cols = Math.ceil(w / CELL);
        rows = Math.ceil(h / CELL);
        chars = Array.from({ length: cols * rows }, () =>
          GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        );
        base = document.createElement("canvas");
        base.width = canvas.width;
        base.height = canvas.height;
        const bctx = base.getContext("2d");
        if (!bctx) return false;
        bctx.scale(dpr, dpr);
        bctx.font = font();
        bctx.textBaseline = "top";
        bctx.fillStyle = "rgba(253, 252, 248, 0.042)";
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            bctx.fillText(chars[r * cols + c], c * CELL, r * CELL);
          }
        }
        return true;
      };

      const prev = { x: -9999, y: -9999, on: false };

      const draw = (full = false) => {
        if (!base) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (full || (!pointer.on && !prev.on)) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(base, 0, 0);
        } else {
          // Only the ground the light has just left or just reached. Blitting
          // the whole field every frame cost p95 23.7ms while the pointer was
          // moving; this keeps the repaint to roughly two cursor-sized boxes.
          const pad = 140;
          const xs = [pointer.on ? pointer.x : prev.x, prev.on ? prev.x : pointer.x];
          const ys = [pointer.on ? pointer.y : prev.y, prev.on ? prev.y : pointer.y];
          const x0 = Math.max(0, Math.min(...xs) - pad);
          const y0 = Math.max(0, Math.min(...ys) - pad);
          const x1 = Math.min(w, Math.max(...xs) + pad);
          const y1 = Math.min(h, Math.max(...ys) + pad);
          if (x1 > x0 && y1 > y0) {
            const sx = x0 * dpr;
            const sy = y0 * dpr;
            const sw = (x1 - x0) * dpr;
            const sh = (y1 - y0) * dpr;
            ctx.clearRect(sx, sy, sw, sh);
            ctx.drawImage(base, sx, sy, sw, sh, sx, sy, sw, sh);
          }
        }
        prev.x = pointer.x;
        prev.y = pointer.y;
        prev.on = pointer.on;
        if (!pointer.on) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.font = font();
        ctx.textBaseline = "top";
        const R = 132;
        const c0 = Math.max(0, Math.floor((pointer.x - R) / CELL));
        const c1 = Math.min(cols - 1, Math.ceil((pointer.x + R) / CELL));
        const r0 = Math.max(0, Math.floor((pointer.y - R) / CELL));
        const r1 = Math.min(rows - 1, Math.ceil((pointer.y + R) / CELL));
        for (let r = r0; r <= r1; r++) {
          for (let c = c0; c <= c1; c++) {
            const dx = c * CELL - pointer.x;
            const dy = r * CELL - pointer.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d > R) continue;
            const near = 1 - d / R;
            ctx.fillStyle =
              near > 0.66
                ? `rgba(142, 153, 255, ${near * 0.95})`
                : `rgba(253, 252, 248, ${near * 0.4})`;
            ctx.fillText(chars[r * cols + c], c * CELL, r * CELL);
          }
        }
      };

      const tick = () => {
        if (document.hidden) return;
        if (pointer.on === prev.on &&
            (!pointer.on || (pointer.x === prev.x && pointer.y === prev.y))) return;
        draw();
      };

      const run = (next) => {
        if (next === running) return;
        running = next;
        if (next) gsap.ticker.add(tick);
        else gsap.ticker.remove(tick);
      };

      if (!build()) return;
      draw(true);

      const move = (e) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.on = true;
      };
      const leave = () => {
        pointer.on = false;
        draw();
      };
      const resize = () => {
        if (build()) draw(true);
      };

      // Only while the footer is actually on screen.
      const watcher = new IntersectionObserver(
        ([entry]) => run(entry.isIntersecting),
        { rootMargin: "120px" },
      );
      const section = canvas.closest(".chapter") || canvas.parentElement;
      if (section) watcher.observe(section);

      addEventListener("pointermove", move, { passive: true });
      addEventListener("pointerleave", leave);
      addEventListener("resize", resize);
      document.addEventListener("visibilitychange", tick);

      stop = () => {
        run(false);
        watcher.disconnect();
        removeEventListener("pointermove", move);
        removeEventListener("pointerleave", leave);
        removeEventListener("resize", resize);
        document.removeEventListener("visibilitychange", tick);
        base = null;
        stop = () => {};
      };
    };

    start();
    teardown.push(onReducedMotion(() => start()));
    return () => {
      stop();
      teardown.forEach((fn) => fn && fn());
    };
  }, []);

  return <canvas ref={host} className="field" aria-hidden="true" />;
}
