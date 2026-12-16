"use client";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import {
  choreograph,
  onReducedMotion,
  prefersReducedMotion,
  T,
} from "./motion";
import { projects } from "./projects";

import { Navigation, Clock } from "./Atlas";
import { Gallery, Dial } from "./Edition";
import Study from "./Study";
import { Experience, Replay } from "./FieldNotes";
import { Directory, LabLinks, experiments } from "./Console";
import { mount } from "./play";
import Pointer from "./Pointer";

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
    setReduced(prefersReducedMotion());
    return onReducedMotion(setReduced);
  }, []);
  // The page-load sequence: one orchestrated moment, scoped to the page so
  // useGSAP reverts it on unmount and re-runs it only when the reduced-motion
  // answer changes.
  useGSAP(
    () => {
      // The curtain is a sibling of <main class="world">, so it is outside
      // this hook's scope. Resolve its parts to elements; selector strings
      // would be looked up inside the scope and silently match nothing.
      const curtain = document.querySelector(".curtain");
      if (location.pathname !== "/" || location.hash || window.scrollY) {
        curtain?.setAttribute("hidden", "");
        return;
      }
      // The hero reveal is its own timeline so it can run whether or not the
      // curtain plays. It keeps the `hero` duration from the motion reference;
      // the curtain is a brief overlay on top of it rather than a queue the
      // hero waits behind, which is what the old 1.38s delay made it.
      const heroIn = () =>
        gsap
          .timeline({ defaults: { ease: "enter" } })
          .from(".engineer h1 b", {
            yPercent: 110,
            duration: T.hero,
            stagger: 0.1,
          })
          .from(".pitch p", { yPercent: 105, duration: T.hero }, 0.32)
          .from(
            ".engineer .role,.engineer .quick,.engineer aside",
            { opacity: 0, y: 22, stagger: 0.1, duration: T.reveal },
            0.25,
          );
      // Once per session. A second page view in the same tab goes straight to
      // the page; sessionStorage, not localStorage, so a new visit still gets
      // the opening.
      let seen = false;
      try {
        seen = sessionStorage.getItem("opened") === "1";
        sessionStorage.setItem("opened", "1");
      } catch {
        // Private mode or a blocked store: play the curtain as usual.
      }
      if (quiet || !curtain || seen) {
        curtain?.setAttribute("hidden", "");
        heroIn();
        return;
      }
      const dial = curtain.querySelector(".opening-name .dial");
      const letters = curtain.querySelectorAll(".opening-name b");
      const caption = curtain.querySelector("small");
      heroIn();
      // The whole opening is 0.7s. Both words are in by 0.34, which is when
      // the exit starts, so nothing is still arriving as it leaves.
      gsap
        .timeline({ defaults: { ease: "enter" } })
        .fromTo(
          dial,
          { rotation: -180, scale: 0 },
          { rotation: 90, scale: 1, duration: T.state },
          0,
        )
        .fromTo(
          letters,
          { y: 0, yPercent: 112 },
          { yPercent: 0, duration: T.state, stagger: 0.04 },
          0,
        )
        .fromTo(
          caption,
          { opacity: 0, y: 9 },
          { opacity: 1, y: 0, duration: T.hover },
          0.15,
        )
        .to(caption, { opacity: 0, duration: T.hover, ease: "leave" }, 0.34)
        .to(
          letters,
          { yPercent: -110, stagger: 0.03, duration: T.state, ease: "leave" },
          0.34,
        )
        .to(
          dial,
          { rotation: 270, scale: 0, duration: T.state, ease: "leave" },
          0.34,
        )
        .to(
          curtain,
          {
            yPercent: -101,
            duration: T.state,
            ease: "leave",
            onComplete: () => curtain?.setAttribute("hidden", ""),
          },
          0.4,
        );
    },
    { scope: world, dependencies: [quiet], revertOnUpdate: true },
  );

  // choreograph() keeps its own cleanup; useGSAP scopes it and reverts the
  // whole thing when the reduced-motion answer changes.
  useGSAP(
    () => {
      if (reduced === null) return;
      return choreograph(world.current, setIndex, go, quiet);
    },
    { scope: world, dependencies: [reduced], revertOnUpdate: true },
  );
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
      <a className="skip" href="#work">
        Skip to the work
      </a>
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
      <main ref={world} className="world" id="work" tabIndex={-1}>
        <div className="passage" aria-hidden="true">
          <div>
            <Dial />
            <span />
          </div>
        </div>
        <div className="chapter signal" aria-label="Introduction">
          <div className="engineer">
            <div>
              <div className="role"><Dial /> Software engineer · AI &amp; systems</div>
              <h1 aria-label="Karthik Uppari">
                <span><b>Karthik</b></span>{" "}
                <span><b>Uppari<em>.</em></b></span>
              </h1>
              <div className="pitch"><p>I build AI products and test them until the numbers hold up.</p></div>
              <div className="quick">
                <a href="/assets/Karthik_Uppari_Resume.pdf">Résumé ↗</a>
                <a href="https://github.com/karthik1122-code">GitHub ↗</a>
                <button onClick={() => go.current?.(1)}>Live demos ↓</button>
              </div>
            </div>
            <aside aria-label="Featured engineering work">
              <button className="work-stack" aria-label="Browse all projects" aria-haspopup="dialog" onClick={() => setOpened("index")}>
                {["cognispace","documind","recoverflow"].map(slug => (
                  <img key={slug} alt="" width="1200" height="800" src={`/art/${slug}.webp`} srcSet={`/art/${slug}-480.webp 480w, /art/${slug}-800.webp 800w, /art/${slug}.webp 1200w`} sizes="(max-width: 860px) 46vw, 36vw" />
                ))}
              </button>
              <div className="proof">
                <strong>200 deliveries → 1 record</strong>
                <p>In a concurrency test, RecoverFlow handled duplicate webhooks by saving the idempotency key, event and audit entry in one Postgres transaction.</p>
                <button onClick={() => open(1)}>Read case study ↗</button>
                <a href={projects[1].live}>Live demo ↗</a>
              </div>
            </aside>
            <dl className="evidence" aria-label="Measured results">
              {[
                ["85.7%", "recall@3 on the DocuMind retrieval set", 2],
                ["0 of 44", "prompt-injection attacks got past AgentGate", 3],
                ["+34.6 pts", "exact match when evalkit adds retrieval", null],
              ].map(([figure, caption, index]) => (
                <div key={figure}>
                  <dt>{figure}</dt>
                  <dd>{caption}</dd>
                  {index === null ? (
                    <a href="https://github.com/karthik1122-code/evalkit">
                      evalkit ↗
                    </a>
                  ) : (
                    <button type="button" onClick={() => open(index)}>
                      {projects[index].name} ↗
                    </button>
                  )}
                </div>
              ))}
            </dl>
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
            <div className="demo-links">
              {projects.map(project => <a key={project.slug} href={project.live}>{project.name} demo ↗</a>)}
            </div>
            <Gallery open={open} />
            <Pointer projects={projects} />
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
                        srcSet={`/art/${id}-480.webp 480w, /art/${id}-800.webp 800w, /art/${id}.webp 1200w`}
                        sizes="(max-width: 860px) 88vw, 34vw"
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
              <Replay />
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
