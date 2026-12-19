/**
 * Scroll effects taken from the four reference portfolios, in the forms they
 * actually use them.
 *
 * What was measured on each site, rather than guessed:
 *   rekhchandsahu.com   Lenis, scrubbed cover parallax, stacking project rows
 *   dennissnellenberg.com  GSAP + ScrollTrigger, clip-path image wipes,
 *                       SplitText line masks on every block of running text
 *   vaibhaverma.netlify.app  Lenis, counters on the figures, velocity skew
 *   adikrz.netlify.app  CSS smooth scroll, a dated strip revealed in sequence
 *
 * None of them uses WebGL, which is why none of this does either.
 *
 * Every effect here is additive: if its element is missing the effect returns
 * and the page is unchanged. All of it is registered inside gsap.matchMedia()
 * under `no-preference`, so a reader who asks for reduced motion gets the
 * finished state with nothing moving — not a degraded version of the motion.
 */

import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

import { CONDITIONS, T } from "./motion";

// motion.js registers these on import, but this module is imported on its own
// by page.jsx and must not depend on load order to work.
gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

/**
 * Lines rise out of a mask as the block scrolls in — the single most common
 * move across all four sites. SplitText is reverted on cleanup so the DOM goes
 * back to plain text and a screen reader never sees the per-line wrappers.
 *
 * @param {Element} root
 * @returns {() => void} cleanup
 */
function lineMasks(root) {
  const blocks = root.querySelectorAll("[data-lines]");
  /** @type {Array<{ revert: () => void }>} */
  const splits = [];
  /** @type {ScrollTrigger[]} */
  const triggers = [];
  blocks.forEach((block) => {
    if (!(block instanceof HTMLElement) || !block.textContent?.trim()) return;
    const split = new SplitText(block, {
      type: "lines",
      linesClass: "fx-line",
      aria: "none", // Keep the paragraph text exposed without naming the paragraph.
      // Each line gets its own clipping wrapper, which is what makes the text
      // appear from behind an edge rather than simply fading.
      mask: "lines",
    });
    splits.push(split);
    triggers.push(
      ScrollTrigger.create({
        trigger: block,
        start: "top 85%",
        once: true,
        onEnter: () =>
          gsap.fromTo(
            split.lines,
            { yPercent: 108 },
            {
              yPercent: 0,
              duration: T.reveal,
              ease: "enter",
              stagger: 0.07,
            },
          ),
      }),
    );
  });
  return () => {
    triggers.forEach((t) => t.kill());
    splits.forEach((s) => s.revert());
  };
}

/**
 * Mono labels resolve out of noise instead of fading in. Only ever used on
 * the small set-in-mono labels - an eyebrow, a kicker, a shelf heading -
 * where the look belongs; running it on a sentence would be unreadable while
 * it settles, which is the usual way this effect is misused.
 *
 * The element's own text is the target, so what lands is always what is in
 * the markup.
 *
 * @param {Element} root
 * @returns {() => void} cleanup
 */
function scrambleLabels(root) {
  /** @type {ScrollTrigger[]} */
  const triggers = [];
  root.querySelectorAll('[data-reveal="scramble"]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    const text = el.textContent || "";
    if (!text.trim() || text.length > 48) return;
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: "top 92%",
        once: true,
        onEnter: () =>
          gsap.to(el, {
            duration: 0.9,
            ease: "none",
            scrambleText: {
              text,
              chars: "01",
              speed: 0.5,
              revealDelay: 0.12,
            },
          }),
      }),
    );
  });
  return () => triggers.forEach((t) => t.kill());
}

/**
 * Characters arrive one after another, each from a slightly different offset,
 * so the line assembles rather than slides. Reserved for the two display
 * headings that carry a section on their own.
 *
 * @param {Element} root
 * @returns {() => void} cleanup
 */
function charCascade(root) {
  /** @type {Array<{ revert: () => void }>} */
  const splits = [];
  /** @type {ScrollTrigger[]} */
  const triggers = [];
  root.querySelectorAll('[data-reveal="chars"]').forEach((el) => {
    if (!(el instanceof HTMLElement) || !el.textContent?.trim()) return;
    const split = new SplitText(el, { type: "chars,lines", charsClass: "fx-char" });
    splits.push(split);
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: "top 86%",
        once: true,
        onEnter: () =>
          gsap.fromTo(
            split.chars,
            {
              yPercent: (i) => 24 + (i % 3) * 14,
              opacity: 0,
            },
            {
              yPercent: 0,
              opacity: 1,
              duration: T.reveal,
              ease: "enter",
              stagger: { each: 0.016, from: "start" },
            },
          ),
      }),
    );
  });
  return () => {
    triggers.forEach((t) => t.kill());
    splits.forEach((s) => s.revert());
  };
}

/**
 * The figures count up to their printed value as the band scrolls in. The
 * element's own text is the source, so the number on screen at rest is always
 * the number in the markup — the animation can never invent a different one.
 *
 * Anything that is not a plain number ("0 of 44") animates only its digits and
 * keeps the words around them.
 *
 * @param {Element} root
 * @returns {() => void} cleanup
 */
function counters(root) {
  /** @type {ScrollTrigger[]} */
  const triggers = [];
  root.querySelectorAll("[data-count]").forEach((cell) => {
    if (!(cell instanceof HTMLElement)) return;
    const final = cell.dataset.count || cell.textContent || "";
    // The first run of digits, with whatever sits either side of it.
    const match = final.match(/^(\D*)(\d[\d.]*)(.*)$/s);
    if (!match) return;
    const [, before, digits, after] = match;
    const target = Number(digits);
    if (!Number.isFinite(target)) return;
    const places = digits.includes(".") ? digits.split(".")[1].length : 0;
    const box = { value: 0 };
    triggers.push(
      ScrollTrigger.create({
        trigger: cell,
        start: "top 92%",
        once: true,
        onEnter: () =>
          gsap.to(box, {
            value: target,
            duration: 1.1,
            ease: "enter",
            onUpdate: () => {
              cell.textContent = before + box.value.toFixed(places) + after;
            },
            onComplete: () => {
              cell.textContent = final;
            },
          }),
      }),
    );
  });
  return () => triggers.forEach((t) => t.kill());
}

/**
 * Covers sit in a frame that crops them, and travel slower than the page, so
 * the image shifts inside its own window on the way past. Scrubbed, so it
 * tracks the scroll position exactly and settles wherever the reader stops.
 *
 * @param {Element} root
 * @returns {() => void} cleanup
 */
function parallaxCovers(root) {
  /** @type {gsap.core.Tween[]} */
  const tweens = [];
  root.querySelectorAll("[data-parallax] img").forEach((img) => {
    tweens.push(
      gsap.fromTo(
        img,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: img.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      ),
    );
  });
  return () => tweens.forEach((t) => t.scrollTrigger?.kill() ?? t.kill());
}

/**
 * The featured cover is uncovered from the bottom edge rather than faded in —
 * Dennis's wipe. clip-path is composited, so this costs nothing per frame.
 *
 * @param {Element} root
 * @returns {() => void} cleanup
 */
function wipeIn(root) {
  /** @type {ScrollTrigger[]} */
  const triggers = [];
  root.querySelectorAll("[data-wipe]").forEach((frame) => {
    triggers.push(
      ScrollTrigger.create({
        trigger: frame,
        start: "top 88%",
        once: true,
        onEnter: () =>
          gsap.fromTo(
            frame,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: T.hero,
              ease: "enter",
            },
          ),
      }),
    );
  });
  return () => triggers.forEach((t) => t.kill());
}

/**
 * Scroll velocity leans the page very slightly — about a degree at a hard
 * flick, nothing at a normal scroll. Vaibhav and Dennis both do this; it is
 * the thing that makes a page feel like it has weight.
 *
 * Skew is applied to one wrapper rather than to each section, so it is a
 * single composited transform per frame.
 *
 * @param {Element} root
 * @returns {() => void} cleanup
 */
function velocityLean(root) {
  const targets = root.querySelectorAll("[data-lean]");
  if (!targets.length) return () => {};
  // Deliberately not the scroll container itself: a transform on an ancestor
  // makes every position:fixed descendant resolve against that ancestor
  // instead of the viewport, which would stretch the transition veil over the
  // whole document. These two blocks contain nothing fixed.
  const setter = gsap.quickTo(targets, "skewY", {
    duration: T.state,
    ease: "enter",
  });
  const trigger = ScrollTrigger.create({
    onUpdate: (self) => {
      // getVelocity is pixels per second; a brisk flick is around 3,000.
      const lean = gsap.utils.clamp(-1.1, 1.1, self.getVelocity() / -2600);
      setter(lean);
    },
  });
  return () => {
    trigger.kill();
    gsap.set(targets, { skewY: 0 });
  };
}

/**
 * The project rows stack as they leave: each one scales down a little and
 * settles under the next instead of scrolling away. Rekhchand's device, and
 * the reason his grid reads as a deck rather than a list.
 *
 * Desktop only — on a phone the rows are already full width and stacking them
 * only costs scroll distance.
 *
 * @param {Element} root
 * @returns {() => void} cleanup
 */
function stackRows(root) {
  const rows = root.querySelectorAll("[data-stack]");
  /** @type {gsap.core.Tween[]} */
  const tweens = [];
  rows.forEach((row) => {
    tweens.push(
      gsap.to(row, {
        scale: 0.94,
        opacity: 0.55,
        ease: "none",
        scrollTrigger: {
          trigger: row,
          start: "top 12%",
          end: "bottom 10%",
          scrub: true,
          invalidateOnRefresh: true,
        },
      }),
    );
  });
  return () => tweens.forEach((t) => t.scrollTrigger?.kill() ?? t.kill());
}

/**
 * Wire every effect above, each inside gsap.matchMedia() so the whole set is
 * registered only when motion is wanted and reverted cleanly when the reader
 * changes that preference mid-visit.
 *
 * @param {Element | null} root the scroll container (<main class="world">)
 * @param {gsap.MatchMedia} media
 */
export function effects(root, media) {
  if (!root) return;
  media.add(CONDITIONS.noPreference, () => {
    const off = [
      lineMasks(root),
      scrambleLabels(root),
      charCascade(root),
      counters(root),
      parallaxCovers(root),
      wipeIn(root),
      velocityLean(root),
    ];
    return () => off.forEach((fn) => fn());
  });
  // The stack needs room to travel, so it is desktop-and-motion only.
  media.add(
    `${CONDITIONS.noPreference} and ${CONDITIONS.desktop}`,
    () => stackRows(root),
  );
}
