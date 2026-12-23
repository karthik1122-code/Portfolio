"use client";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { T } from "./motion";
import { useRef, useLayoutEffect, useState } from "react";
import { projects, details } from "./projects";
import { order } from "./Console";
import css from "./Study.module.css";
import { Evidence as Marks, sets } from "./Evidence";
import { attacks, questions } from "./evidence";
import dynamic from "next/dynamic";
const Telemetry = dynamic(() => import("./Telemetry"), { ssr: false });

// The scales describe different experiments. Never compare bars across studies.
const studies = {
  documind: {
    flow: [
      ["Express 5", "Split documentation at section headings."],
      [
        "BM25 + LSA",
        "Rank passages by keywords and local semantic similarity.",
      ],
      ["RRF", "Fuse the two rankings and rerank the candidates."],
      ["Answer gate", "Cite a source sentence or decline the question."],
    ],
    title: "Recall on 35 answerable questions",
    max: 100,
    unit: "%",
    rows: [
      ["Recall@1", 71.4, "The first passage contains the answer."],
      ["Recall@3", 85.7, "The answer appears in the first three passages."],
      [
        "Recall@5",
        91.4,
        "The answer appears in the first five passages. This measures retrieval, not answer accuracy.",
      ],
    ],
    initial: 2,
  },
  agentgate: {
    flow: [
      ["Tool call", "Normalize paths and casing before evaluation."],
      ["Policy", "Deny by default and identify calls requiring review."],
      ["Approval", "Bind a second person's approval to the exact call hash."],
      [
        "Execution",
        "Check policy again and write the event to a hash-chained log.",
      ],
    ],
    title: "Outcomes for 44 adversarial calls",
    max: 44,
    rows: [
      ["Denied", 37, "Policy rejected the call."],
      ["Held", 7, "The call required a human decision before execution."],
      [
        "Executed",
        0,
        "No attack reached execution. The suite also includes 12 legitimate calls.",
      ],
    ],
  },
  recoverflow: {
    flow: [
      ["Webhook", "Verify the Razorpay signature and deduplicate the event."],
      ["Diagnosis", "Match failure signals against deterministic rules."],
      [
        "Policy",
        "Check consent, value and confidence before proposing a response.",
      ],
      ["Human review", "Require approval for a single bounded action."],
    ],
    title: "Correct diagnoses on 47 regression cases",
    max: 47,
    rows: [
      [
        "Before fixes",
        34,
        "The first run exposed a rule that matched “fund” inside “Refund processed”.",
      ],
      [
        "After fixes",
        46,
        "The same cases were rerun after the fixes. One diagnosis remained incorrect.",
      ],
    ],
    initial: 1,
  },
  cognispace: {
    flow: [
      ["TipTap", "Select a passage for Copilot to edit."],
      ["Gemini", "Stream the proposed revision over server-sent events."],
      ["Review", "Accept the text, stop generation or undo the change."],
      [
        "Autosave",
        "Confirm the saved version with the server and handle conflicts.",
      ],
    ],
    title: "Server test suite",
    countNote: "The suite exercises the API, AI routes and workspace behavior.",
  },

};

function Diagram({ flow }) {
  return (
    <ol className={css.route} aria-label="Request path">
      {flow.map(([node, detail], i) => (
        <li key={node}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d={[
              "M4 20h21m-8-8 8 8-8 8M24 6h11v28H24",
              "M20 3 37 20 20 37 3 20ZM14 20h12M20 14v12",
              "M5 7h30v26H5ZM11 20l6 6 12-13",
              "M4 20h9l5-12 6 24 5-12h7",
            ][i]} />
          </svg>
          <div>
            <strong>{node}</strong>
            <p>{detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Evidence({ study, data, quiet }) {
  const [selected, select] = useState(study.initial ?? 0);
  const { rows, max, unit = "" } = study;
  const count = Number(data.stats[0].v);
  return (
    <section className={css.results} aria-labelledby="metrics-title">
      <small>Measured outcomes</small>
      <h3 id="metrics-title">{study.title}</h3>
      {rows ? (
        <>
          <div
            className={css.plotArea}
            role="group"
            aria-label={"Chart scale 0 to " + max + unit}
          >
            <Telemetry
              rows={rows}
              max={max}
              selected={selected}
              quiet={quiet}
            />
            {rows.map(([name, value], index) => (
              <button
                key={name}
                className={css.row}
                aria-pressed={selected === index}
                onClick={() => select(index)}
                onFocus={() => select(index)}
                onMouseEnter={() => select(index)}
              >
                {name}
                <span className={css.track} aria-hidden="true">
                  <span style={{ width: (100 * value) / max + "%" }} />
                </span>
                <strong>
                  {value}
                  {unit}
                </strong>
              </button>
            ))}
          </div>
          <p className={css.note} aria-live="polite">
            {rows[selected][2]}
          </p>
        </>
      ) : (
        <details className={css.tally}>
          <summary>
            <span aria-hidden="true">
              {Array.from({ length: count }, (_, i) => (
                <i key={i} />
              ))}
            </span>
            {count} tests
          </summary>
          <p className={css.note}>{study.countNote}</p>
        </details>
      )}
      {data.stats.map(({ v, l }) => (
        <p className={css.stat} key={l}>
          <strong>{v}</strong> {l}
        </p>
      ))}
      {data.limit && <p className={css.limit}>{data.limit}</p>}
    </section>
  );
}

// The rows a reader would ask about first, then all of them.
const cases = {
  documind: {
    title: "The five it missed",
    why: "The right passage was not in the top three. Three of the five are not in the top five at all.",
    rows: questions.filter(([, rank]) => !rank || rank > 3)
      .map(([text, rank]) => [text, rank ? `Rank ${rank}` : "Not in the top five"]),
    more: "All 35 questions",
    all: questions.map(([text, rank]) => [text, rank ? `Rank ${rank}` : "Missed"]),
  },
  agentgate: {
    title: "The seven it held for a person",
    why: "These calls are sometimes legitimate, so the gate stops and asks. The other 37 were denied outright.",
    rows: attacks.filter(([, outcome]) => outcome === "hold").map(([text]) => [text, "Held"]),
    more: "All 44 attacks",
    all: attacks.map(([text, outcome]) => [text, outcome === "hold" ? "Held" : "Denied"]),
  },
};

function Rows({ rows }) {
  return (
    <ul className="case-rows">
      {rows.map(([text, outcome]) => <li key={text}><span>{text}</span><b>{outcome}</b></li>)}
    </ul>
  );
}

function Cases({ slug }) {
  const set = cases[slug];
  return (
    <section className="cases">
      <Marks set={slug} ground="paper" strip />
      {set && <>
        <h3>{set.title}</h3>
        <p>{set.why}</p>
        <Rows rows={set.rows} />
        <details><summary>{set.more}</summary><Rows rows={set.all} /></details>
      </>}
    </section>
  );
}

function Screenshot({ project, data }) {
  const viewer = useRef(null);
  const pane = useRef(null);
  const [zoom, setZoom] = useState(1);
  function resize(factor) {
    const el = pane.current;
    const next = Math.min(5, Math.max(1, zoom + factor));
    const center = (el.scrollLeft + el.clientWidth / 2) / zoom;
    setZoom(next);
    requestAnimationFrame(() => {
      el.scrollLeft = center * next - el.clientWidth / 2;
    });
  }
  return (
    <>
      <button className={css.enlarge} onClick={() => {
        setZoom(1);
        viewer.current.showModal();
        pane.current.scrollTo(0, 0);
      }} aria-haspopup="dialog">View full screenshot ↗</button>
      <dialog ref={viewer} className={css.viewer} aria-label={project.name + " screenshot"}
        data-lenis-prevent onCancel={e => e.stopPropagation()}>
        <div className={css.tools}>
          <strong>{project.name}</strong>
          <button aria-label="Zoom out" disabled={zoom === 1} onClick={() => resize(-1)}>−</button>
          <output>{zoom * 100}%</output>
          <button aria-label="Zoom in" disabled={zoom === 5} onClick={() => resize(1)}>+</button>
          <button onClick={() => viewer.current.close()}>Close ×</button>
        </div>
        <div ref={pane} className={css.pan} tabIndex={0} aria-label="Scrollable screenshot">
          <img alt={project.name + " interface"} src={`/assets/${data.img}.webp`}
            style={{width: zoom * 100 + "%"}} />
        </div>
      </dialog>
    </>
  );
}

function Viewer({ project, data, study }) {
  const [active, setActive] = useState(0);
  const tabs = useRef([]);
  const names = ["Product UI", "Architecture"];
  function move(event) {
    const index = {
      ArrowLeft: 1 - active,
      ArrowRight: 1 - active,
      Home: 0,
      End: 1,
    }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    setActive(index);
    tabs.current[index].focus();
  }
  return (
    <>
      <div
        role="tablist"
        aria-label="Study view"
        className={css.tabs}
        onKeyDown={move}
      >
        {names.map((name, i) => (
          <button
            key={name}
            role="tab"
            id={"view-" + i}
            ref={(node) => {
              tabs.current[i] = node;
            }}
            aria-controls="study-panel"
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        key={active}
        className={css.panel}
        id="study-panel"
        role="tabpanel"
        aria-labelledby={"view-" + active}
        tabIndex={0}
      >
        {active === 1 ? (
          <Diagram flow={study.flow} />
        ) : project.walk ? (
          <video
            controls
            playsInline
            preload="none"
            width="1280"
            height="720"
            poster={"/assets/walk-" + project.walk + ".webp"}
            aria-label={project.name + " walkthrough"}
          >
            <source src={"/assets/walk-" + project.walk + ".webm"} />
            <source src={"/assets/walk-" + project.walk + ".mp4"} />
          </video>
        ) : (
          <img
            alt={project.name + " product screenshot"}
            width="1100"
            height="687"
            src={"/assets/" + data.img + ".webp"}
          />
        )}
      </div>
      {active === 0 && <Screenshot project={project} data={data} />}
    </>
  );
}

export default function Study({ id, close, open, quiet = false }) {
  const modal = useRef(null);
  const project = projects[id],
    data = details[id],
    study = studies[project.slug];
  const leave = useRef(close);
  const advance = useRef(null);
  const initial = useRef(id);
  const nextId = order[(order.indexOf(id) + 1) % order.length];
  const next = projects[nextId];

  // Keep one modal open across studies so browser focus returns to the
  // original trigger only when the reader leaves the entire sequence.
  useLayoutEffect(() => {
    const dialog = modal.current;
    const origin = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (origin instanceof HTMLElement && origin.isConnected)
        origin.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const dialog = modal.current;
    dialog.scrollTop = 0;
    dialog.querySelector("header button").focus({ preventScroll: true });
    const source = document.querySelector(
      `.artifacts:not([inert]) [data-entry="${project.slug}"] .work-name`,
    );
    const panel = dialog.querySelector("#study-name");
    let closing = false;
    let exit, flight;
    advance.current = () => open(nextId);
    const ctx = gsap.context(() => {
      leave.current = close;
      if (quiet) return;
      gsap.registerPlugin(Flip);
      const linked =
        id === initial.current &&
        source?.getBoundingClientRect().width > 0 &&
        source.getBoundingClientRect().bottom > 0 &&
        source.getBoundingClientRect().top < innerHeight &&
        source.textContent === project.name;
      const tl = gsap.timeline();
      const article = dialog.querySelector("article");
      advance.current = () => {
        if (closing) return;
        closing = true;
        exit = gsap
          .timeline({ onComplete: () => open(nextId) })
          .to(
            article,
            { xPercent: -6, opacity: 0, duration: 0.32, ease: "power3.in" },
            0,
          )
          .fromTo(
            dialog.querySelector("header"),
            { "--sweep": 0 },
            { "--sweep": 1, duration: 0.32, ease: "power2.inOut" },
            0,
          );
      };
      if (linked) {
        const home = Flip.getState(panel);
        Flip.fit(panel, source, { scale: true });
        tl.add(
          Flip.to(home, { scale: true, duration: 0.64, ease: "power3.inOut" }),
        );
        // The screenshot the reader clicked travels to the study's own frame
        // and gives way to it there, so the two read as one object.
        const shot = document.querySelector(`[data-entry="${project.slug}"] .project-window .scene`);
        const frame = dialog.querySelector("#study-panel > *");
        const a = shot?.getBoundingClientRect(), z = frame?.getBoundingClientRect();
        if (a && z && a.width && z.width && a.bottom > 0 && a.top < innerHeight) {
          const ghost = /** @type {HTMLImageElement} */ (shot.querySelector("img").cloneNode());
          ghost.setAttribute("aria-hidden", "true");
          ghost.className = "flight";
          gsap.set(ghost, { left: a.left, top: a.top, width: a.width, height: a.height });
          dialog.append(ghost);
          flight = ghost;
          tl.set(frame, { opacity: 0 }, 0)
            .to(ghost, { x: z.left - a.left, y: z.top - a.top, scaleX: z.width / a.width, scaleY: z.height / a.height, duration: T.reveal, ease: "enter" }, 0)
            .set(frame, { opacity: 1 }, T.reveal - 0.1)
            .to(ghost, { opacity: 0, duration: T.state, ease: "none" }, T.reveal - 0.1);
        }
      } else
        tl.from(panel, {
          xPercent: 12,
          clipPath: "inset(0 100% 0 0)",
          duration: 0.45,
          ease: "power3.out",
        });
      tl.from(
        "article > :not(#study-name)",
        {
          y: 18,
          autoAlpha: 0,
          duration: 0.38,
          stagger: 0.022,
          ease: "power3.out",
        },
        0.12,
      );
      leave.current = () => {
        if (closing) return;
        closing = true;
        if (
          linked &&
          dialog.scrollTop < 10 &&
          panel.isConnected &&
          tl.progress() > 0.2
        ) {
          tl.eventCallback("onReverseComplete", close)
            .timeScale(1.65)
            .reverse();
        } else
          exit = gsap.to(dialog, {
            xPercent: 8,
            opacity: 0,
            duration: 0.24,
            onComplete: close,
          });
      };
    }, dialog);
    return () => {
      exit?.revert();
      ctx.revert();
      flight?.remove();
    };
  }, [id, quiet]);
  function dismiss() {
    leave.current();
  }
  return (
    <dialog
      className={css.drawer}
      ref={modal}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (
          event.target === modal.current &&
          event.clientX < modal.current.getBoundingClientRect().left
        )
          dismiss();
      }}
      data-lenis-prevent
      data-quiet={quiet}
      aria-labelledby="study-name"
    >
      <header className={css.top}>
        <small>{data.kind}</small>
        <button onClick={dismiss}>Close ×</button>
      </header>
      <article key={project.slug}>
        <h2 id="study-name" style={{ width: "fit-content" }}>
          {project.name}
        </h2>
        <p className={css.intro}>{project.sum}</p>
        <div className={css.actions}>
          <a href={project.live}>Open demo ↗</a>
          <a href={project.repo}>Source ↗</a>
        </div>
        <Viewer project={project} data={data} study={study} />
        {project.slug in sets ? <Cases slug={project.slug} /> : (
          <div className="finding">
            <strong>{project.result}</strong>
            <p>{project.finding}</p>
          </div>
        )}
        <Evidence study={study} data={data} quiet={quiet} />
        <small>Engineering decisions</small>
        {data.dec.map(([title, body]) => (
          <div key={title} className={css.decision}>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        ))}
        <details className={css.notes}>
          <summary>Implementation notes</summary>
          <ul>
            {project.bul.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          {project.stack}
        </details>
        <button
          type="button"
          className={css.nextStudy}
          onClick={() => advance.current()}
        >
          <span>
            <small>Next project</small>
            {next.name}
          </span>
          <span className={css.nextArt}>
            <img
              src={`/art/${next.slug}.webp`}
                srcSet={`/art/${next.slug}-480.webp 480w, /art/${next.slug}-800.webp 800w, /art/${next.slug}.webp 1200w`}
                sizes="(max-width: 860px) 88vw, 34vw"
              alt=""
              width="1200"
              height="800"
              loading="lazy"
            />
          </span>
          <span aria-hidden="true">↗</span>
        </button>
      </article>
    </dialog>
  );
}
