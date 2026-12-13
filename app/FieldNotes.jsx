import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const history = [
  [
    "Aug – Sep 2024",
    "T-Works",
    "IoT and Robotics Prototype Developer",
    "I calibrated sensors, wired them to a model and tested smart street-light prototypes.",
  ],
  [
    "Apr – Jul 2024",
    "Airbac Labs",
    "Student Intern",
    "I learned Python and machine learning by building prediction models with stock-market data.",
  ],
  [
    "2025 – 2029",
    "NIAT, Hyderabad",
    "B.Tech · Computer Science (AI/ML)",
    "9.52 SGPA in semester 3. Coursework in C++, Python, algorithms and machine learning.",
  ],
  ["2023 – 2025", "Texas International", "Class XII", "90.5%"],
];
export function Experience({ exit, quiet }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    const ctx = gsap.context(() => {
      if (!quiet)
        gsap.from(".record", {
          y: 20,
          opacity: 0,
          stagger: 0.055,
          duration: 0.46,
          ease: "power3.out",
        });
    }, d);
    return () => {
      ctx.revert();
      d.close();
    };
  }, [quiet]);
  return (
    <dialog
      className="directory background"
      ref={ref}
      onCancel={exit}
      data-lenis-prevent
      aria-labelledby="experience-title"
    >
      <div className="dirhead">
        <small>Karthik Uppari</small>
        <button onClick={exit}>Close ×</button>
      </div>
      <h2 id="experience-title">
        Experience<em>.</em>
      </h2>
      {history.map(([date, name, role, text]) => (
        <div className="record" key={name}>
          <small>{date}</small>
          <div>
            <strong>{name}</strong>
            <p>{role}</p>
          </div>
          <p>{text}</p>
        </div>
      ))}
      <h3>Skills</h3>
      {[
        [
          "AI & retrieval",
          "Python, PyTorch, BM25, LSA, evaluation",
          "documind",
          "DocuMind",
        ],
        [
          "Systems",
          "Node.js, Express, PostgreSQL, event sourcing",
          "agentgate",
          "AgentGate",
        ],
        [
          "Interfaces",
          "React, TipTap, streaming over SSE, MongoDB",
          "cognispace",
          "CogniSpace",
        ],
      ].map(([label, stack, slug, name]) => (
        <div className="record" key={label}>
          <small>{label}</small>
          <p>{stack}</p>
          <a href={"#" + slug} onClick={exit}>
            {name} ↗
          </a>
        </div>
      ))}
      <div className="links">
        <a href="/assets/Karthik_Uppari_Resume.pdf">Download résumé ↗</a>
      </div>
    </dialog>
  );
}

const runs = [
  "bm25-flan-t5-base",
  "flan-t5-base-closed-book",
  "bm25-flan-t5-small",
  "bm25-extractive",
];
const labels = ["Base + BM25", "Base only", "Small + BM25", "Extractive"];
const normal = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");
export function Replay({ active }) {
  const [data, setData] = useState(null),
    [a, A] = useState(0),
    [b, B] = useState(1);
  useEffect(() => {
    if (!active || data) return;
    const ctrl = new AbortController();
    fetch("/labs/evalkit/express.json", { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((rows) => setData(rows.filter((q) => q.references.length)))
      .catch(() => {
        if (!ctrl.signal.aborted) setData([]);
      });
    return () => ctrl.abort();
  }, [active, data]);
  if (!data?.length)
    return (
      <p className="lab-intro">
        {data ? (
          <a href="/labs/evalkit/">Open the full report ↗</a>
        ) : (
          "Loading saved predictions…"
        )}
      </p>
    );
  const hits = (i) =>
    data.filter((q) =>
      q.references.some(
        (r) => normal(r) === normal(q.runs[runs[i]].answer ?? ""),
      ),
    ).length;
  const x = hits(a),
    y = hits(b),
    delta = (100 * (x - y)) / data.length;
  function select(title, value, change) {
    return (
      <select
        aria-label={title}
        value={value}
        onChange={(e) => change(Number(e.target.value))}
      >
        {labels.map((l, i) => (
          <option key={l} value={i}>
            {l}
          </option>
        ))}
      </select>
    );
  }
  return (
    <div className="replay">
      <small>
        Exact match · {data.length} answerable questions · saved runs
      </small>
      <div>
        {select("Candidate", a, A)}
        <button
          aria-label="Swap runs"
          onClick={() => {
            A(b);
            B(a);
          }}
        >
          ⇄
        </button>
        {select("Baseline", b, B)}
      </div>
      <output aria-live="polite">
        <b>
          {delta > 0 ? "+" : ""}
          {delta.toFixed(1)} pp
        </b>{" "}
        {x} vs {y} correct <a href="/labs/evalkit/">Inspect answers ↗</a>
      </output>
    </div>
  );
}
