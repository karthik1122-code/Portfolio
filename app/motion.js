import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
// Scroll position is native. GSAP only animates content inside the document.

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

export function choreograph(root, active, go, reduced) {
  gsap.registerPlugin(ScrollTrigger, SplitText);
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
        .timeline({ defaults: { ease: "power3.inOut" } })
        .fromTo(
          veil,
          { yPercent: 110, visibility: "visible" },
          { yPercent: 0, duration: 0.42 },
        )
        .fromTo(
          title,
          { yPercent: 75, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.27 },
          0.18,
        )
        .fromTo(
          veil.querySelector("svg"),
          { rotation: -135 },
          { rotation: 90, duration: 0.75 },
          0.07,
        )
        .call(
          () => panels[i]?.scrollIntoView({ behavior: "instant" }),
          [],
          0.48,
        )
        .to(veil, { yPercent: -110, duration: 0.5 }, 0.56)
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
    const media = gsap.matchMedia();
    galleryMotion(root, media);
    media.add("(min-width: 760px)", () => {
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
              duration: 0.22,
            },
            start,
          )
          .from(
            panel.querySelector(".tiles strong"),
            {
              scale: 0.68,
              opacity: 0,
              duration: 0.45,
              ease: "power2.out",
            },
            start + 0.42,
          )
          .from(
            panel.querySelectorAll(".tiles span"),
            {
              yPercent: 30,
              rotationX: -65,
              opacity: 0,
              duration: 0.3,
              stagger: { amount: 0.28, from: "center" },
              ease: "power2.out",
            },
            start + 0.41,
          );
      });
    });
    const enter = (trigger) =>
      gsap.timeline({
        defaults: { duration: 0.72, ease: "power3.out" },
        scrollTrigger: {
          trigger,
          start: "top 94%",
          toggleActions: "play none none none",
        },
      });
    for (const project of root.querySelectorAll(".print")) {
      const title = SplitText.create(project.querySelector(":scope > span"), {
        type: "chars",
        tag: "span",
        charsClass: "project-letter",
        aria: "none",
      });
      enter(project)
        .from(project.querySelector(".cover"), {
          clipPath: "inset(96% 0 0 0)",
          duration: 0.92,
          ease: "power4.inOut",
        })
        .from(
          project.querySelector(".scene"),
          { scale: 1.15, duration: 1.15 },
          0,
        )
        .from(
          title.chars,
          { yPercent: 55, opacity: 0, stagger: 0.026, duration: 0.48 },
          0.35,
        )
        .from(
          project.querySelector("small:last-child"),
          { opacity: 0, y: 8 },
          0.5,
        );
    }
    for (const row of root.querySelectorAll(
      ".record, .skill-line, .experiment",
    )) {
      enter(row)
        .fromTo(row, { "--draw": 0 }, { "--draw": 1, duration: 0.86 })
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
        duration: 0.28,
        stagger: { amount: 0.42 },
      });
    }
    for (const link of root.querySelectorAll(".skill-line")) {
      enter(link).from(link.querySelector("small"), {
        x: -16,
        duration: 0.58,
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
      defaults: { duration: 1, ease: "power2.inOut" },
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
    gsap.from(".bio .word", {
      opacity: 0.22,
      stagger: 0.055,
      ease: "none",
      scrollTrigger: {
        trigger: ".bio",
        start: "top 78%",
        end: "bottom 68%",
        scrub: 0.25,
      },
    });
    for (const block of root.querySelectorAll(
      ".comparison, .terminal .education",
    )) {
      gsap.from(block, {
        y: 25,
        opacity: 0.12,
        duration: 0.74,
        ease: "power3.out",
        scrollTrigger: {
          trigger: block,
          start: "top 98%",
          toggleActions: "play none none none",
        },
      });
    }
    media.add("(max-width:759px)", () => {
      for (const tile of root.querySelectorAll(".tiles")) {
        gsap.from(tile.children, {
          scale: 0.62,
          opacity: 0,
          stagger: 0.055,
          duration: 0.6,
          ease: "power3.out",
          scrollTrigger: {
            trigger: tile,
            start: "top 87%",
            toggleActions: "play none none none",
          },
        });
      }
    });
    const orbit = gsap.timeline({
      defaults: { ease: "sine.inOut" },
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
      duration: 0.65,
      stagger: 0.09,
      ease: "power3.out",
    });
    for (const section of panels.slice(1)) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section.querySelector("h2"),
          start: "top 93%",
          toggleActions: "play none none none",
        },
      });
      tl.from(section.querySelector(".mask b"), {
        yPercent: 103,
        duration: 0.72,
        ease: "power4.out",
      });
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
        { y: 0, color: "#2536f6", duration: 0.07 },
        i * 0.105,
      );
    });
    return () => {
      stopFooter();
      stopArchive();
    };
  }, root);
  return () => {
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
    { yPercent: 36, scale: 0.75, duration: 0.85, ease: "power2.out" },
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
          ease: "power2.inOut",
        },
        0,
      )
      .from(
        print.querySelectorAll("span,small"),
        { opacity: 0, y: 12, duration: 0.28, stagger: 0.05 },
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
  media.add("(hover:hover) and (pointer:fine) and (min-width:760px)", () => {
    const sheet = root.querySelector(".skills .sheet");
    const preview = sheet.querySelector(".skill-preview");
    const reel = preview.firstElementChild;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const moveX = gsap.quickTo(preview, "x", {
      duration: 0.42,
      ease: "power3.out",
    });
    const moveY = gsap.quickTo(preview, "y", {
      duration: 0.42,
      ease: "power3.out",
    });
    const tilt = gsap.quickTo(preview, "rotation", {
      duration: 0.36,
      ease: "power3.out",
    });
    const reveal = gsap.fromTo(
      preview,
      { scale: 0.38, autoAlpha: 0 },
      {
        scale: 1,
        autoAlpha: 1,
        paused: true,
        duration: 0.32,
        ease: "power3.out",
      },
    );
    let current = -1;
    const hide = () => {
      current = -1;
      reveal.reverse();
    };
    sheet.querySelectorAll(".skill-line").forEach((row, i) => {
      function track(event) {
        const bounds = sheet.getBoundingClientRect();
        const x = gsap.utils.clamp(
          0,
          bounds.width - preview.offsetWidth,
          event.clientX - bounds.left - preview.offsetWidth / 2,
        );
        const line = row.getBoundingClientRect();
        const y =
          (line.top > preview.offsetHeight + 18
            ? line.top - preview.offsetHeight - 14
            : line.bottom + 14) - bounds.top;
        if (current === -1) {
          gsap.set(preview, { x, y });
          gsap.set(reel, { yPercent: -100 * i });
        }
        if (i !== current) {
          gsap.to(reel, {
            yPercent: -100 * i,
            duration: 0.48,
            ease: "power3.inOut",
            overwrite: true,
          });
          reveal.play();
          current = i;
        }
        moveX(x);
        moveY(y);
        tilt(gsap.utils.clamp(-8, 8, event.movementX * 0.5));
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
    fill.progress(gsap.utils.clamp(0, 1, (start - rect.top) / (start - end)));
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
  media.add("(hover:hover) and (pointer:fine) and (min-width:760px)", () => {
    const events = new AbortController();
    footer
      .querySelectorAll(".address button,.footerlinks a,.footerlinks button")
      .forEach((link) => {
        const x = gsap.quickTo(link, "x", {
          duration: 0.38,
          ease: "power3.out",
        });
        const y = gsap.quickTo(link, "y", {
          duration: 0.38,
          ease: "power3.out",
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
