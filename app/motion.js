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
  const tick = (time) => lenis.raf(time * 1000);
  if (lenis) {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
  }
  let last = -1;
  function select(index) {
    if (last === index) return;
    last = index;
    state.preview = null;
    panels.forEach((el, i) => {
      el.inert = index !== i;
    });
    active(index);
  }
  const initialY = window.scrollY;
  const ctx = gsap.context(() => {
    const sequence = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: root,
        pin: true,
        start: "top top",
        end: () => "+=" + innerHeight * 4.8,
        scrub: reduced ? true : 0.42,
        invalidateOnRefresh: true,
      },
      onUpdate() {
        select(Math.min(3, Math.round(this.time())));
      },
    });
    select(0);
    const stops = [
      { angle: 0, distance: 5.3, shift: -0.18 },
      { angle: 1.68, distance: 2.72, shift: 0.36 },
      { angle: 3.9, distance: 6.7, shift: -0.26 },
      { angle: 5.7, distance: 4.3, shift: 0 },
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
      const span = reduced ? 0.001 : 0.26;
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
    sequence.to({ hold: 0 }, { hold: 1, duration: 0.18 }, 3);
    if (!reduced) {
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
        2.58,
      );
    }
    go.current = (index, immediate = false) => {
      const st = sequence.scrollTrigger;
      const position =
        st.start +
        (st.end - st.start) * (index === 3 ? 1 : index / sequence.duration());
      if (lenis) lenis.scrollTo(position, { duration: 1.04, immediate });
      else window.scrollTo({ top: position, behavior: "instant" });
    };
  }, root);
  if (initialY) window.scrollTo({ top: initialY, behavior: "instant" });
  return () => {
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
    const bounds = e.target
      .closest("a,button,summary")
      ?.getBoundingClientRect();
    tx = px;
    ty = py;
    scale = bounds ? 2.1 : 1;
    if (bounds && bounds.width < 230) {
      tx += (bounds.left + bounds.width / 2 - px) * 0.32;
      ty += (bounds.top + bounds.height / 2 - py) * 0.32;
    }
  }
  function step(_, ms) {
    if (!prev) return;
    const dt = Math.min(0.032, ms / 1000);
    vx += (650 * (tx - x) - 38 * vx) * dt;
    vy += (650 * (ty - y) - 38 * vy) * dt;
    x += vx * dt;
    y += vy * dt;
    cursor.style.transform =
      "translate3d(" + x + "px," + y + "px,0) scale(" + scale + ")";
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
