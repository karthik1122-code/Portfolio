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

const featured = [
  { id: 1, result: "200 deliveries → 1 record", note: "I used a Postgres transaction to deduplicate 200 concurrent copies of one payment webhook in a sandbox test." },
  { id: 2, result: "85.7% recall@3", note: "BM25 and LSA ranked the right passage in the top three for 30 of 35 questions I wrote." },
  { id: 3, result: "0 of 44 attacks executed", note: "My policy engine blocked 37 scripted attacks and held seven for review in a simulation I designed." },
];

export default function Home() {
  const [slide, setSlide] = useState(0);
  const touchStart = useRef(null);
  const feature = featured[slide];
  const project = projects[feature.id];
  function step(delta) {
    setSlide(i => (i + delta + featured.length) % featured.length);
  }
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
      } catch {
        // Private mode or a blocked store: play the curtain as usual.
      }
      if (quiet || !curtain || seen) {
        curtain?.setAttribute("hidden", "");
        heroIn();
        return;
      }
      // Marked seen here, not above: `quiet` is true until the reduced-motion
      // query resolves, so this effect always runs once with quiet=true and
      // takes the branch above. Writing the flag there marked the opening as
      // seen before it had ever played, and the second pass then skipped it,
      // which is why the curtain was gone inside 600ms on a cold load.
      try {
        sessionStorage.setItem("opened", "1");
      } catch {
        // Private mode: the opening simply plays again next time.
      }
      // The quiet first pass hid it; this pass is the one that plays.
      curtain.removeAttribute("hidden");

      // Dennis Snellenberg's opening cycles a greeting in a new language every
      // few hundred milliseconds. These are the languages actually spoken
      // around Hyderabad first - Telugu, then Hindi - rather than his list.
      const greetings = [
        "Hello",
        "\u0c28\u0c2e\u0c38\u0c4d\u0c15\u0c3e\u0c30\u0c02",
        "\u0928\u092e\u0938\u094d\u0924\u0947",
        "Hola",
        "Bonjour",
        "\u3053\u3093\u306b\u3061\u306f",
        "Ciao",
      ];
      const dial = curtain.querySelector(".opening-name .dial");
      const letters = curtain.querySelectorAll(".opening-name b");
      const caption = curtain.querySelector("small");
      const status = curtain.querySelector(".opening-status");
      const rule = curtain.querySelector(".opening-rule i");
      heroIn();
      // About 3s, after rekhchandsahu.com and dennissnellenberg.com, which
      // both hold roughly four. The name resolves, a status line moves from
      // "Hold tight" to "Hi there" while a rule fills, and the curtain lifts.
      // Three rather than four: the theatre is the point, but a recruiter
      // should not wait a second longer than it takes to land.
      // Once per session, and skipped entirely under reduced motion.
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
        .add(() => {
          // Each greeting fades through at its own small horizontal offset, so
          // the line reads as a sequence of arrivals rather than one element
          // swapping its text.
          greetings.forEach((word, i) => {
            gsap.to(status, {
              duration: T.hover,
              delay: 0.45 + i * 0.3,
              opacity: 0,
              onComplete: () => {
                status.textContent = word;
                gsap.set(status, { x: (i % 2 ? 1 : -1) * (4 + (i % 3) * 5) });
                gsap.to(status, { opacity: 1, x: 0, duration: T.hover });
              },
            });
          });
        }, 0)
        .fromTo(
          rule,
          { scaleX: 0 },
          { scaleX: 1, duration: 2.3, ease: "none" },
          0.45,
        )
        .add(() => {}, 0)
        .to(status, { opacity: 0, duration: T.hover, ease: "leave" }, 2.55)
        .to(caption, { opacity: 0, duration: T.hover, ease: "leave" }, 2.55)
        .to(
          letters,
          { yPercent: -110, stagger: 0.03, duration: T.state, ease: "leave" },
          2.55,
        )
        .to(
          dial,
          { rotation: 270, scale: 0, duration: T.state, ease: "leave" },
          2.55,
        )
        .to(
          curtain.querySelectorAll(".opening-panels i"),
          {
            yPercent: -101,
            duration: T.reveal,
            ease: "leave",
            stagger: 0.055,
            onComplete: () => curtain?.setAttribute("hidden", ""),
          },
          2.62,
        );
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
      if (directions[e.key] && e.target.closest?.(".engineer aside")) {
        e.preventDefault();
        step(directions[e.key]);
        return;
      }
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
        <p className="opening-status">Hello</p>
        <div className="opening-rule">
          <i />
        </div>
        {/* Rekhchand's curtain does not lift as one sheet; it leaves as a row
            of columns, each a beat behind the last, so the page appears to be
            uncovered rather than slid out from under. Five is enough to read
            as a sequence at 1440 and still cheap on a phone. */}
        <div className="opening-panels" aria-hidden="true">
          <i /><i /><i /><i /><i />
        </div>
      </div>
      <Smooth />
      <ScrollProgress />
      {/* The margin rule. Its CSS was written and never rendered, so the tick
          it positions from --progress sat at zero on a page 13,000px tall.
          A gauge in the margin suits an edition better than a bar across the
          top of the window. Decorative: the sections it tracks are already
          named in the masthead, so it is hidden from assistive tech. */}
      <div className="ruler" aria-hidden="true">
        <i />
      </div>
      <main ref={world} className="world" id="work" tabIndex={-1}>
        <div className="passage" aria-hidden="true">
          <div>
            <Dial />
            <span />
          </div>
        </div>
        <div className="chapter signal ink" aria-label="Introduction">
          <div className="hx" data-lean>
            <div className="hx-eyebrow">
              <i aria-hidden="true" />
              <span data-reveal="scramble">Software engineer · AI &amp; systems</span>
            </div>
            <h1
              className="hx-claim"
              aria-label="I build AI products and test them until the numbers hold up."
            >
              <span><b>I build AI products</b></span>{" "}
              <span><b>and test them until</b></span>{" "}
              <span><b><em>the numbers hold up.</em></b></span>
            </h1>
            <p className="hx-lede" data-lines>
              Second-year CS student in Hyderabad. I write the evaluation set
              before the pipeline, put the sanitizers in CI, and kill the
              process to see whether the write survived.
            </p>
            <ul className="hx-chips" aria-label="What I work on">
              {["Retrieval", "Interpretability", "Agent policy", "Storage engines", "C++17"].map(
                tag => <li key={tag}>{tag}</li>,
              )}
            </ul>
            <div className="hx-pills">
              <button className="hx-solid" onClick={() => go.current?.(1)}>
                See the work
              </button>
              <a className="hx-outline" href="/assets/Karthik_Uppari_Resume.pdf">
                Résumé ↗
              </a>
            </div>
            {/* The folder. A back panel, four project covers standing in
                it, and a frosted front that the covers show through - the
                shape adikrz uses for his atelier. The covers lift out of the
                pocket on hover. Decorative: every project in it is named
                again, with its case study, one screen below. */}
            <div className="hx-folder" aria-hidden="true">
              <div className="hx-folder-back" />
              <div className="hx-folder-items">
                {["documind", "agentgate", "kvstore", "nanoscope"].map((slug, i) => (
                  <figure
                    key={slug}
                    style={/** @type {React.CSSProperties} */ ({ "--i": i })}
                  >
                    <img
                      alt=""
                      width="480"
                      height="320"
                      loading="lazy"
                      src={`/art/${slug}-480.webp`}
                    />
                  </figure>
                ))}
              </div>
              <div className="hx-folder-front" />
            </div>
            <dl className="hx-figures" aria-label="Measured results">
              {[
                ["85.7%", "recall@3 · DocuMind", 2],
                ["0 of 44", "attacks executed · AgentGate", 3],
                ["395", "writes survived SIGKILL · kvstore", null],
                ["76.8%", "variance explained · nanoscope", null],
              ].map(([figure, caption, index]) => (
                <div key={String(figure)}>
                  <dt data-count={String(figure)}>{figure}</dt>
                  <dd>{caption}</dd>
                  {typeof index === "number" ? (
                    <button type="button" onClick={() => open(index)}>
                      {projects[index].name} ↗
                    </button>
                  ) : null}
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="chapter artifacts">
          <div className="catalog">
            <h2 className="mask" data-reveal="chars">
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
            <div className="fx" data-lean aria-label="Featured project">
              <button
                className="fx-art"
                data-wipe
                data-parallax
                onTouchStart={e => {
                  touchStart.current = e.touches.length === 1 ? e.touches[0] : null;
                }}
                onTouchCancel={() => { touchStart.current = null; }}
                onTouchEnd={e => {
                  const start = touchStart.current;
                  touchStart.current = null;
                  if (!start) return;
                  const end = e.changedTouches[0];
                  const dx = end.clientX - start.clientX;
                  if (Math.abs(dx) > Math.max(48, 2 * Math.abs(end.clientY - start.clientY))) {
                    step(dx < 0 ? 1 : -1);
                  }
                }}
                aria-label={`Open ${project.name} case study`}
                aria-haspopup="dialog"
                onClick={() => open(feature.id)}
              >
                {/* Responsive sources kept: the full cover is ~200KB and a
                    phone paints this at 92vw, so srcset is the difference
                    between 200KB and 40KB on the slowest connection. */}
                <img
                  alt=""
                  width="1200"
                  height="800"
                  src={`/art/${project.slug}.webp`}
                  srcSet={`/art/${project.slug}-480.webp 480w, /art/${project.slug}-800.webp 800w, /art/${project.slug}.webp 1200w`}
                  sizes="(max-width: 860px) 92vw, 46vw"
                />
              </button>
              <div className="fx-copy">
                <div className="fx-tags">
                  <span className="fx-brand">{project.name}</span>
                  {project.stack.split(",").map(tag => (
                    <span key={tag}>{tag.trim()}</span>
                  ))}
                </div>
                <div className="fx-pages">
                  {featured.map(item => (
                    <div key={item.id} aria-hidden={feature.id !== item.id}>
                      <h3 data-lines>{item.note}</h3>
                      <p><em>{item.result}</em></p>
                    </div>
                  ))}
                </div>
                <div className="fx-actions">
                  <button className="hx-solid" onClick={() => open(feature.id)}>
                    Read the case study →
                  </button>
                  <a className="hx-outline" href={project.live}>Live demo ↗</a>
                </div>
                <div className="fx-controls">
                  <span aria-live="polite">0{slide + 1} / 03　{project.name}</span>
                  <button aria-label="Previous project" onClick={() => step(-1)}>←</button>
                  <button aria-label="Next project" onClick={() => step(1)}>→</button>
                </div>
              </div>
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
        <Experience />
        <footer className="chapter terminal" aria-label="Contact">
          <Field />
          <small>
            <i /> <span data-reveal="scramble">Available for internships</span>
          </small>
          <h2 className="mask" data-reveal="chars">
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
            <span data-lines>Karthik Uppari</span>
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
