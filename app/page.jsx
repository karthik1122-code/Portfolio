"use client";
import { Component, useEffect, useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Vector2 } from "three";
import gsap from "gsap";
import "lenis/dist/lenis.css";
import { choreograph, cursorMotion } from "./motion";
import { projects, details } from "./projects";
import WorkMark from "./WorkMark";
import Study from "./Study";
import { Experience, Replay } from "./FieldNotes";
import { Directory, LabLinks, order } from "./Console";
import { mount } from "./play";

const Engine = dynamic(() => import("./stage/Engine"), { ssr: false });
const names = [
  "Introduction",
  "Approach",
  "Selected work",
  "Laboratory",
  "Experience",
  "Skills",
  "Contact",
];
const groups = [order, [2, 0], [3]];
const email = "upparikarthik505@gmail.com";

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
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
    trace: 0,
    depth: 0,
  });
  const world = useRef(null),
    go = useRef(null),
    localTime = useRef(null);
  const [index, setIndex] = useState(0),
    [opened, setOpened] = useState(null);
  const [reduced, setReduced] = useState(null);
  const quiet = reduced !== false;
  const loaded = reduced !== null;
  const [copied, setCopied] = useState("Copy email"),
    [hidden, setHidden] = useState(false);
  const [filter, setFilter] = useState(0);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(media.matches);
    const visibility = () => setHidden(document.hidden);
    change();
    visibility();
    media.addEventListener("change", change);
    document.addEventListener("visibilitychange", visibility);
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
      clearInterval(timer);
      media.removeEventListener("change", change);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (quiet || location.hash || window.scrollY) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power4.out" } })
        .from(".signal .mask b", {
          yPercent: 104,
          stagger: 0.09,
          duration: 0.95,
        })
        .from(
          ".intro small,.lead",
          { opacity: 0, y: 14, duration: 0.58, stagger: 0.08 },
          0.22,
        )
        .from(".space", { opacity: 0, scale: 1.06, duration: 1.15 }, 0);
    });
    return () => ctx.revert();
  }, [quiet]);
  useLayoutEffect(() => {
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
  }, [reduced]);
  useEffect(
    () => cursorMotion(input, quiet || opened !== null),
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
        const chapter = [
          "origin",
          "method",
          "work",
          "lab",
          "experience",
          "skills",
          "contact",
        ].indexOf(key);
        if (chapter >= 0) go.current?.(chapter, true);
      }
    };
    // Wait for Next to restore its own scroll position before resolving scene links.
    const initial = location.hash;
    let cancelled = false;
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => {
        if (!cancelled && initial && initial === location.hash) hash();
      }),
    );
    window.addEventListener("hashchange", hash);
    return () => {
      cancelled = true;
      window.removeEventListener("hashchange", hash);
    };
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
      if (
        e.target instanceof HTMLSelectElement ||
        opened !== null ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey
      )
        return;
      const directions = { ArrowRight: 1, ArrowLeft: -1 };
      if (directions[e.key])
        go.current?.(
          Math.max(0, Math.min(names.length - 1, index + directions[e.key])),
        );
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [index, opened]);
  function open(id) {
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
        <Boundary>
          <Engine
            particles
            input={input}
            still={
              quiet || hidden || opened !== null || [2, 4, 5, 6].includes(index)
            }
          />
        </Boundary>
      </div>
      <div className="edge north">
        <button
          className="symbol"
          onClick={() => go.current?.(0)}
          aria-label="Return to introduction"
        >
          KU<em>.</em>
        </button>
        <div className="instruments">
          <button
            aria-label="Open project index"
            aria-keyshortcuts="Meta+k Control+k"
            title="Project index (⌘K or Ctrl+K)"
            onClick={() => setOpened("index")}
          >
            Projects <kbd>⌘ K</kbd>
          </button>
          <button onClick={() => go.current?.(4)}>Experience</button>
          <button onClick={() => go.current?.(5)}>Skills</button>
          <button onClick={() => go.current?.(6)}>Contact ↗</button>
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
            <small>AI &amp; systems engineer</small>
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
              <button onClick={() => go.current?.(2)}>
                <span aria-hidden="true">↓</span> Explore work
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
              “How do I know if Express already sent the headers?”
            </p>
            <p className="answer">
              I match “sent” and “headers” against the Express docs, rank the
              passages and check the source before answering. Here, the answer
              is <code>res.headersSent</code>.
            </p>
            <div className="links">
              <a href="/assets/Karthik_Uppari_Resume.pdf">Résumé ↗</a>
              <button onClick={() => go.current?.(4)}>
                Experience &amp; skills ↗
              </button>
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
            <div className="filters" role="group" aria-label="Filter projects">
              {["All", "Retrieval", "Security", "Lab ↗"].map((f, i) => (
                <button
                  key={f}
                  aria-pressed={i === filter}
                  onClick={() => {
                    if (i === 3) return go.current?.(3);
                    setFilter(i);
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="list">
              {order.map((id, i) => (
                <button
                  key={id}
                  hidden={!groups[filter].includes(id)}
                  data-slug={projects[id].slug}
                  className="artifact"
                  onClick={() => open(id)}
                >
                  <small>0{i + 1}</small>
                  <span>{projects[id].name}</span>
                  <WorkMark id={id} />
                  <small className="kind">{details[id].kind}</small>
                  <small className="outcome">{projects[id].result}</small>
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
        </div>
        <div className="chapter experiments">
          <div className="research">
            <small>( 06 — 07 ) Machine learning</small>
            <h2 className="mask">
              <b>
                Laboratory<em>.</em>
              </b>
            </h2>
            <Replay active={index === 3} />
            <LabLinks
              active={index === 3}
              quiet={quiet}
              play={() => open("lab")}
            />
          </div>
        </div>
        <Experience />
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
