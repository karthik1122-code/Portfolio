import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

export function choreograph(root, signals, active, go, reduced) {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const panels = Array.from(root.querySelectorAll(".chapter"));
  const endIndex = panels.length - 1;
  const state = signals.current;
  const lenis = reduced
    ? null
    : new Lenis({ autoRaf: false, duration: 0.82, allowNestedScroll: true });
  const tick = (time) => {
    if (!document.hidden) lenis.raf(time * 1000);
  };
  if (lenis) {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick, false, true);
  }
  let disposed = false,
    last = -1;
  function select(index) {
    if (disposed || last === index) return;
    last = index;

    panels.forEach((el, i) => {
      el.inert = index !== i;
    });
    active(index);
  }
  const frame = root.parentElement;
  const initialY = window.scrollY;
  // Native scrolling remains available in reduced-motion mode.
  if (reduced) {
    const h = () => innerHeight * 1.4;
    root.style.position = "sticky";
    root.style.top = "0";
    document.body.style.height = 100 + endIndex * 140 + "vh";
    const show = (i) => {
      panels.forEach((panel, n) => {
        panel.style.visibility = i === n ? "visible" : "hidden";
      });
      frame.style.setProperty("--progress", String(i / endIndex));
      select(i);
    };
    const sync = () =>
      show(Math.max(0, Math.min(endIndex, Math.round(window.scrollY / h()))));
    go.current = (i) => {
      window.scrollTo({ top: i * h(), behavior: "instant" });
      show(i);
    };
    window.addEventListener("scroll", sync, { passive: true });
    const resize = () => go.current?.(Math.max(0, last));
    window.addEventListener("resize", resize);
    window.scrollTo(0, initialY);
    sync();
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", resize);
      panels.forEach((panel) => panel.style.removeProperty("visibility"));
      root.style.removeProperty("position");
      root.style.removeProperty("top");
      document.body.style.removeProperty("height");
      go.current = null;
    };
  }
  const ctx = gsap.context(() => {
    const sequence = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: root,
        pin: true,
        start: "top top",
        end: () => "+=" + innerHeight * 8.35,
        scrub: 0.18,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          state.scrollSpeed = Math.min(
            1,
            Math.abs(self.getVelocity()) / (innerHeight * 2.4),
          );
        },
        onScrubComplete: () => {
          state.scrollSpeed = 0;
        },
      },
      onUpdate() {
        frame.style.setProperty("--progress", String(this.progress()));
        select(Math.min(endIndex, Math.round(this.time())));
      },
    });
    select(0);
    const stops = [
      { angle: 0, distance: 5.3, shift: -0.18 },
      { angle: 1.68, distance: 2.72, shift: 0.36 },
      { angle: 3.9, distance: 6.7, shift: -0.26 },
      { angle: 5.3, distance: 5.65, shift: 0.286 },
      { angle: 6.1, distance: 6, shift: 0 },
      { angle: 6.8, distance: 5, shift: 0 },
      { angle: 7.5, distance: 4.3, shift: 0 },
    ];
    Object.assign(state, stops[0], { depth: 0 });
    panels.forEach((panel, i) => {
      if (!i) return;
      const at = i - 0.5;
      sequence.to(
        state,
        { ...stops[i], depth: i, duration: 0.76, ease: "power2.inOut" },
        i - 0.88,
      );
      const span = 0.19;
      sequence.fromTo(
        panels[i - 1],
        { autoAlpha: 1, yPercent: 0 },
        {
          autoAlpha: 0,
          yPercent: reduced ? 0 : -6,
          immediateRender: false,
          duration: span,
        },
        at - span + 0.048,
      );
      sequence.fromTo(
        panel,
        { autoAlpha: 0, yPercent: reduced ? 0 : 5 },
        { autoAlpha: 1, yPercent: 0, duration: span },
        at - 0.048,
      );
      if (!reduced) {
        sequence.fromTo(
          panel.querySelectorAll(".mask > b"),
          { yPercent: 112 },
          { yPercent: 0, stagger: 0.045, duration: 0.26, ease: "power3.out" },
          at - 0.048,
        );
      }
    });
    sequence.to({ hold: 0 }, { hold: 1, duration: 0.18 }, endIndex);
    if (!reduced) {
      sequence.fromTo(
        ".trace circle",
        { attr: { cx: 5 } },
        { attr: { cx: 495 }, duration: 0.78 },
        0.61,
      );
      sequence.fromTo(
        ".trace span",
        { opacity: 0.7, scaleX: 0.94, transformOrigin: "left" },
        { opacity: 1, scaleX: 1, duration: 0.1, stagger: 0.1 },
        0.68,
      );
      const words = SplitText.create(".statement", {
        type: "words",
        aria: "auto",
      });
      sequence.fromTo(
        words.words,
        { opacity: 0.24 },
        { opacity: 1, duration: 0.07, stagger: 0.012 },
        0.68,
      );
      sequence.fromTo(
        ".artifact > span",
        { opacity: 0, clipPath: "inset(0 0 100% 0)" },
        {
          opacity: 1,
          clipPath: "inset(0 0 0% 0)",
          duration: 0.15,
          stagger: 0.022,
        },
        1.58,
      );
      sequence.fromTo(
        ".terminal h2",
        { xPercent: -5 },
        { xPercent: 0, duration: 0.48 },
        5.58,
      );
    }
    sequence.fromTo(
      ".terminal",
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 0.36, ease: "power2.inOut" },
      5.39,
    );
    sequence.fromTo(
      ".terminal h2 b",
      { color: "#050507" },
      { color: "#F4F3EE", duration: 0.23 },
      5.6,
    );
    sequence.from(
      ".experiment",
      { y: 28, opacity: 0, stagger: 0.055, duration: 0.21 },
      2.53,
    );
    sequence.fromTo(
      ".artifacts",
      { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", ease: "power3.inOut", duration: 0.31 },
      1.37,
    );
    sequence.fromTo(
      ".trace path",
      { strokeDasharray: 500, strokeDashoffset: 500 },
      { strokeDashoffset: 0, duration: 0.78 },
      0.61,
    );
    sequence.fromTo(state, { trace: 0 }, { trace: 1, duration: 0.78 }, 0.61);
    sequence.fromTo(
      ".answer",
      { opacity: 0.35, y: 10 },
      { opacity: 1, y: 0, duration: 0.21 },
      0.78,
    );
    for (const [selector, start] of [
      [".record", 3.56],
      [".skill-line", 4.56],
    ]) {
      sequence.fromTo(
        String(selector),
        { clipPath: "inset(0 0 100% 0)" },
        {
          clipPath: "inset(0 0 0% 0)",
          duration: 0.18,
          stagger: 0.032,
          ease: "power3.out",
        },
        start,
      );
    }
    ScrollTrigger.refresh();
    go.current = (index, immediate = false) => {
      const st = sequence.scrollTrigger;
      const position =
        st.start +
        (st.end - st.start) *
          (index === endIndex ? 1 : index / sequence.duration());
      if (lenis)
        lenis.scrollTo(position, { duration: 0.82, immediate, force: true });
      else window.scrollTo({ top: position, behavior: "instant" });
      if (immediate) {
        st.update();
        st.getTween()?.progress(1);
        sequence.time(index === endIndex ? sequence.duration() : index);
      }
    };
  }, root);
  if (initialY) window.scrollTo({ top: initialY, behavior: "instant" });
  return () => {
    disposed = true;
    ctx.revert();
    go.current = null;
    if (lenis) {
      gsap.ticker.remove(tick);
      lenis.destroy();
    }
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
