import { useEffect, useState } from "react";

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
const skills = [
  [
    "Retrieval",
    "Python · BM25 · LSA · Reciprocal rank fusion",
    "documind",
    "DocuMind",
  ],
  [
    "Machine learning",
    "PyTorch · Tokenization · Causal attention",
    "tinygpt",
    "TinyGPT",
  ],
  [
    "Evaluation",
    "Exact match · Token F1 · Paired bootstrap",
    "evalkit",
    "evalkit",
  ],
  [
    "Backend",
    "Node.js · Express · PostgreSQL · Webhooks",
    "recoverflow",
    "RecoverFlow",
  ],
  [
    "Interfaces",
    "React · TipTap · Server-sent events · MongoDB",
    "cognispace",
    "CogniSpace",
  ],
  [
    "Agent systems",
    "Policy checks · Event sourcing · Approval flows",
    "agentgate",
    "AgentGate",
  ],
];
export function Experience() {
  return (
    <>
      <section className="chapter history" aria-labelledby="experience-title">
        <div className="sheet">
          <div className="sheet-head">
            <h2 className="mask" id="experience-title">
              <b>
                Experience<em>.</em>
              </b>
            </h2>
            <a href="/assets/Karthik_Uppari_Resume.pdf">Résumé ↗</a>
          </div>
          {history.map(([date, name, role, text], i) => (
            <div key={name}>
              {i === 2 && <h3>Education</h3>}
              <div className="record">
                <small>{date}</small>
                <div>
                  <strong>{name}</strong>
                  <p>{role}</p>
                </div>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="chapter skills" aria-labelledby="skills-title">
        <div className="sheet">
          <div className="sheet-head">
            <h2 className="mask" id="skills-title">
              <b>
                Skills<em>.</em>
              </b>
            </h2>
            <p>Where I used them ↓</p>
          </div>
          {skills.map(([label, stack, slug, name]) => (
            <a
              key={slug}
              className="skill-line"
              href={
                slug === "tinygpt" || slug === "evalkit"
                  ? "/labs/" + slug + "/"
                  : "#" + slug
              }
            >
              <strong>{label}</strong>
              <span>{stack}</span>
              <small>{name} ↗</small>
            </a>
          ))}
        </div>
      </section>
    </>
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
      <ol className="scores" aria-label="Exact match by run">
        {[
          [a, x],
          [b, y],
        ].map(([id, hits], i) => (
          <li key={i}>
            <span>{labels[id]}</span>
            <span className="meter" aria-hidden="true">
              <i style={{ transform: "scaleX(" + hits / data.length + ")" }} />
            </span>
            <span>{((100 * hits) / data.length).toFixed(1)}%</span>
          </li>
        ))}
      </ol>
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
