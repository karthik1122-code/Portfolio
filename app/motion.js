import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
// Scroll position is native. GSAP only animates content inside the document.

// Registered once for the module, not once per call of choreograph().
gsap.registerPlugin(ScrollTrigger, SplitText, Flip, CustomEase, useGSAP);

// Two eases for the whole site, from .claude/motion-reference.md: "enter"
// for anything arriving, opening or settling, "leave" for anything departing
// or collapsing. The same control points are mirrored as CSS custom
// properties in app/edition.css, so a curve cannot drift between a tween and
// a transition. A third curve is a fork, not a refinement.
export const EASE = { enter: "0.22, 1, 0.36, 1", leave: "0.55, 0, 1, 0.45" };
CustomEase.create("enter", EASE.enter);
CustomEase.create("leave", EASE.leave);

// One duration scale. Reach for the name, never the number.
// One duration scale: fast, base, slow, and hero for the page-load sequence
// only. Durations inside a scrubbed timeline are shares of scroll distance,
// not time, and are deliberately left off this scale.
export const T = { hover: 0.15, state: 0.3, reveal: 0.6, hero: 0.9 };

// Use the outer heading for horizontal jitter. Its children own the vertical
// reveals, so scrolling backwards never has to undo this accent.
export function typeJitter(ink = false) {
  const echo = ink ? "rgba(142,153,255,.65)" : "rgba(37,54,246,.5)";
  return {
    keyframes: [-3, 2, -1, 1, 0].map(x => ({
      x,
      textShadow: x ? `${-2*x}px 0 0 ${echo}` : "0px 0px 0px transparent",
      ease: "none",
    })),
    duration: T.state,
    ease: "none",
  };
}

// The media conditions, written once. Everything scroll-linked or
// pointer-driven is desktop-and-fine only; a phone gets the end state.
// One matchMedia per query for the whole app. Components ask through these
// instead of opening their own listener, so a preference change reaches
// everything from one place and there is a single listener to remove.
const LISTENERS = new Map();
function track(query) {
  let entry = LISTENERS.get(query);
  if (!entry) {
    const mql = matchMedia(query);
    entry = { mql, subscribers: new Set() };
    mql.addEventListener("change", () =>
      entry.subscribers.forEach((fn) => fn(mql.matches)),
    );
    LISTENERS.set(query, entry);
  }
  return entry;
}

/** Current value of a media query. Call only in the browser. */
export function media(query) {
  return track(query).mql.matches;
}

/** Subscribe to a media query. Returns an unsubscribe function. */
export function onMedia(query, fn) {
  const entry = track(query);
  entry.subscribers.add(fn);
  return () => entry.subscribers.delete(fn);
}

export const prefersReducedMotion = () => media(CONDITIONS.reduce);
export const onReducedMotion = (fn) => onMedia(CONDITIONS.reduce, fn);

export const CONDITIONS = {
  desktop: "(min-width: 760px)",
  phone: "(max-width: 759px)",
  fine: "(hover: hover) and (pointer: fine)",
  reduce: "(prefers-reduced-motion: reduce)",
  pointerDesktop: "(hover: hover) and (pointer: fine) and (min-width: 760px)",
  touch: "(hover: none), (max-width: 759px)",
  noPreference: "(prefers-reduced-motion: no-preference)",
};

// Scroll and resize can fire several times per frame. Measure once per frame,
// on GSAP's ticker, so layout is read at most once and there is one clock.
function perFrame(fn) {
  let queued = false;
  const run = () => {
    queued = false;
    gsap.ticker.remove(run);
    fn();
  };
  const schedule = () => {
    if (queued) return;
    queued = true;
    gsap.ticker.add(run);
  };
  schedule.cancel = () => {
    queued = false;
    gsap.ticker.remove(run);
  };
  return schedule;
}

// The hero's card stack fans out on hover. The resting and fanned transforms
// are the ones the stylesheet used, as numbers:
//
//   back left   rest  x -18%  y  -8%  rot -17deg   fan  x -35%  y -22%  rot -25deg
//   back right  rest  x  18%  y  -9%  rot  15deg   fan  x  35%  y -22%  rot  25deg
//   front       rest  x   0%  y   9%  rot  -2deg   fan  x   0%  y -13%  rot   0deg  scale 1.08
//
// One paused timeline is built per stack and played or reversed, so a fast
// in-and-out reverses from wherever it had reached instead of restarting.

export function choreograph(root, active, go, reduced) {
  const panels = Array.from(root.querySelectorAll(".chapter"));
  let previous = -1;
  const current = () => {
    const line = innerHeight * 0.42;
    let selected = 0;
    panels.forEach((el, i) => {
      if (el.getBoundingClientRect().top <= line) selected = i;
    });
    if (previous !== selected) {
      if (previous !== -1) document.dispatchEvent(new Event("ku:section"));
      previous = selected;
      active(selected);
    }
  };
  const veil = root.querySelector(".passage");
  let transition;
  go.current = (i, immediate = false) => {
    transition?.kill();
    const destinations = [
      "Home",
      "Projects",
      "Retrieval",
      "Experience",
      "Skills",
      "Contact",
    ];
    if (veil) gsap.set(veil, { yPercent: -110, visibility: "hidden" });
    if (veil && !immediate && !reduced && Math.abs(i - previous) > 1) {
      const title = veil.querySelector("span");
      title.textContent = destinations[i];
      transition = gsap
        .timeline({ defaults: { ease: "enter" } })
        .fromTo(
          veil,
          { yPercent: 110, visibility: "visible" },
          { yPercent: 0, duration: T.state },
        )
        .fromTo(
          title,
          { yPercent: 75, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: T.state },
          0.18,
        )
        .fromTo(
          veil.querySelector("svg"),
          { rotation: -135 },
          { rotation: 90, duration: T.reveal },
          0.07,
        )
        .call(
          () => panels[i]?.scrollIntoView({ behavior: "instant" }),
          [],
          0.48,
        )
        .to(veil, { yPercent: -110, duration: T.reveal, ease: "leave" }, 0.56)
        .set(veil, { visibility: "hidden" });
      return;
    }
    panels[i]?.scrollIntoView({
      behavior: reduced || immediate ? "instant" : "smooth",
      block: "start",
    });
  };
  current();
  const measure = perFrame(current);
  window.addEventListener("scroll", measure, { passive: true });
  window.addEventListener("resize", measure);
  const ctx = gsap.context(() => {
    if (reduced) return;
    // One matchMedia for the page, with the three conditions named once.
    // Pins and pointer effects ask for desktop && fine && !reduce; the
    // reduced-motion path never builds them, so nothing waits on a scroll.
    const media = gsap.matchMedia();
    galleryMotion(root, media);
    media.add(CONDITIONS.desktop, () => {
      // One timeline unit per viewport travelled. Keep all tile reveals
      // inside that range so they never extend the horizontal scroll.
      const travel = gsap.timeline({
        defaults: { ease: "none", duration: 3 },
        scrollTrigger: {
          trigger: ".journey",
          invalidateOnRefresh: true,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.35,
        },
      });
      travel
        .to(".strip", { xPercent: -75 }, 0)
        .to(".strip>b", { x: () => innerWidth * 3.42, rotation: 720 }, 0);
      root.querySelectorAll(".discipline").forEach((panel, i) => {
        const start = i * 2;
        travel
          .to(
            panel.querySelector(".phrase i"),
            {
              color: "#2536f6",
              duration: T.hover,
            },
            start,
          )
          .from(
            panel.querySelector(".tiles strong"),
            {
              scale: 0.68,
              opacity: 0,
              duration: T.state,
              ease: "enter",
            },
            start + 0.42,
          )
          .from(
            panel.querySelectorAll(".tiles span"),
            {
              yPercent: 30,
              rotationX: -65,
              opacity: 0,
              duration: T.state,
              stagger: { amount: 0.28, from: "center" },
              ease: "enter",
            },
            start + 0.41,
          );
      });
    });
    const enter = (trigger) =>
      gsap.timeline({
        defaults: { duration: T.reveal, ease: "enter" },
        scrollTrigger: {
          trigger,
          start: "top 94%",
          toggleActions: "play none none none",
        },
      });
    const splits = [];
    const disposeResearch = researchMotion(root);
    for (const project of root.querySelectorAll(".work-edition > .work-entry")) {
      const frame = project.querySelector(".cover");
      const title = SplitText.create(project.querySelector(".work-name"), {
        type: "chars",
        tag: "span",
        charsClass: "project-letter",
      });
      splits.push(title);
      title.chars.forEach((letter, i) => {
        if (letter instanceof HTMLElement) letter.style.setProperty("--letter", String(i));
      });
      // Measure the untransformed article, moving its contents together.
      const travel = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: project, start: "top bottom", end: "bottom top",
          scrub: true, invalidateOnRefresh: true,
        },
      });
      travel.fromTo(project.querySelector(".print-travel"),
        { y: () => -frame.clientHeight * 0.105 },
        { y: () => frame.clientHeight * 0.105 }, 0,
      ).fromTo(project.querySelector(".print-art"),
        { yPercent: 4 }, { yPercent: -4 }, 0,
      );
      const offset = () => Math.min(innerHeight * .23, frame.clientHeight * .46);
      const rise = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: project, start: "top 98%", end: "top 36%",
          scrub: T.state, invalidateOnRefresh: true,
        },
      });
      rise.from(project.children, { y: offset, duration: 1 }, 0)
        .fromTo(frame, { clipPath: "inset(0% 0% 90% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .86 }, 0)
        .from(project.querySelector(".work-name"), { yPercent: 155, duration: .42 }, .52)
        .from(project.querySelector(".work-caption i"), { yPercent: 200, rotation: 35, duration: .42 }, .54)
        .from(project, { "--sweep": 0, duration: .45 }, .55);
    }
    for (const row of root.querySelectorAll(
      ".record, .skill-line, .experiment",
    )) {
      enter(row)
        .fromTo(row, { "--draw": 0 }, { "--draw": 1, duration: T.hero })
        .from(
          row.children,
          {
            y: 14,
            opacity: 0,
            clipPath: "inset(0 0 100% 0)",
            stagger: 0.085,
          },
          0.08,
        );
    }
    for (const block of root.querySelectorAll(
      ".statement, .answer, .sheet h3",
    )) {
      enter(block).from(block, { y: 18, opacity: 0 });
    }
    for (const record of root.querySelectorAll(".record")) {
      gsap.fromTo(
        record,
        { "--read": 0 },
        {
          "--read": 1,
          ease: "none",
          scrollTrigger: {
            trigger: record,
            start: "top 82%",
            end: "top 42%",
            scrub: 0.22,
          },
        },
      );
    }
    for (const lane of root.querySelectorAll(".tracks > div")) {
      enter(lane).from(lane.children, {
        scaleY: 0.1,
        transformOrigin: "bottom",
        duration: T.state,
        stagger: { amount: 0.42 },
      });
    }
    for (const link of root.querySelectorAll(".skill-line")) {
      enter(link).from(link.querySelector("small"), {
        x: -16,
        duration: T.reveal,
        delay: 0.16,
      });
    }
    // The word-by-word reveal that used to run here is gone with the paragraph
    // it animated: the bio is now the personal section with the city print,
    // which has no .word spans to stagger.
    gsap.timeline({
      scrollTrigger: { trigger: ".city-print", start: "top 90%", once: true },
      defaults: { ease: "power3.out" },
    })
      .from(".city-print", { clipPath: "inset(0 0 100% 0)", duration: 0.85 })
      .from(".city-moon", { y: 80, duration: 1.2 }, 0.08)
      .from(
        ".personal-copy > *",
        { y: 18, opacity: 0, stagger: 0.07, duration: 0.55 },
        0.18,
      );
    for (const block of root.querySelectorAll(
      ".comparison",
    )) {
      gsap.from(block, {
        y: 25,
        opacity: 0.12,
        duration: T.reveal,
        ease: "enter",
        scrollTrigger: {
          trigger: block,
          start: "top 98%",
          toggleActions: "play none none none",
        },
      });
    }
    media.add(CONDITIONS.phone, () => {
      for (const tile of root.querySelectorAll(".tiles")) {
        gsap.from(tile.children, {
          scale: 0.62,
          opacity: 0,
          stagger: 0.055,
          duration: T.reveal,
          ease: "enter",
          scrollTrigger: {
            trigger: tile,
            start: "top 87%",
            toggleActions: "play none none none",
          },
        });
      }
    });
    const orbit = gsap.timeline({
      defaults: { ease: "enter" },
      scrollTrigger: {
        trigger: panels[0],
        start: "top top",
        end: "bottom top",
        scrub: 0.25,
      },
    });
    orbit
      .to(".signal h1 span:first-of-type", { xPercent: -12, duration: 0.8 }, 0)
      .to(".signal h1 span:last-of-type", { xPercent: 9, duration: 0.8 }, 0)
      .to(".signal h1", { yPercent: -12, opacity: 0, duration: 0.48 }, 0.22);
    const titles = [
      ".browse-work > span", ".research-list > h3", ".manifesto h2",
      "#story-title", "#experience-title", ".sheet h3", "#skills-title",
      ".terminal h2",
    ];
    for (const title of root.querySelectorAll(titles.join(", "))) {
      gsap.to(title, {
        ...typeJitter(!!title.closest(".ink, .terminal")),
        delay: T.hover,
        scrollTrigger: { trigger: title, start: "top 78%", once: true },
      });
    }
    // Track the viewport directly in either direction. The final wordmark
    // can reach the page end before it reaches the middle of the screen.
    for (const mask of root.querySelectorAll(".terminal h2, .terminal .closemark")) {
      gsap.from(mask.firstElementChild, {
        yPercent: 18,
        opacity: 0.45,
        ease: "none",
        scrollTrigger: {
          trigger: mask,
          start: "top bottom",
          end: "clamp(top 68%)",
          scrub: true,
        },
      });
    }
    // Headlines rise line by line out of their own mask. autoSplit re-splits
    // after a font swap or a width change and onSplit returns the tween, so
    // the old one is reverted instead of animating a stale set of lines.
    // Splitting only the element that moves keeps the rest of the heading
    // untouched, and the default aria setting leaves the text readable to a
    // screen reader as one heading.
    for (const section of panels.slice(1)) {
      const heading = section.querySelector("h2");
      const moving = section.querySelector(".mask b");
      if (!heading || !moving || section.matches(".terminal")) continue;
      // SplitText's own aria label is built from the line wrappers, which
      // drops the space where a line breaks ("work" + "together"). Keep the
      // original string and restore it after every split, so the screen
      // reader hears exactly what is on the screen.
      // innerText, not textContent: this heading has a <br> between "work"
      // and "together", so textContent runs the two words together and any
      // label built from it would be announced as one word.
      const spoken = heading.innerText.replace(/\s+/g, " ").trim();
      splits.push(
        SplitText.create(moving, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          linesClass: "reveal-line",
          // SplitText's own label is rebuilt from the line wrappers and loses
          // the break. The heading carries the label instead, set below.
          aria: "none",
          onSplit: (self) => {
            // Label the heading itself, not the split element: SplitText
            // writes its own label on the target after this callback, and the
            // one it builds from the line wrappers loses the space at the
            // break ("work" + "together").
            heading.setAttribute("aria-label", spoken);
            return gsap.from(self.lines, {
              yPercent: 103,
              duration: T.reveal,
              ease: "enter",
              stagger: 0.07,
              scrollTrigger: {
                trigger: heading,
                start: "top 93%",
                toggleActions: "play none none none",
              },
            });
          },
        }),
      );
    }
    gsap.to(".engineer .dial", {
      rotation: 225,
      ease: "none",
      scrollTrigger: {
        trigger: panels[0],
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    const pipeline = gsap
      .timeline({
        scrollTrigger: {
          trigger: ".trace",
          start: "top 85%",
          end: "top 32%",
          scrub: true,
        },
      })
      .fromTo(
        ".trace path",
        { strokeDasharray: 500, strokeDashoffset: 500 },
        { strokeDashoffset: 0, ease: "none" },
        0,
      )
      .fromTo(
        ".trace circle",
        { attr: { cx: 5 } },
        { attr: { cx: 495 }, ease: "none" },
        0,
      );
    root.querySelectorAll(".trace span").forEach((node, i) => {
      pipeline.fromTo(
        node,
        { y: 6 },
        { y: 0, color: "#2536f6", duration: T.hover },
        i * 0.105,
      );
    });
    return () => {
      disposeResearch();
      splits.forEach((split) => split.revert());
    };
  }, root);

  // Fonts and the lab media change line heights and element sizes after the
  // triggers are built. Refresh once when they have settled rather than on
  // every resize, which would thrash layout for no gain.
  let refreshed = false;
  const settle = () => {
    if (refreshed) return;
    refreshed = true;
    ScrollTrigger.refresh();
  };
  const ready = [document.fonts?.ready].filter(Boolean);
  for (const media of root.querySelectorAll("video,img")) {
    if (media.tagName === "IMG" ? media.complete : media.readyState >= 1) continue;
    ready.push(
      new Promise((resolve) => {
        media.addEventListener("loadeddata", resolve, { once: true });
        media.addEventListener("load", resolve, { once: true });
        media.addEventListener("error", resolve, { once: true });
      }),
    );
  }
  Promise.allSettled(ready).then(settle);
  const settleTimer = setTimeout(settle, 4000);

  return () => {
    clearTimeout(settleTimer);
    transition?.kill();
    ctx.revert();
    go.current = null;
    window.removeEventListener("scroll", measure);
    window.removeEventListener("resize", measure);
    measure.cancel();
  };
}

// The lab prints open from one stack. At the reading position both links
// are level, with the full cover and its action visible at the same time.
function galleryMotion(root, media) {
  // The history band belongs to the story even when the lab stage is absent.
  const band = root.querySelector(".history-band > div");
  // One repeat spans exactly one of four equal phrases. The tween stays
  // asleep outside the viewport and resumes from its previous position.
  if (band) {
    const loop = gsap.to(band, {
      xPercent: -25, repeat: -1, paused: true, ease: "none",
      duration: T.reveal * 20,
    });
    ScrollTrigger.create({
      trigger: band.parentElement,
      onToggle: self => loop.paused(!self.isActive),
    });
  }
  const lab = root.querySelector(".lab-stage");
  // The duplicate AI Labs chapter this drove is gone; the labs shelf carries
  // the same two links. Guarded rather than deleted so the section still
  // animates if it is ever brought back.
  if (!lab) return;
  const prints = lab.querySelectorAll(".lab-print");
  const fan = gsap.timeline({
    scrollTrigger: {
      trigger: lab,
      start: "top 94%",
      end: "center 48%",
      scrub: 0.45,
    },
  });
  fan.from(
    lab.querySelector(".lab-title"),
    { yPercent: 36, scale: 0.75, duration: 0.85, ease: "enter" },
    0,
  );
  prints.forEach((print, i) => {
    const side = i === 0 ? -1 : 1;
    fan
      .from(
        print,
        {
          xPercent: -side * 48,
          yPercent: 18,
          rotation: side * 14,
          scale: 0.86,
          duration: 1,
          ease: "enter",
        },
        0,
      )
      .from(
        print.querySelectorAll("span,small"),
        { opacity: 0, y: 12, duration: T.state, stagger: 0.05 },
        0.62,
      );
  });
}

// The row at the reading line opens. Hover and keyboard focus can take over
// without changing scroll position or moving the links under the pointer.
function researchMotion(root) {
  const list = root.querySelector(".research-list");
  if (!list) return () => {};
  const rows = Array.from(list.querySelectorAll(".research-row"));
  const controller = new AbortController();
  const { signal } = controller;
  let active = -1;
  function show(next) {
    if (active === next) return;
    list.dataset.direction = next < active ? "up" : "down";
    const previous = active;
    active = next;
    for (const i of [previous, next]) {
      if (i < 0) continue;
      rows[i].toggleAttribute("data-current", i === next);
      rows[i].dispatchEvent(new Event("previewchange"));
    }
  }
  function follow() {
    const center = innerHeight * .52;
    // Mobile transfers one image slot between rows. Use stable text heights
    // to avoid feedback from the animated row changing its own midpoint.
    const phone = innerWidth < 760;
    let slot = rows[0].getBoundingClientRect().top + list.clientWidth / 3;
    const distances = rows.map(row => {
      if (phone) {
        const distance = Math.abs(slot - center);
        const notes = row.querySelector("details[open]");
        slot += row.querySelector(".work-caption").offsetHeight + 52 + (notes?.offsetHeight || 0);
        return distance;
      }
      const rect = row.getBoundingClientRect();
      return Math.abs(rect.top + rect.height / 2 - center);
    });
    const nearest = distances.indexOf(Math.min(...distances));
    if (active < 0 || distances[nearest] + 12 < distances[active]) show(nearest);
  }
  rows.forEach((row, index) => {
    row.addEventListener("pointermove", e => {
      if (e.pointerType === "mouse") show(index);
    }, { signal });
    row.addEventListener("focusin", () => show(index), { signal });
  });
  follow();
  list.dataset.ready = "";
  ScrollTrigger.create({
    trigger: list, start: "top bottom", end: "bottom top",
    onUpdate: follow, onRefresh: follow,
  });
  return () => {
    controller.abort();
    delete list.dataset.ready;
    delete list.dataset.direction;
    rows.forEach(row => {
      row.removeAttribute("data-current");
      row.dispatchEvent(new Event("previewchange"));
    });
  };
}
