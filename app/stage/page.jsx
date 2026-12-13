"use client";
import { Component, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Vector2 } from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import styles from "./stage.module.css";

const Engine = dynamic(() => import("./Engine"), { ssr: false });
class GraphicsBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p role="status">
        This scene needs WebGL 2. Enable hardware acceleration to view it.
      </p>
    ) : (
      this.props.children
    );
  }
}

export default function Stage() {
  const input = useRef({ position: new Vector2(), speed: 0 });
  const telemetry = useRef(null);
  const [paused, setPaused] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function motion() {
      setReduced(media.matches);
      setPaused(media.matches);
    }
    function visibility() {
      setHidden(document.hidden);
    }
    motion();
    visibility();
    media.addEventListener("change", motion);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      media.removeEventListener("change", motion);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (reduced || paused || hidden) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ autoRaf: false, duration: 1.12 });
    const tick = (seconds) => lenis.raf(seconds * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reduced, paused, hidden]);
  useEffect(() => {
    let previous;
    const move = (e) => {
      const { clientX: x, clientY: y, timeStamp: t } = e;
      const scale = 3.9 / Math.min(innerWidth, innerHeight);
      telemetry.current.textContent =
        "X " +
        Math.round(x).toString().padStart(4, "0") +
        "   Y " +
        Math.round(y).toString().padStart(4, "0");
      if (!paused) {
        const state = input.current;
        state.position.set(
          (x - innerWidth * 0.5) * scale,
          (innerHeight * 0.5 - y) * scale,
        );
        if (previous) {
          const velocity =
            Math.hypot(x - previous.x, y - previous.y) /
            Math.max(4, t - previous.t);
          state.speed = Math.max(state.speed, Math.min(1, velocity * 0.6));
        }
      }
      previous = { x, y, t };
    };
    const reset = () => {
      previous = null;
      input.current.position.set(0, 0);
      input.current.speed = 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    window.addEventListener("pointercancel", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
      window.removeEventListener("pointercancel", reset);
      reset();
    };
  }, [paused]);
  return (
    <div className={styles.stage}>
      <div
        className={styles.canvas}
        role="img"
        aria-label="A folded chrome and amber glass sculpture ripples with pointer movement."
      >
        <GraphicsBoundary>
          <Engine input={input} still={paused || hidden} />
        </GraphicsBoundary>
      </div>
      <div className={styles.grain} aria-hidden="true" />
      <div className={styles.identity}>Karthik Uppari</div>
      <div className={styles.coords} ref={telemetry} aria-hidden="true">
        X 0000 Y 0000
      </div>
      <div className={styles.mode}>
        <i />
        {paused ? "Still" : "Real time"}
      </div>
      <button className={styles.control} onClick={() => setPaused(!paused)}>
        {paused ? "Play motion" : "Pause motion"}
      </button>
    </div>
  );
}
