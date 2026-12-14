import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
// Scroll position is native. GSAP only animates content inside the document.
export function choreograph(root, signals, active, go, reduced) {
  gsap.registerPlugin(ScrollTrigger);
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
    if (veil) gsap.set(veil, { clipPath: "inset(0 0 100% 0)" });
    if (!immediate && !reduced && Math.abs(i - previous) > 1 && i >= 3) {
      transition = gsap
        .timeline()
        .fromTo(
          veil,
          { clipPath: "inset(100% 0 0 0)" },
          {
            clipPath: "inset(0% 0 0 0)",
            duration: 0.32,
            ease: "power3.inOut",
          },
        )
        .call(() => panels[i]?.scrollIntoView({ behavior: "instant" }))
        .to(veil, {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.46,
          ease: "power3.inOut",
        });
      return;
    }
    panels[i]?.scrollIntoView({
      behavior: reduced || immediate ? "instant" : "smooth",
      block: "start",
    });
  };
  current();
  window.addEventListener("scroll", current, { passive: true });
  window.addEventListener("resize", current);
  const ctx = gsap.context(() => {
    if (reduced) return;
    const media = gsap.matchMedia();
    media.add("(min-width: 760px)", () => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".journey",
            start: "top top",
            end: "bottom bottom",
            scrub: 0.35,
          },
        })
        .to(".strip", { xPercent: -75, ease: "none" }, 0)
        .to(".strip>b", { x: "365vw", rotation: 720, ease: "none" }, 0);
    });
    for (const plate of root.querySelectorAll(".print .plate")) {
      gsap.from(plate, {
        clipPath: "inset(85% 0 0)",
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: plate, start: "top 96%", once: true },
      });
    }
    // Paired tweens transfer one preview's height to the next, keeping
    // the archive height constant while scrolling in either direction.
    const items = Array.from(root.querySelectorAll(".more > :is(a,button)"));
    const archive = gsap.timeline({
      defaults: { duration: 1, ease: "power2.inOut" },
      scrollTrigger: {
        trigger: ".more",
        start: "top 34%",
        end: "bottom 70%",
        scrub: 0.28,
        invalidateOnRefresh: true,
      },
    });
    const height = () => items[0].clientWidth / 1.5;
    items.forEach((item, i) => {
      const preview = item.firstElementChild;
      const title = item.lastElementChild;
      if (i) {
        archive
          .fromTo(preview, { height: 0 }, { height }, i - 1)
          .fromTo(
            title,
            { opacity: 0.46, scale: 0.64 },
            { opacity: 1, scale: 1 },
            i - 1,
          );
      }
      if (i < items.length - 1) {
        archive
          .to(preview, { height: 0 }, i)
          .to(title, { opacity: 0.46, scale: 0.64 }, i);
      }
    });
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
      ".collection, .comparison, .experiment, .record, .skill-line, .terminal .education",
    )) {
      gsap.from(block, {
        y: 25,
        opacity: 0.12,
        duration: 0.74,
        ease: "power3.out",
        scrollTrigger: { trigger: block, start: "top 98%", once: true },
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
          scrollTrigger: { trigger: tile, start: "top 87%", once: true },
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
      .to(signals.current, {
        angle: 0.48,
        depth: 0.4,
        distance: 4.45,
        duration: 0.44,
      })
      .to(signals.current, {
        angle: 1.38,
        depth: 0.88,
        distance: 6.1,
        duration: 0.56,
      })
      .to(".signal h1 .mask:first-child", { xPercent: -12, duration: 0.8 }, 0)
      .to(".signal h1 .mask:last-child", { xPercent: 9, duration: 0.8 }, 0)
      .to(".signal h1", { yPercent: -12, opacity: 0, duration: 0.48 }, 0.22);
    gsap.from(".terminal .address, .terminal .footerlinks", {
      scrollTrigger: { trigger: ".terminal", start: "top 80%", once: true },
      y: 24,
      opacity: 0,
      duration: 0.65,
      stagger: 0.09,
      ease: "power3.out",
    });
    for (const section of panels.slice(1)) {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: section, start: "top 89%", once: true },
      });
      tl.from(section.querySelector(".mask b"), {
        yPercent: 103,
        duration: 0.72,
        ease: "power4.out",
      });
    }
    gsap.from(".signature .ink", {
      clipPath: "inset(100% 0 0 0)",
      ease: "none",
      scrollTrigger: {
        trigger: ".signature",
        start: "top 98%",
        end: "bottom 92%",
        scrub: true,
      },
    });
    gsap.to(".matrix .dial", {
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
        { y: 0, color: "#8398ff", duration: 0.07 },
        i * 0.105,
      );
    });
  }, root);
  return () => {
    transition?.kill();
    ctx.revert();
    go.current = null;
    window.removeEventListener("scroll", current);
    window.removeEventListener("resize", current);
  };
}
export function cursorMotion(input, quiet) {
  if (quiet) return;
  const s = input.current;
  let prev;
  function move(e) {
    const { clientX: px, clientY: py, timeStamp: t } = e;
    const k = 3.9 / Math.min(innerWidth, innerHeight);
    s.position.set((px - innerWidth * 0.5) * k, (innerHeight * 0.5 - py) * k);
    if (prev)
      s.speed = Math.max(
        s.speed,
        Math.min(
          1,
          (0.7 * Math.hypot(px - prev.x, py - prev.y)) /
            Math.max(5, t - prev.t),
        ),
      );
    prev = { x: px, y: py, t };
  }
  function reset() {
    prev = null;
    s.position.set(0, 0);
    s.speed = 0;
  }
  window.addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", reset);

  return () => {
    window.removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", reset);

    reset();
  };
}
