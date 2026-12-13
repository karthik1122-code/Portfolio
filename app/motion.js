import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

export function choreograph(root, signals, active, go, reduced) {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const panels = Array.from(root.querySelectorAll(".chapter"));
  const state = signals.current;
  const lenis = reduced
    ? null
    : new Lenis({ autoRaf: false, duration: 1.04, allowNestedScroll: true });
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
    state.preview = null;
    panels.forEach((el, i) => {
      el.inert = index !== i;
    });
    active(index);
  }
  const frame = root.parentElement;
  const initialY = window.scrollY;
  // Native scrolling remains available while the pinned animation is paused.
  if (reduced) {
    const h = () => innerHeight * 1.4;
    root.style.position = "sticky";
    root.style.top = "0";
    document.body.style.height = "660vh";
    const show = (i) => {
      panels.forEach((panel, n) => {
        panel.style.visibility = i === n ? "visible" : "hidden";
      });
      frame.style.setProperty("--progress", i / 4);
      select(i);
    };
    const sync = () =>
      show(Math.max(0, Math.min(4, Math.round(window.scrollY / h()))));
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
        end: () => "+=" + innerHeight * 10.45,
        scrub: reduced ? true : 0.42,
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
        select(Math.min(4, Math.round(this.time())));
      },
    });
    select(0);
    const stops = [
      { angle: 0, distance: 5.3, shift: -0.18 },
      { angle: 1.68, distance: 2.72, shift: 0.36 },
      { angle: 3.9, distance: 6.7, shift: -0.26 },
      { angle: 5.3, distance: 5.65, shift: 0.286 },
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
        at - span,
      );
      sequence.fromTo(
        panel,
        { autoAlpha: 0, yPercent: reduced ? 0 : 5 },
        { autoAlpha: 1, yPercent: 0, duration: span },
        at,
      );
      if (!reduced) {
        sequence.fromTo(
          panel.querySelectorAll(".mask > b"),
          { yPercent: 112 },
          { yPercent: 0, stagger: 0.045, duration: 0.26, ease: "power3.out" },
          at,
        );
      }
    });
    sequence.to({ hold: 0 }, { hold: 1, duration: 0.18 }, 4);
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
        ".artifact",
        { opacity: 0, x: -44 },
        { opacity: 1, x: 0, duration: 0.17, stagger: 0.034 },
        1.58,
      );
      sequence.fromTo(
        ".terminal h2",
        { xPercent: -5 },
        { xPercent: 0, duration: 0.48 },
        3.58,
      );
    }
    ScrollTrigger.refresh();
    go.current = (index, immediate = false) => {
      const st = sequence.scrollTrigger;
      const position =
        st.start +
        (st.end - st.start) * (index === 4 ? 1 : index / sequence.duration());
      if (lenis)
        lenis.scrollTo(position, { duration: 1.04, immediate, force: true });
      else window.scrollTo({ top: position, behavior: "instant" });
      if (immediate) {
        st.update();
        st.getTween()?.progress(1);
        sequence.time(index === 4 ? 4.18 : index);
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

export function cursorMotion(input, coords, cursor, quiet) {
  const s = input.current;
  let prev,
    tx = 0,
    ty = 0,
    x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    scale = 1;
  function move(e) {
    const { clientX: px, clientY: py, timeStamp: t } = e;
    coords.textContent =
      "X " +
      String(Math.round(px)).padStart(4, "0") +
      "   Y " +
      String(Math.round(py)).padStart(4, "0");
    if (quiet) return;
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
    else {
      x = px;
      y = py;
    }
    prev = { x: px, y: py, t };
    if (e.pointerType !== "mouse") return;
    cursor.style.opacity = "1";
    const target = e.target.closest("a,button,summary");
    cursor.dataset.action = target?.matches(".drag")
      ? "Drag"
      : target?.matches(".artifact")
        ? "View"
        : target?.matches("a")
          ? "Open"
          : target
            ? "Exec"
            : "";
    const bounds = e.target
      .closest("a,button,summary")
      ?.getBoundingClientRect();
    tx = px;
    ty = py;
    scale = bounds ? 1.35 : 1;
    if (bounds && bounds.width < 230) {
      tx += (bounds.left + bounds.width / 2 - px) * 0.32;
      ty += (bounds.top + bounds.height / 2 - py) * 0.32;
    }
  }
  function step(_, ms) {
    if (!prev) return;
    const dt = Math.min(0.032, ms / 1000);
    const steps = Math.max(1, Math.ceil(dt * 120)),
      h = dt / steps;
    for (let i = 0; i < steps; i++) {
      vx += (650 * (tx - x) - 38 * vx) * h;
      vy += (650 * (ty - y) - 38 * vy) * h;
      x += vx * h;
      y += vy * h;
    }
    const angle = Math.atan2(vy, vx);
    const stretch = 1 + Math.min(0.75, Math.hypot(vx, vy) * 0.00022);
    cursor.style.transform =
      "translate3d(" + x + "px," + y + "px,0) scale(" + scale + ")";
    cursor.style.setProperty("--angle", angle + "rad");
    cursor.style.setProperty("--stretch", String(stretch));
  }
  function reset() {
    prev = null;
    s.position.set(0, 0);
    s.speed = 0;
    cursor.style.opacity = "0";
    vx = vy = 0;
  }
  window.addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", reset);
  if (!quiet) gsap.ticker.add(step);
  return () => {
    window.removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", reset);
    gsap.ticker.remove(step);
    reset();
  };
}
