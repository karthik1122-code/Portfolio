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
function heroStack(root, media) {
  media.add(CONDITIONS.pointerDesktop, () => {
    const stack = root.querySelector(".engineer .work-stack");
    if (!stack) return;
    const cards = [...stack.querySelectorAll("img")];
    if (cards.length < 3) return;
    const [backLeft, backRight, front] = cards;
    const controller = new AbortController();

    // A context of its own, so reverting it puts the cards back exactly as
    // the stylesheet left them.
    //
    // gsap 3.15.1 ships no contextSafe, and here there is nothing for it to
    // do: the handlers only play or reverse a timeline that was built inside
    // this context, so no tween is ever created outside it. Removing the
    // listeners on cleanup and reverting the context is the same guarantee.
    const ctx = gsap.context(() => {
      // x and y are zeroed explicitly. GSAP decomposes the transform the
      // stylesheet already applied into pixel x/y, and xPercent is a separate
      // component, so without this the percentage lands on top of the pixels
      // and every card starts one offset too far out.
      gsap.set(cards, { transformOrigin: "50% 90%", x: 0, y: 0 });
      gsap.set(backLeft, { xPercent: -18, yPercent: -8, rotation: -17 });
      gsap.set(backRight, { xPercent: 18, yPercent: -9, rotation: 15 });
      gsap.set(front, { xPercent: 0, yPercent: 9, rotation: -2, scale: 1 });

      // Front first, then the cards behind it, 0.03 apart.
      const fan = gsap
        .timeline({
          paused: true,
          defaults: { duration: T.state, ease: "enter" },
        })
        .to(front, { yPercent: -13, rotation: 0, scale: 1.08 }, 0)
        .to(backRight, { xPercent: 35, yPercent: -22, rotation: 25 }, 0.03)
        .to(backLeft, { xPercent: -35, yPercent: -22, rotation: -25 }, 0.06);

      const open = () => fan.play();
      const close = () => fan.reverse();
      const options = { signal: controller.signal };
      stack.addEventListener("pointerenter", open, options);
      stack.addEventListener("pointerleave", close, options);
      stack.addEventListener("focusin", open, options);
      stack.addEventListener("focusout", close, options);
    }, stack);

    return () => {
      controller.abort();
      ctx.revert();
    };
  });
}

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
      "AI Labs",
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
    heroStack(root, media);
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
    for (const project of root.querySelectorAll(".work-story")) {
      const title = SplitText.create(project.querySelector("h3 > span"), {
        type: "chars",
        tag: "span",
        charsClass: "project-letter",
        aria: "none",
      });
      enter(project)
        .from(project.querySelector(".cover"), {
          clipPath: "inset(96% 0 0 0)",
          duration: T.hero,
          ease: "enter",
        })
        .from(
          project.querySelector(".scene"),
          { scale: 1.15, duration: T.hero },
          0,
        )
        .from(
          title.chars,
          { yPercent: 55, opacity: 0, stagger: 0.026, duration: T.state },
          0.35,
        )
        .from(
          project.querySelectorAll(".story-question,.story-text,.story-actions,.story-path li"),
          { opacity: 0, y: 10, stagger: 0.055, duration: 0.45 },
          0.32,
        );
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
    // The archive keeps one preview open and hands it to the next as you
    // scroll. Layout stays still: each preview overlaps the row below it by
    // its own height (--more-h), and only transforms and clip-path move.
    const archiveBox = root.querySelector(".more");
    const items = Array.from(archiveBox.querySelectorAll(":scope > :is(a,button)"));
    const previews = items.map((item) => item.firstElementChild);
    const titles = items.map((item) => item.lastElementChild);
    const open = Object.fromEntries(items.map((_, i) => ["p" + i, i ? 0 : 1]));
    let tall = 0;
    const measure = () => {
      tall = items[0].clientWidth / 1.5;
      archiveBox.style.setProperty("--more-h", tall + "px");
    };
    const paint = () => {
      let above = 0;
      items.forEach((item, i) => {
        const shown = open["p" + i];
        gsap.set(item, { y: above * tall });
        gsap.set(titles[i], { y: shown * tall });
        gsap.set(previews[i], {
          clipPath: `inset(0% 0% ${(1 - shown) * 100}% 0%)`,
        });
        above += shown;
      });
    };
    archiveBox.dataset.archive = "live";
    measure();
    const archive = gsap.timeline({
      defaults: { duration: 1, ease: "enter" },
      onUpdate: paint,
      scrollTrigger: {
        trigger: ".more",
        start: "top 34%",
        end: "bottom 70%",
        scrub: 0.28,
        onRefreshInit: measure,
        onRefresh: paint,
      },
    });
    items.forEach((item, i) => {
      const key = "p" + i;
      if (i) {
        archive
          .fromTo(open, { [key]: 0 }, { [key]: 1 }, i - 1)
          .fromTo(
            titles[i],
            { opacity: 0.46, scale: 0.64 },
            { opacity: 1, scale: 1 },
            i - 1,
          );
      }
      if (i < items.length - 1) {
        archive
          .to(open, { [key]: 0 }, i)
          .to(titles[i], { opacity: 0.46, scale: 0.64 }, i);
      }
    });
    paint();
    const stopArchive = () => {
      delete archiveBox.dataset.archive;
      archiveBox.style.removeProperty("--more-h");
      gsap.set([...items, ...titles, ...previews], {
        clearProps: "transform,clipPath",
      });
    };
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
      ".comparison, .terminal .education",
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
    gsap.from(".terminal .address, .terminal .footerlinks", {
      scrollTrigger: {
        trigger: ".terminal",
        start: "top 80%",
        toggleActions: "play none none none",
      },
      y: 24,
      opacity: 0,
      duration: T.reveal,
      stagger: 0.09,
      ease: "enter",
    });
    // Headlines rise line by line out of their own mask. autoSplit re-splits
    // after a font swap or a width change and onSplit returns the tween, so
    // the old one is reverted instead of animating a stale set of lines.
    // Splitting only the element that moves keeps the rest of the heading
    // untouched, and the default aria setting leaves the text readable to a
    // screen reader as one heading.
    const splits = [];
    for (const section of panels.slice(1)) {
      const heading = section.querySelector("h2");
      const moving = section.querySelector(".mask b");
      if (!heading || !moving) continue;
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
    const stopFooter = footerMotion(root, media);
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
      stopFooter();
      stopArchive();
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
  const lab = root.querySelector(".lab-stage");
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
  gsap.to(".history-band > div", {
    xPercent: -42,
    ease: "none",
    scrollTrigger: {
      trigger: ".history-band",
      start: "top bottom",
      end: "bottom top",
      scrub: 0.5,
    },
  });
  media.add(CONDITIONS.pointerDesktop, () => {
    const sheet = root.querySelector(".skills .sheet");
    const preview = sheet.querySelector(".skill-preview");
    const reel = preview.firstElementChild;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const moveX = gsap.quickTo(preview, "x", {
      duration: T.state,
      ease: "enter",
    });
    const moveY = gsap.quickTo(preview, "y", {
      duration: T.state,
      ease: "enter",
    });
    const tilt = gsap.quickTo(preview, "rotation", {
      duration: T.state,
      ease: "enter",
    });
    const reveal = gsap.fromTo(
      preview,
      { scale: 0.38, autoAlpha: 0 },
      {
        scale: 1,
        autoAlpha: 1,
        paused: true,
        duration: T.state,
        ease: "enter",
      },
    );
    let current = -1;
    // pointermove stores numbers and nothing else. The ticker reads layout
    // once for the frame and writes once, so dragging the cursor across the
    // rows cannot force one measurement per event.
    let pointerX = 0;
    let movementX = 0;
    let wanted = -1;
    let wantedRow = null;
    const hide = () => {
      current = -1;
      wanted = -1;
      wantedRow = null;
      reveal.reverse();
    };
    const apply = perFrame(() => {
      if (wanted === -1 || !wantedRow) return;
      const bounds = sheet.getBoundingClientRect();
      const width = preview.offsetWidth;
      const height = preview.offsetHeight;
      const x = gsap.utils.clamp(
        0,
        bounds.width - width,
        pointerX - bounds.left - width / 2,
      );
      const line = wantedRow.getBoundingClientRect();
      const y =
        (line.top > height + 18 ? line.top - height - 14 : line.bottom + 14) -
        bounds.top;
      if (current === -1) {
        gsap.set(preview, { x, y });
        gsap.set(reel, { yPercent: -100 * wanted });
      }
      if (wanted !== current) {
        gsap.to(reel, {
          yPercent: -100 * wanted,
          duration: T.state,
          ease: "enter",
          overwrite: true,
        });
        reveal.play();
        current = wanted;
      }
      moveX(x);
      moveY(y);
      tilt(gsap.utils.clamp(-8, 8, movementX * 0.5));
    });
    sheet.querySelectorAll(".skill-line").forEach((row, i) => {
      function track(event) {
        pointerX = event.clientX;
        movementX = event.movementX;
        wanted = i;
        wantedRow = row;
        apply();
      }
      row.addEventListener("pointermove", track, options);
      row.addEventListener(
        "pointerleave",
        (event) => {
          if (!event.relatedTarget?.closest?.(".skill-line")) hide();
        },
        options,
      );
      row.addEventListener("click", hide, options);
    });
    window.addEventListener("scroll", hide, options);
    return () => {
      controller.abort();
      apply.cancel();
      gsap.killTweensOf(reel);
    };
  });
}

function footerMotion(root, media) {
  const footer = root.querySelector(".terminal");
  const name = footer.querySelector(".signature");
  // No pin or spacer. The same position gives the same fill in either direction,
  // including after a resize, a font swap or a change in the archive height.
  const fill = gsap.timeline({
    paused: true,
    defaults: { duration: 1, ease: "none" },
  });
  const hidden = { clipPath: "inset(100% 0% 0% 0%)" };
  const filled = { clipPath: "inset(0% 0% 0% 0%)" };
  fill
    .fromTo(name.querySelector(".fillEdge"), hidden, filled, 0)
    .fromTo(name.querySelector(".ink"), hidden, filled, 0.045);
  const update = () => {
    const rect = name.getBoundingClientRect();
    const start = innerHeight * 0.94;
    const end = Math.max(
      0,
      innerHeight - (root.getBoundingClientRect().bottom - rect.top),
      Math.min(innerHeight * 0.42, innerHeight - rect.height - 100),
    );
    // At the very bottom of the page the measured ratio lands a hair short of
    // 1 (0.99993 at 1440x900), which leaves the fill a sliver from complete.
    // The page cannot scroll further, so there is no way for a reader to
    // finish it: snap when there is nothing left to scroll.
    const doc = document.documentElement;
    const atEnd = Math.ceil(window.scrollY) + innerHeight >= doc.scrollHeight - 2;
    fill.progress(
      atEnd ? 1 : gsap.utils.clamp(0, 1, (start - rect.top) / (start - end)),
    );
  };
  const events = new AbortController();
  const schedule = perFrame(update);
  window.addEventListener("scroll", schedule, {
    passive: true,
    signal: events.signal,
  });
  window.addEventListener("resize", schedule, { signal: events.signal });
  const resize = new ResizeObserver(schedule);
  resize.observe(root);
  update();
  media.add(CONDITIONS.pointerDesktop, () => {
    const events = new AbortController();
    footer
      .querySelectorAll(".address button,.footerlinks a,.footerlinks button")
      .forEach((link) => {
        const x = gsap.quickTo(link, "x", {
          duration: T.state,
          ease: "enter",
        });
        const y = gsap.quickTo(link, "y", {
          duration: T.state,
          ease: "enter",
        });
        const reset = () => {
          x(0);
          y(0);
        };
        const options = { signal: events.signal };
        link.addEventListener(
          "pointermove",
          (event) => {
            const box = link.getBoundingClientRect();
            x(
              gsap.utils.clamp(
                -9,
                9,
                (event.clientX - box.left - box.width / 2) * 0.23,
              ),
            );
            y(
              gsap.utils.clamp(
                -5,
                5,
                (event.clientY - box.top - box.height / 2) * 0.28,
              ),
            );
          },
          options,
        );
        link.addEventListener("pointerleave", reset, options);
        link.addEventListener("pointercancel", reset, options);
        link.addEventListener("blur", reset, options);
      });
    return () => events.abort();
  });
  return () => {
    events.abort();
    resize.disconnect();
    schedule.cancel();
  };
}
