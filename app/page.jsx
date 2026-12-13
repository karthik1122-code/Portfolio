"use client";
import { Component, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Vector2 } from "three";
import gsap from "gsap";
import "lenis/dist/lenis.css";
import { choreograph, cursorMotion } from "./motion";
import { projects, details } from "./projects";
import Study from "./Study";
import { Directory, LabLinks, Sound, order } from "./Console";
import { mount } from "./play";

const Engine = dynamic(() => import("./stage/Engine"), { ssr: false });
const names = [
  "The Signal",
  "The Architecture",
  "The Artifacts",
  "The Laboratory",
  "The Terminal",
];
const groups = [order, [2, 0], [3]];
const email = "upparikarthik505@gmail.com";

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
    defaultId: 2,
    ids: order,
  });
  const world = useRef(null),
    go = useRef(null),
    coords = useRef(null),
    cursor = useRef(null),
    loader = useRef(null),
    number = useRef(null),
    localTime = useRef(null);
  const [index, setIndex] = useState(0),
    [opened, setOpened] = useState(null),
    [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(null),
    [painted, setPainted] = useState(false),
    [font, setFont] = useState(false),
    [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState("Copy email"),
    [hidden, setHidden] = useState(false);
  const [filter, setFilter] = useState(0);
  const [cover, setCover] = useState(order[0]);
  const drag = useRef(null);

  function choose(id) {
    input.current.defaultId = id;
    setCover(id);
  }
  function stepDeck(direction) {
    const ids = input.current.ids;
    choose(ids[(ids.indexOf(cover) + direction + ids.length) % ids.length]);
  }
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
        loader.current.style.setProperty(
          "--completion",
          String(progress.value / 100),
        );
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
      if (!reduced) {
        tl.from(
          ".signal .mask b",
          { yPercent: 114, stagger: 0.11, duration: 1.05, ease: "power4.out" },
          "<.24",
        );
        tl.from(
          ".lead",
          { y: 18, autoAlpha: 0, duration: 0.65, ease: "power3.out" },
          "<.32",
        );
      }
    }
    return () => {
      tl.kill();
    };
  }, [font, painted, reduced]);
  useEffect(() => {
    if (reduced === null) return;
    // Capture React's committed chapter before reverting the previous timeline.
    const previous = index;
    const cleanup = choreograph(world.current, input, setIndex, go, quiet);
    const restore = () => {
      if (previous) go.current?.(previous, true);
    };
    restore();
    const frame = requestAnimationFrame(restore);
    return () => {
      cancelAnimationFrame(frame);
      cleanup();
    };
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
      if (key === "tinygpt" || key === "evalkit") {
        location.replace("/labs/" + key + "/");
        return;
      }
      if (id >= 0) {
        go.current?.(2, true);
        setOpened(id);
      } else if (["ml", "play"].includes(key)) {
        go.current?.(2, true);
        setOpened("lab");
      } else if (key) {
        setOpened(null);
        const chapter = ["origin", "method", "work", "lab", "contact"].indexOf(
          key,
        );
        if (chapter >= 0) go.current?.(chapter, true);
      }
    };
    hash();
    window.addEventListener("hashchange", hash);
    return () => window.removeEventListener("hashchange", hash);
  }, [loaded]);
  useEffect(() => {
    const keys = (e) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        (opened === null || opened === "index")
      ) {
        e.preventDefault();
        setOpened(opened === null ? "index" : null);
        return;
      }
      if (opened !== null || e.metaKey || e.altKey || e.ctrlKey) return;
      const directions = { ArrowRight: 1, ArrowLeft: -1 };
      if (directions[e.key])
        go.current?.(Math.max(0, Math.min(4, index + directions[e.key])));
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
    history.replaceState(null, "", index === 3 ? "#lab" : "#work");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied("Copied ✓");
      window.setTimeout(() => setCopied("Copy email"), 2200);
    } catch {
      const node = document.querySelector(".address a");
      if (node) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const selection = getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setCopied("Copy unavailable");
    }
  }
  return (
    <>
      <div
        className="space"
        data-static={!!quiet}
        data-view={index}
        aria-hidden="true"
      >
        <Boundary ready={() => setPainted(true)}>
          <Engine
            gallery
            input={input}
            still={quiet || hidden || opened !== null}
            onReady={() => setPainted(true)}
          />
        </Boundary>
      </div>
      <div ref={loader} className="loader" aria-hidden="true">
        <small>KU &nbsp;/&nbsp; INITIALIZING</small>
        <i />
        <span>
          <b ref={number}>000</b>%
        </span>
      </div>
      <div className="cursor" aria-hidden="true" ref={cursor} />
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
        <div className="instruments">
          <button
            aria-label="Open project index"
            aria-keyshortcuts="Meta+k Control+k"
            title="Project index (⌘K or Ctrl+K)"
            onClick={() => setOpened("index")}
          >
            <em>Spatial</em> / Index
          </button>
          <button
            className="quick-copy"
            aria-label={copied}
            onClick={copy}
            aria-live="polite"
          >
            <span>{copied}</span>
            <b aria-hidden="true">{copied === "Copy email" ? "@" : "✓"}</b>
          </button>
          <Sound />
          <button
            className="sound"
            aria-pressed={paused}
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
      <div className="ruler" aria-hidden="true">
        <i />
      </div>
      <main ref={world} className="world">
        <div className="chapter signal">
          <div className="orbit" aria-hidden="true">
            <span>+</span>
            <span>+</span>
            <span>+</span>
            <span>+</span>
            <small>( Hyderabad, IN )</small>
          </div>
          <div className="intro">
            <small>
              <span className="frequency" aria-hidden="true">
                {[8, 14, 6, 10, 16, 8, 4].map((h, i) => (
                  <i key={i} style={{ height: h }} />
                ))}
              </span>
              AI &amp; systems engineer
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
            <div className="lead">
              <p>
                I build AI products and test them until the numbers hold up.
              </p>
              <button onClick={() => go.current?.(1)}>
                <span aria-hidden="true">↓</span> Scroll to explore
              </button>
            </div>
          </div>
        </div>
        <div className="chapter architecture">
          <div className="manifesto">
            <small>( Hyderabad, India · NIAT )</small>
            <h2 className="mask">
              <b>
                Inside a request<em>.</em>
              </b>
            </h2>
            <div className="trace" role="group" aria-label="Request pipeline">
              <svg
                aria-hidden="true"
                viewBox="0 0 500 12"
                preserveAspectRatio="none"
              >
                <path stroke="currentColor" d="M0 6 H500" />
                <circle r="5" cy="6" cx="0" fill="#2536F6" />
              </svg>
              <span>Input</span>
              <span>Parse</span>
              <span>
                Retrieval
                <br />
                BM25 + LSA
              </span>
              <span>Eval</span>
              <span>Dispatch</span>
            </div>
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
            <small className="kicker">( 01 — 05 ) Engineering studies</small>
            <h2 className="mask">
              <b>
                Selected work<em>.</em>
              </b>
            </h2>
            <div className="filters" role="group" aria-label="Filter projects">
              {["All", "Retrieval", "Security", "Lab ↗"].map((f, i) => (
                <button
                  key={f}
                  aria-pressed={i === filter}
                  onClick={() => {
                    if (i === 3) return go.current?.(3);
                    setFilter(i);
                    input.current.preview = null;
                    input.current.ids = groups[i];
                    choose(input.current.ids[0]);
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
            <div
              className="list"
              onMouseLeave={() => (input.current.preview = null)}
            >
              {order.map((id, i) => (
                <button
                  key={id}
                  hidden={!groups[filter].includes(id)}
                  data-front={id === cover}
                  className="artifact"
                  onMouseEnter={() => choose(id)}
                  onFocus={() => choose(id)}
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
              <button onClick={() => go.current?.(3)}>Explore the lab ↓</button>
              <button onClick={() => open("lab")}>
                Retrieval playground ↗
              </button>
            </div>
          </div>
          <div
            className="deck"
            role="group"
            aria-label="Project previews"
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.stopPropagation();
              e.preventDefault();
              stepDeck(e.key === "ArrowRight" ? 1 : -1);
            }}
          >
            <button
              className="drag"
              title="Drag to change project or click to open"
              aria-label={"Open " + projects[cover].name + " study"}
              onPointerDown={(e) => {
                drag.current = e.clientX;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerCancel={() => (drag.current = null)}
              onClick={(e) => {
                const diff =
                  drag.current === null || e.detail === 0
                    ? 0
                    : e.clientX - drag.current;
                drag.current = null;
                if (Math.abs(diff) > 30) stepDeck(diff < 0 ? 1 : -1);
                else open(cover);
              }}
            >
              {quiet && (
                <img src={"/assets/" + details[cover].img + ".webp"} alt="" />
              )}
            </button>
            <div className="deckbar">
              <small aria-live="polite">
                ( 0{order.indexOf(cover) + 1} ) &nbsp; {projects[cover].name}
              </small>
              <button
                onClick={() => stepDeck(-1)}
                aria-label="Previous preview"
              >
                ←
              </button>
              <button onClick={() => stepDeck(1)} aria-label="Next preview">
                →
              </button>
            </div>
          </div>
        </div>
        <div className="chapter experiments">
          <div className="research">
            <small>( 06 — 07 ) Machine learning</small>
            <h2 className="mask">
              <b>
                Laboratory<em>.</em>
              </b>
            </h2>
            <p className="lab-intro">
              Rank six notes, predict a token or compare two runs.
            </p>
            <LabLinks
              active={index === 3}
              quiet={quiet}
              play={() => open("lab")}
            />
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
          <p className="education">CS (AI/ML) student at NIAT, Hyderabad.</p>
          <div className="address">
            <a href={"mailto:" + email}>{email}</a>
            <button onClick={copy} aria-live="polite">
              {copied}
            </button>
          </div>
          <div className="links footerlinks">
            <a href="https://github.com/karthik1122-code">GitHub ↗</a>
            <a href="https://linkedin.com/in/karthik-uppari-4005a7373">
              LinkedIn ↗
            </a>
            <a href="/assets/Karthik_Uppari_Resume.pdf">Résumé ↗</a>
            <button
              onClick={() => {
                history.replaceState(null, "", "#origin");
                go.current?.(0);
              }}
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </main>
      {opened === "index" ? (
        <Directory
          exit={() => setOpened(null)}
          open={(id) => {
            setOpened(null);
            requestAnimationFrame(() => {
              go.current?.(2, true);
              open(id);
            });
          }}
          jump={(i) => {
            setOpened(null);
            requestAnimationFrame(() => go.current?.(i, true));
          }}
        />
      ) : opened === "lab" ? (
        <Playground close={close} />
      ) : opened !== null ? (
        <Study quiet={quiet} id={opened} close={close} />
      ) : null}
    </>
  );
}
