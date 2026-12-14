"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

import { choreograph } from "./motion";
import { projects } from "./projects";
import Trail from "./Trail";
import { Navigation, Clock } from "./Atlas";
import { Gallery, Dial } from "./Edition";
import Study from "./Study";
import { Experience, Replay } from "./FieldNotes";
import { Directory, LabLinks, experiments } from "./Console";
import { mount } from "./play";

const sections = [
  "origin",
  "work",
  "method",
  "lab",
  "experience",
  "skills",
  "contact",
];
const email = "upparikarthik505@gmail.com";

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
  const world = useRef(null),
    go = useRef(null);
  const [index, setIndex] = useState(0),
    [opened, setOpened] = useState(null);
  const [reduced, setReduced] = useState(null);
  const quiet = reduced !== false;
  const loaded = reduced !== null;
  const [copied, setCopied] = useState("Copy email");

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(media.matches);
    change();
    media.addEventListener("change", change);
    return () => {
      media.removeEventListener("change", change);
    };
  }, []);
  useEffect(() => {
    const curtain = document.querySelector(".curtain");
    if (location.pathname !== "/" || location.hash || window.scrollY) {
      curtain?.setAttribute("hidden", "");
      return;
    }
    if (quiet) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .fromTo(
          ".opening-name .dial",
          { rotation: -180, scale: 0 },
          { rotation: 90, scale: 1, duration: 0.83, ease: "power4.out" },
        )
        .fromTo(
          ".opening-name b",
          { y: 0, yPercent: 112 },
          { yPercent: 0, duration: 0.66, stagger: 0.09, ease: "power4.out" },
          0.18,
        )
        .fromTo(
          ".curtain small",
          { opacity: 0, y: 9 },
          { opacity: 1, y: 0, duration: 0.4 },
          0.5,
        )
        .to(".curtain small", { opacity: 0, duration: 0.2 }, 1)
        .to(
          ".opening-name b",
          { yPercent: -110, stagger: 0.05, duration: 0.42, ease: "power3.in" },
          0.97,
        )
        .to(
          ".opening-name .dial",
          { rotation: 270, scale: 0, duration: 0.5, ease: "power3.inOut" },
          1,
        )
        .to(
          ".curtain",
          {
            yPercent: -101,
            duration: 0.67,
            ease: "power4.inOut",
            onComplete: () => curtain?.setAttribute("hidden", ""),
          },
          1.18,
        );
      gsap
        .timeline({ delay: 1.38, defaults: { ease: "power3.out" } })
        .from(".matrix h1 b", { yPercent: 110, duration: 0.8, stagger: 0.1 })
        .from(".matrix .lead p", { yPercent: 105, duration: 0.8 }, 0.32)
        .from(
          ".matrix small,.matrix .work-stack,.matrix .jump,.matrix .labcell,.matrix .gitcell,.matrix .mailcell,.matrix .network",
          {
            scale: 0.42,
            opacity: 0,
            duration: 1,
            stagger: { amount: 0.45, from: "center" },
            ease: "elastic.out(1,0.75)",
          },
          0.55,
        )
        .from(
          ".stamp .reel-number",
          { yPercent: -90, stagger: 0.16, duration: 1.25 },
          0.2,
        );
    });
    return () => ctx.revert();
  }, [quiet]);
  useLayoutEffect(() => {
    if (reduced === null) return;
    return choreograph(world.current, setIndex, go, quiet);
  }, [reduced]);
  useEffect(() => {
    if (!loaded) return;
    const hash = () => {
      const raw = location.hash.slice(1);
      const key = aliases[raw] || raw;
      const id = projects.findIndex((p) => p.slug === key);
      if (key === "tinygpt" || key === "evalkit") {
        location.replace("/labs/" + key + "/");
        return;
      }
      if (id >= 0) {
        go.current?.(1, true);
        setOpened(id);
      } else if (["ml", "play"].includes(key)) {
        go.current?.(2, true);
        setOpened("lab");
      } else if (key) {
        setOpened(null);
        const chapter = sections.indexOf(key);
        if (chapter >= 0) go.current?.(chapter, true);
      }
    };
    // Wait for Next to restore its own scroll position before resolving scene links.
    // Public paths and the original hash links share one navigation model.
    const alias = location.pathname.replace(/\/$/, "").split("/").pop();
    const aliases = {
      projects: "work",
      studies: "work",
      about: "experience",
      labs: "lab",
    };
    if (alias && alias !== "index.html") {
      const section = aliases[alias] || alias;
      history.replaceState(
        null,
        "",
        "/" + location.search + (location.hash || "#" + section),
      );
    }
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
      if (document.querySelector(".projectPicker[open]")) return;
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
        e.target instanceof HTMLInputElement ||
        opened !== null ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey
      )
        return;
      const directions = { ArrowRight: 1, ArrowLeft: -1 };
      if (directions[e.key])
        go.current?.(
          Math.max(0, Math.min(sections.length - 1, index + directions[e.key])),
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
    history.replaceState(null, "", "#" + sections[index]);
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
      window.setTimeout(() => setCopied("Copy email"), 2200);
    }
  }
  return (
    <>
      <Navigation index={index} go={go} />
      <div aria-hidden="true" className="curtain">
        <div className="opening-name">
          <span>
            <b>
              K<i>ar</i>th<i>ik</i>
            </b>
          </span>
          <Dial />
          <span>
            <b>
              U<i>pp</i>ar<i>i</i>
            </b>
          </span>
        </div>
        <small>AI &amp; systems engineer</small>
      </div>
      <main ref={world} className="world">
        <div className="passage" aria-hidden="true">
          <div>
            <Dial />
            <span />
          </div>
        </div>
        <div className="chapter signal" aria-label="Introduction">
          <div className="intro matrix">
            <Trail />
            <small>
              AI &amp; systems
              <br />
              engineer
            </small>
            <div className="home-city">
              <svg
                viewBox="0 0 64 64"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <circle cx="32" cy="32" r="29" />
                <path d="M3 32h58M9 15Q32 24 55 15M9 49Q32 40 55 49" />
                <ellipse cx="32" cy="32" rx="14" ry="29" />
                <path d="M32 3v58" />
              </svg>
              Hyderabad, IN
            </div>
            <button
              className="work-stack"
              aria-label="Browse all projects"
              aria-haspopup="dialog"
              onClick={() => setOpened("index")}
            >
              {["recoverflow", "agentgate", "documind"].map((slug) => (
                <img
                  key={slug}
                  alt=""
                  width="1200"
                  height="800"
                  src={`/art/${slug}.webp`}
                />
              ))}
            </button>
            <h1 aria-label="Karthik Uppari">
              <span className="mask">
                <b>
                  K<i>ar</i>th<i>ik</i>
                </b>
              </span>{" "}
              <span className="mask">
                <b>
                  U<i>pp</i>ar<i>i</i>
                  <em>.</em>
                </b>
              </span>
            </h1>
            <div className="lead">
              <p>
                I build AI products and test them until the numbers hold up.
              </p>
            </div>
            <div className="stamp" aria-label="Portfolio 2026">
              {"2026".split("").map((digit, i) => (
                <span key={i} aria-hidden="true">
                  <i className="reel-number">
                    {Array.from({ length: 10 }, (_, n) => (
                      <b key={n}>{(Number(digit) + n) % 10}</b>
                    ))}
                  </i>
                </span>
              ))}
            </div>
            <button
              className="jump"
              onClick={() => go.current?.(1)}
              aria-label="Explore work"
            >
              <svg
                viewBox="0 0 12 12"
                width="47%"
                fill="currentColor"
                shapeRendering="crispEdges"
              >
                <path d="M1 3h1v7h7v1H1z" />
                {Array.from({ length: 9 }, (_, i) => (
                  <rect key={i} x={2 + i} y={9 - i} width="1" height="1" />
                ))}
              </svg>
            </button>
            <a
              className="mailcell"
              href={"mailto:" + email}
              aria-label="Email Karthik"
            >
              <svg viewBox="0 0 18 14" width="34" shapeRendering="crispEdges">
                <rect
                  x="1"
                  y="1"
                  width="16"
                  height="12"
                  fill="#f4f3ee"
                  stroke="currentColor"
                />
                <path d="M1 2L9 8L17 2" fill="none" stroke="#050507" />
              </svg>
            </a>
            <a
              className="network"
              href="https://linkedin.com/in/karthik-uppari-4005a7373"
              aria-label="LinkedIn"
            >
              <b>in</b>
            </a>
            <a
              className="gitcell"
              aria-label="GitHub"
              href="https://github.com/karthik1122-code"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                width="34"
                shapeRendering="crispEdges"
              >
                <path
                  fill="currentColor"
                  d="M2 0h12v1h1v1h1v12h-1v1h-1v1H2v-1H1v-1H0V2h1V1h1z"
                />
                <path
                  fill="#050507"
                  d="M3 3l3 1h4l3-1v3h1v4h-2v1h-2v4H6v-2H4v-1H3v-1H2v-1h2v1h2v-1H4V9H2V6h1z"
                />
              </svg>
            </a>
            <button
              className="labcell"
              onClick={() => go.current?.(3)}
              aria-label="Explore the laboratory"
            >
              <Dial />
            </button>
          </div>
        </div>
        <div className="chapter artifacts">
          <div className="catalog">
            <h2 className="mask">
              <b>
                Selected <i>work</i>
                <em>.</em>
              </b>
            </h2>
            <div className="browse-work">
              <span>
                Selected <i>work</i>
              </span>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setOpened("index")}
              >
                <svg
                  width="18"
                  height="14"
                  viewBox="0 0 18 14"
                  aria-hidden="true"
                >
                  <path stroke="currentColor" d="M0 2h18M0 7h18M0 12h18" />
                </svg>
                Project index
              </button>
            </div>
            <Gallery open={open} />
          </div>
        </div>
        <div className="chapter architecture">
          <div className="manifesto">
            <h2 className="mask">
              <b>
                Inside a <i>request</i>
                <em>.</em>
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
              <button onClick={() => open("lab")}>Try retrieval ↗</button>
            </div>
          </div>
        </div>
        <div className="chapter experiments">
          <div className="research">
            <h2 className="mask">
              <b>
                Laboratory<em>.</em>
              </b>
            </h2>
            <div className="lab-stage">
              <div className="lab-title">
                AI <i>Labs</i>
                <em>.</em>
              </div>
              <div className="lab-pair">
                {experiments.map(({ id, name }, i) => (
                  <a className="lab-print" key={id} href={`/labs/${id}/`}>
                    <div>
                      <img
                        src={`/art/${id}.webp`}
                        width="1200"
                        height="800"
                        alt=""
                        loading="lazy"
                      />
                    </div>
                    <span>
                      {name} <i>↗</i>
                    </span>
                    <small>
                      {i ? "Compare saved runs" : "Generate a poem"}
                    </small>
                  </a>
                ))}
              </div>
            </div>
            <div className="comparison">
              <h3>Does retrieval help?</h3>
              <Replay active={index >= 1} />
            </div>
            <div className="tools">
              <LabLinks active={index >= 1} quiet={quiet} />
            </div>
          </div>
        </div>
        <Experience />
        <footer className="chapter terminal" aria-label="Contact">
          <small>
            <i /> Available for internships
          </small>
          <h2 className="mask">
            <b>
              Let’s work
              <br />
              <i>together</i>
              <em>.</em>
            </b>
          </h2>
          <p className="education">Karthik Uppari · Hyderabad, India</p>
          <div className="address">
            <a href={"mailto:" + email}>{email}</a>
            <button onClick={copy} aria-live="polite">
              {copied}
            </button>
          </div>
          <div className="signature" aria-hidden="true">
            {["outline", "fillEdge", "ink"].map((layer) => (
              <span className={layer} key={layer}>
                K<i>ar</i>th<i>ik</i> U<i>pp</i>ar<i>i</i>
                <em>.</em>
              </span>
            ))}
          </div>
          <div className="links footerlinks">
            <Clock />
            <button onClick={() => setOpened("index")}>Project index ↗</button>
            <a href="https://github.com/karthik1122-code">GitHub ↗</a>
            <a href="https://linkedin.com/in/karthik-uppari-4005a7373">
              LinkedIn ↗
            </a>
            <a href="/assets/Karthik_Uppari_Resume.pdf">Résumé ↗</a>
            <button
              onClick={() => {
                history.replaceState(null, "", "#origin");
                go.current?.(0);
                const first = document.querySelector(".mast button");
                if (first instanceof HTMLElement)
                  first.focus({ preventScroll: true });
              }}
            >
              Back to top <span aria-hidden="true">↑</span>
            </button>
          </div>
        </footer>
      </main>
      {opened === "index" ? (
        <Directory
          exit={() => setOpened(null)}
          open={(id) => {
            setOpened(null);
            requestAnimationFrame(() => {
              go.current?.(1, true);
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
        <Study quiet={quiet} id={opened} close={close} open={open} />
      ) : null}
    </>
  );
}
