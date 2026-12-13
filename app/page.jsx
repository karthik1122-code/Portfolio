"use client";
import { Component, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Vector2 } from "three";
import gsap from "gsap";
import "lenis/dist/lenis.css";
import { choreograph, cursorMotion } from "./motion";
import { projects, details } from "./projects";
import Study from "./Study";
import { mount } from "./play";

const Engine = dynamic(() => import("./stage/Engine"), { ssr: false });
const names = [
  "The Signal",
  "The Architecture",
  "The Artifacts",
  "The Terminal",
];
const email = "upparikarthik505@gmail.com";
const order = [2, 3, 1, 0, 4];

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.ready();
  }
  render() {
    return this.state.failed ? (
      <div className="fallback" />
    ) : (
      this.props.children
    );
  }
}

function Playground({ close }) {
  const modal = useRef(null),
    lab = useRef(null);
  useEffect(() => {
    const dialog = modal.current;
    mount(lab.current);
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={modal}
      onCancel={close}
      aria-label="Retrieval playground"
      data-lenis-prevent
    >
      <button className="close" onClick={close}>
        Close ×
      </button>
      <h2>Try retrieval</h2>
      <div ref={lab} className="lab" />
      <div className="links">
        <a href="/studies/evalkit-report.html">evalkit report ↗</a>
        <a href="https://github.com/karthik1122-code/tinygpt">TinyGPT ↗</a>
      </div>
    </dialog>
  );
}

export default function Home() {
  const input = useRef({
    position: new Vector2(),
    speed: 0,
    depth: 0,
    preview: null,
  });
  const world = useRef(),
    go = useRef(),
    coords = useRef(),
    cursor = useRef(),
    loader = useRef(),
    number = useRef(),
    localTime = useRef();
  const [index, setIndex] = useState(0),
    [opened, setOpened] = useState(null),
    [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(null),
    [painted, setPainted] = useState(false),
    [font, setFont] = useState(false),
    [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState("Copy email"),
    [hidden, setHidden] = useState(false);
  const quiet = reduced || paused;
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(media.matches);
    const visibility = () => setHidden(document.hidden);
    change();
    visibility();
    media.addEventListener("change", change);
    document.addEventListener("visibilitychange", visibility);
    document.fonts.ready.then(() => setFont(true));
    if (!window.WebGL2RenderingContext) setPainted(true);
    const timeout = setTimeout(() => {
      setPainted(true);
      setFont(true);
    }, 7000);
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const clock = () => {
      localTime.current.textContent = time.format(new Date()) + " IST";
    };
    clock();
    const timer = setInterval(clock, 1000);
    return () => {
      clearTimeout(timeout);
      clearInterval(timer);
      media.removeEventListener("change", change);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (reduced === null || loaded) return;
    const percent = 20 + (font ? 25 : 0) + (painted ? 55 : 0);
    const progress = { value: Number(number.current.textContent) };
    const tl = gsap.timeline();
    tl.to(progress, {
      value: percent,
      duration: reduced ? 0 : 0.55,
      ease: "power2.out",
      onUpdate: () => {
        number.current.textContent = String(
          Math.floor(progress.value),
        ).padStart(3, "0");
      },
    });
    if (percent === 100) {
      tl.to(loader.current, {
        yPercent: -101,
        duration: reduced ? 0 : 0.72,
        ease: "power4.inOut",
        onComplete: () => setLoaded(true),
      });
      if (!reduced)
        tl.from(
          ".signal .mask b",
          { yPercent: 114, stagger: 0.11, duration: 1.05, ease: "power4.out" },
          "<.24",
        );
    }
    return () => tl.kill();
  }, [font, painted, reduced]);
  useEffect(() => {
    if (reduced === null) return;
    return choreograph(world.current, input, setIndex, go, quiet);
  }, [reduced, paused]);
  useEffect(
    () =>
      cursorMotion(
        input,
        coords.current,
        cursor.current,
        quiet || opened !== null,
      ),
    [quiet, opened],
  );
  useEffect(() => {
    if (!loaded) return;
    const hash = () => {
      const key = location.hash.slice(1);
      const id = projects.findIndex((p) => p.slug === key);
      if (id >= 0) {
        go.current?.(2, true);
        setOpened(id);
      } else if (["ml", "evalkit", "tinygpt", "play"].includes(key)) {
        go.current?.(2, true);
        setOpened("lab");
      } else if (key) {
        const chapter = ["origin", "method", "work", "contact"].indexOf(key);
        if (chapter >= 0) go.current?.(chapter);
      }
    };
    hash();
    window.addEventListener("hashchange", hash);
    return () => window.removeEventListener("hashchange", hash);
  }, [loaded]);
  useEffect(() => {
    const keys = (e) => {
      if (opened !== null || e.metaKey || e.altKey || e.ctrlKey) return;
      const directions = { ArrowRight: 1, ArrowLeft: -1 };
      if (directions[e.key])
        go.current?.(Math.max(0, Math.min(3, index + directions[e.key])));
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [index, opened]);
  function open(id) {
    input.current.preview = null;
    history.replaceState(
      null,
      "",
      id === "lab" ? "#play" : "#" + projects[id].slug,
    );
    setOpened(id);
  }
  function close() {
    setOpened(null);
    history.replaceState(null, "", "#work");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied("Copied ✓");
    } catch {
      setCopied("Select the address to copy");
    }
  }
  return (
    <>
      <div className="space" data-view={index} aria-hidden="true">
        <Boundary ready={() => setPainted(true)}>
          <Engine
            gallery
            input={input}
            still={quiet || hidden || opened !== null}
            onReady={() => setPainted(true)}
          />
        </Boundary>
      </div>
      <div className="grain" />
      <div ref={loader} className="loader" aria-hidden="true">
        <span>
          <b ref={number}>000</b>%
        </span>
      </div>
      <div className="cursor" ref={cursor} />
      <div className="edge north">
        <button
          className="symbol"
          onClick={() => go.current?.(0)}
          aria-label="Return to the Signal"
        >
          KU<em>.</em>
        </button>
        <span ref={coords} className="coords">
          X 0000 Y 0000
        </span>
        <button
          className="sound"
          onClick={() => setPaused(!paused)}
          disabled={!!reduced}
        >
          {reduced
            ? "Reduced motion"
            : paused
              ? "Play motion"
              : "Ⅱ Pause motion"}
        </button>
      </div>
      <div className="edge south">
        <span className="chapter-name">
          0{index + 1} &nbsp; / &nbsp; {names[index]}
        </span>
        <div className="rail" role="group" aria-label="Jump to chapter">
          {names.map((title, i) => (
            <button
              key={title}
              aria-current={index === i ? "step" : undefined}
              aria-label={title}
              onClick={() => go.current?.(i)}
            >
              <i />
            </button>
          ))}
        </div>
        <span ref={localTime} />
      </div>
      <main ref={world} className="world">
        <div className="chapter signal">
          <div className="intro">
            <small>
              <i /> AI &amp; systems engineer
            </small>
            <h1 aria-label="Karthik Uppari">
              <span className="mask">
                <b>Karthik</b>
              </span>
              <span className="mask">
                <b>
                  Uppari<em>.</em>
                </b>
              </span>
            </h1>
          </div>
          <div className="lead">
            <p>I build retrieval systems and test how AI agents behave.</p>
            <button onClick={() => go.current?.(1)}>Scroll to explore ↓</button>
          </div>
        </div>
        <div className="chapter architecture">
          <div className="manifesto">
            <small>Hyderabad, India · NIAT</small>
            <h2 className="mask">
              <b>
                Inside a request<em>.</em>
              </b>
            </h2>
            <p className="statement">
              I trace an answer back to its source. I measure what retrieval
              missed. Before an agent acts, I check what it can change.
            </p>
            <p>
              At T-Works, I wired sensors to a model for smart street lights.
              Today I study AI and machine learning at NIAT and build software
              around the same question. What happens when the input is messy?
            </p>
            <div className="links">
              <a href="/assets/Karthik_Uppari_Resume.pdf">Résumé ↗</a>
              <button onClick={() => go.current?.(2)}>See the builds ↓</button>
            </div>
          </div>
        </div>
        <div className="chapter artifacts">
          <div className="catalog">
            <h2 className="mask">
              <b>
                Selected work<em>.</em>
              </b>
            </h2>
            <div
              className="list"
              onMouseLeave={() => (input.current.preview = null)}
            >
              {order.map((id, i) => (
                <button
                  key={id}
                  className="artifact"
                  onMouseEnter={() => (input.current.preview = id)}
                  onFocus={() => (input.current.preview = id)}
                  onBlur={() => (input.current.preview = null)}
                  onClick={() => open(id)}
                >
                  <small>0{i + 1}</small>
                  <span>{projects[id].name}</span>
                  <small>{details[id].kind}</small>
                  <em>↗</em>
                </button>
              ))}
            </div>
            <div className="links">
              <button onClick={() => open("lab")}>
                Retrieval playground ↗
              </button>
              <a href="/studies/evalkit-report.html">evalkit ↗</a>
              <a href="https://github.com/karthik1122-code/tinygpt">
                TinyGPT ↗
              </a>
            </div>
          </div>
        </div>
        <div className="chapter terminal">
          <small>
            <i /> Available for internships
          </small>
          <h2 className="mask">
            <b>
              Let’s talk<em>.</em>
            </b>
          </h2>
          <div className="address">
            <a href={"mailto:" + email}>{email}</a>
            <button onClick={copy} aria-live="polite">
              {copied}
            </button>
          </div>
          <div className="links">
            <a href="https://github.com/karthik1122-code">GitHub ↗</a>
            <a href="https://linkedin.com/in/karthik-uppari-4005a7373">
              LinkedIn ↗
            </a>
            <a href="/assets/Karthik_Uppari_Resume.pdf">Résumé ↗</a>
          </div>
        </div>
      </main>
      {opened === "lab" ? (
        <Playground close={close} />
      ) : opened !== null ? (
        <Study id={opened} close={close} />
      ) : null}
    </>
  );
}
