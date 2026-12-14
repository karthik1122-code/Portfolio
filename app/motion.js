import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
// Scroll position is native. GSAP only animates content inside the document.
export function choreograph(root, signals, active, go, reduced) {
  gsap.registerPlugin(ScrollTrigger);
  const panels = Array.from(root.querySelectorAll(".chapter"));
  const current = () => {
    const line = innerHeight * 0.42;
    let selected = 0;
    panels.forEach((el, i) => {
      if (el.getBoundingClientRect().top <= line) selected = i;
    });
    active(selected);
  };
  go.current = (i, immediate = false) => {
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
      const rows = section.querySelectorAll(
        ".skill-line strong,.record strong,.experiment > a",
      );
      if (rows.length)
        tl.from(
          rows,
          {
            opacity: 0,
            y: 10,
            stagger: 0.044,
            duration: 0.4,
            ease: "power2.out",
          },
          0.12,
        );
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
      rotation: 135,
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
        { y: 0, color: "#2536F6", duration: 0.07 },
        i * 0.105,
      );
    });
  }, root);
  return () => {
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
