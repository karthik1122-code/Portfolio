"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * Smooth scrolling.
 *
 * Three of the four portfolios this site is calibrated against run Lenis -
 * rekhchandsahu.com, vaibhaverma.netlify.app - and the fourth uses CSS
 * smooth scrolling. The weight their pages have under the hand is largely
 * this, not their animation.
 *
 * It rides the existing gsap.ticker rather than opening a second rAF loop,
 * and lagSmoothing is off so a long frame does not make the page jump.
 *
 * Skipped entirely under prefers-reduced-motion: smoothing is exactly the
 * kind of motion that setting asks us not to add, and native scrolling is
 * then correct.
 */
export function Smooth() {
  useGSAP(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    const raf = (time) => lenis.raf(time * 1000);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, []);

  return null;
}
