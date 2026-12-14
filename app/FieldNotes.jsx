import { About, Services } from "./Atlas";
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
        <About />
        <div className="history-band" aria-hidden="true">
          <div>
            {[0, 1, 2, 3].map((i) => (
              <span key={i}>
                Experience <i>✳</i> <em>Education</em> <i>✳</i>{" "}
              </span>
            ))}
          </div>
        </div>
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
        <Services />
        <div className="sheet">
          <div className="sheet-head">
            <h2 className="mask" id="skills-title">
              <b>
                Skills<em>.</em>
              </b>
            </h2>
            <p>Where I used them ↓</p>
          </div>
          <div className="skill-preview" aria-hidden="true">
            <div>
              {skills.map(([, , slug]) => (
                <img
                  key={slug}
                  src={`/art/${slug}.webp`}
                  alt=""
                  width="1200"
                  height="800"
                  loading="lazy"
                />
              ))}
            </div>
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
              <small>
                <img
                  className="skill-still"
                  src={`/art/${slug}.webp`}
                  width="1200"
                  height="800"
                  loading="lazy"
                  alt=""
                />
                {name} ↗
              </small>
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
    [frame, seek] = useState(0),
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
  const answer = (q, id) => q.runs[runs[id]].answer ?? "";
  const matched = (q, id) =>
    q.references.some((r) => normal(r) === normal(answer(q, id)));
  const hits = (id) => data.filter((q) => matched(q, id)).length;
  const question = data[frame];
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
      <section className="reel" aria-label="Saved answers">
        <label htmlFor="seek-answer">
          Question {frame + 1} / {data.length}
        </label>
        <div className="tracks">
          {[a, b].map((id, lane) => (
            <div key={lane} aria-hidden="true">
              {data.map((q, i) => (
                <i
                  key={q.id}
                  data-hit={matched(q, id)}
                  data-current={i === frame}
                />
              ))}
            </div>
          ))}
          <input
            type="range"
            id="seek-answer"
            min="1"
            max={data.length}
            value={frame + 1}
            onChange={(event) => seek(Number(event.target.value) - 1)}
          />
        </div>
        <small>Filled marks show exact matches. Drag to inspect.</small>
        <article aria-live="polite" aria-atomic="true">
          <h4>{question.question}</h4>
          <div>Accepted: {question.references.join(" / ")}</div>
          {[a, b].map((id, lane) => (
            <div key={lane} className="prediction">
              <strong>
                {labels[id]} · {matched(question, id) ? "Match" : "Miss"}
              </strong>
              <span key={frame + "-" + id}>
                {answer(question, id) || "No answer"}
              </span>
            </div>
          ))}
        </article>
      </section>
    </div>
  );
}
