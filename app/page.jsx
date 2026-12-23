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
import { Evidence } from "./Evidence";
import { Travel } from "./Travel";
import { Gallery, Dial } from "./Edition";
import Study from "./Study";
import { Experience, Replay } from "./FieldNotes";
import { Directory, LabLinks, Shortcut, experiments } from "./Console";
import { ScrollProgress } from "./Progress";
import { Smooth } from "./Smooth";
import { Field } from "./Field";
import { effects } from "./effects";
import { mount } from "./play";
import Pointer from "./Pointer";

// Panel order, one name per .chapter in the DOM: signal, artifacts,
// architecture, history, skills, terminal. The list had seven names for six
// panels after the duplicate AI-labs chapter was cut, so every hash from
// #experience onward resolved to the wrong panel and #contact to none at all.
const sections = [
  "origin",
  "work",
  "method",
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

// The same search as the dialog, running in the page.
function Try() {
  const lab = useRef(null);
  useEffect(() => mount(lab.current), []);
  return <div ref={lab} className="lab" />;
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
  // One entrance, in reading order: the claim, then what backs it. The marks
  // act out their own tests in Evidence. Nothing covers the page.
  useGSAP(
    () => {
      if (quiet || location.hash || window.scrollY) return;
      gsap.timeline({ defaults: { ease: "enter" } })
        .from(".hz-claim b", { yPercent: 108, duration: T.reveal, stagger: 0.07 })
        .from(".hz-who, .hz-side, .hz-key", { opacity: 0, duration: T.state, stagger: 0.05 }, 0.25);
    },
    { scope: world, dependencies: [quiet], revertOnUpdate: true },
  );

  // The reference effect set: line masks, counters, cover parallax, the wipe,
  // the velocity lean and the stacking rows. Each one is registered inside
  // gsap.matchMedia() under no-preference, so reduced motion gets the finished
  // state and nothing moves.
  useGSAP(
    () => {
      if (reduced === null) return;
      const media = gsap.matchMedia();
      effects(world.current, media);
      return () => media.revert();
    },
    { scope: world, dependencies: [reduced], revertOnUpdate: true },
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
  // The masthead is fixed and paints its own backdrop, so over an ink chapter
  // it left a cream bar across the top. Which chapter is *active* is the wrong
  // question — what matters is what sits under the bar right now, which during
  // a scroll between two chapters is not the active one. Measured per frame
  // against the bar's own height instead.
  useEffect(() => {
    const root = document.documentElement;
    const dark = Array.from(document.querySelectorAll(".chapter.ink"));
    if (!dark.length) return;
    let last = "";
    const read = () => {
      const line = 56;
      const over = dark.some(el => {
        const r = el.getBoundingClientRect();
        return r.top <= line && r.bottom > line;
      })
        ? "ink"
        : "paper";
      if (over !== last) {
        last = over;
        root.dataset.ground = over;
      }
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
      delete root.dataset.ground;
    };
  }, []);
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
      <Navigation index={index} go={go} openMenu={() => setOpened("index")} />
      <Smooth />
      <ScrollProgress />
      <main ref={world} className="world" id="work" tabIndex={-1}>
        <div className="passage" aria-hidden="true">
          <div>
            <Dial />
            <span />
          </div>
        </div>
        <div className="chapter signal ink" aria-label="Introduction">
          <div className="hz">
            <p className="hz-who">Software engineer, AI and systems</p>
            <h1
              className="hz-claim"
              aria-label="I build AI products and test them until the numbers hold up."
            >
              <span><b>I build AI products</b></span>{" "}
              <span><b>and test them until</b></span>{" "}
              <span className="hz-hold"><b>the numbers hold up.</b></span>
            </h1>
            <div className="hz-side">
              <p>
                Second-year CS student in Hyderabad. I write the evaluation set
                before the pipeline, put the sanitizers in CI, and kill the
                process to see whether the write survived.
              </p>
              <div className="hz-acts">
                <button onClick={() => go.current?.(1)}>See the work</button>
                <a href="/assets/Karthik_Uppari_Resume.pdf">Résumé</a>
              </div>
            </div>
            <p className="hz-key">One mark is one test I ran. Below the line, it failed.{" "}
              <button type="button" onClick={() => document.dispatchEvent(new Event("ku:run"))}>Run again</button>
            </p>
            <div className="hz-tests">
              {[["documind", 2], ["agentgate", 3], ["recoverflow", 1]].map(([set, id]) => (
                <Evidence key={set} set={set}>
                  <button type="button" onClick={() => open(id)}>{projects[Number(id)].name}</button>
                </Evidence>
              ))}
              <Evidence set="kvstore">
                <a href="https://github.com/karthik1122-code/kvstore">kvstore</a>
              </Evidence>
            </div>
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
              <span aria-hidden="true">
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
            <div className="rq">
              <div className="rq-say">
                <p className="statement">
                  “How do I know if Express already sent the headers?”
                </p>
                <p className="answer">
                  I match “sent” and “headers” against the Express docs, rank
                  the passages and check the source before answering. Here, the
                  answer is <code>res.headersSent</code>.
                </p>
                <p className="rq-note">
                  This one runs in your browser on six short notes.{" "}
                  <a href={projects[2].live}>DocuMind</a> searches the full
                  Express 5 docs.
                </p>
              </div>
              <Try />
            </div>
          </div>
        </div>
        <Experience />
        <footer className="chapter terminal" aria-label="Contact">
          <Field />
          <small>
            <i /> <span>Available for internships</span>
          </small>
          <h2 className="mask">
            <b>
              Build with
              <br />
              <i>Karthik</i>
              <em>.</em>
            </b>
          </h2>
          <p className="education">Karthik Uppari · Hyderabad, India</p>
          <div className="address">
            <a href={"mailto:" + email}>{email}</a>
            <button className="copy-contact" onClick={copy} aria-live="polite">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                {copied === "Copied ✓" ? <path d="m3 12 6 6L21 5" /> : <>
                  <rect x="8" y="8" width="13" height="13" rx="2" />
                  <path d="M15 5V3H3v12h2" />
                </>}
              </svg>
              {copied}
            </button>
          </div>
          <div className="closemark" aria-hidden="true">
            <span>Karthik Uppari</span>
          </div>
          <div className="links footerlinks">
            <Clock />
            <button onClick={() => setOpened("index")}>
              Project index ↗ <Shortcut />
            </button>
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
        {/* Keep the fixed preview clear of the clipped project gallery. */}
        <Pointer projects={projects} />
        {reduced === false && <Travel />}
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
