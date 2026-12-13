import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { projects } from "./projects";
export const order = [2, 3, 1, 0, 4];
export const experiments = [
  {
    id: "tinygpt",
    name: "TinyGPT",
    kind: "Train a transformer",
    description:
      "Generate a weather poem in your browser. Inspect attention and predict the next token.",
  },
  {
    id: "evalkit",
    name: "evalkit",
    kind: "Evaluate answers",
    description:
      "Replay 36 questions. Retrieval gained 34.6 exact-match points on the 26 answerable queries.",
  },
];
function Counter({ value, digits = 0, active, quiet }) {
  const node = useRef(null);
  useEffect(() => {
    if (!active || quiet) {
      node.current.textContent = value.toFixed(digits);
      return;
    }
    const tween = gsap.fromTo(
      node.current,
      { textContent: 0 },
      {
        textContent: value,
        duration: 1.1,
        ease: "power3.out",
        modifiers: { textContent: (n) => Number(n).toFixed(digits) },
      },
    );
    return () => {
      tween.kill();
    };
  }, [active, quiet, value, digits]);
  return <span ref={node}>{value.toFixed(digits)}</span>;
}
export function LabLinks({ play, active, quiet }) {
  const timing = { active, quiet };
  return (
    <>
      <button onClick={play} className="playlink">
        Retrieval playground ↗{" "}
        <small>
          <Counter value={6} {...timing} /> notes
        </small>
      </button>
      {experiments.map(({ id, name, description }, i) => (
        <div className="experiment" key={id}>
          <a href={"/labs/" + id + "/"}>
            <small>0{i + 6}</small>
            {name}
            <em>↗</em>
          </a>
          <p>
            {i === 0 ? (
              <>
                Generate locally ·{" "}
                <Counter value={0.355} digits={4} {...timing} /> bits/byte on
                synthetic validation · 12 tests
              </>
            ) : (
              <>
                Inspect retrieval failures and refusals across 36 questions · 52
                tests
              </>
            )}
          </p>
          <div className="links">
            <a href={"/labs/" + id + "/"}>Live demo ↗</a>
            <a href={"https://github.com/karthik1122-code/" + id}>GitHub ↗</a>
            {i === 1 && <a href="/studies/evalkit-report.html">Report ↗</a>}
          </div>
        </div>
      ))}
    </>
  );
}
export function Directory({ exit, open, jump }) {
  const modal = useRef(null);
  const [query, search] = useState("");
  const matches = (text) =>
    text.toLowerCase().includes(query.trim().toLowerCase());
  useEffect(() => {
    const d = modal.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="directory"
      ref={modal}
      onCancel={exit}
      aria-label="Portfolio index"
      data-lenis-prevent
    >
      <div className="dirhead">
        <small>Karthik Uppari &nbsp; / &nbsp; ( Index )</small>
        <button onClick={exit}>Close ×</button>
      </div>
      <div className="links">
        {[
          "Introduction",
          "Inside a request",
          "Selected work",
          "Laboratory",
          "Experience",
          "Skills",
          "Contact",
        ].map((label, i) => (
          <button key={label} onClick={() => jump(i)}>
            {label} ↓
          </button>
        ))}
      </div>
      <input
        className="lookup"
        type="search"
        placeholder="Find projects, skills or experiments"
        aria-label="Search the index"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      {![...projects, ...experiments].some((item) =>
        matches(Object.values(item).join(" ")),
      ) && <p>No matching projects.</p>}
      {order.map((id, i) => (
        <div
          className="entry"
          hidden={!matches(Object.values(projects[id]).join(" "))}
          key={id}
        >
          <small>0{i + 1}</small>
          <button onClick={() => open(id)}>{projects[id].name}</button>
          <a aria-label={projects[id].name + " demo"} href={projects[id].live}>
            Demo ↗
          </a>
          <a
            aria-label={projects[id].name + " GitHub"}
            href={projects[id].repo}
          >
            GitHub ↗
          </a>
        </div>
      ))}
      {experiments.map(({ id, name }, i) => (
        <div
          className="entry"
          hidden={!matches(Object.values(experiments[i]).join(" "))}
          key={id}
        >
          <small>0{i + 6}</small>
          <a href={"/labs/" + id + "/"}>{name}</a>
          <a href={"/labs/" + id + "/"}>Demo ↗</a>
          <a href={"https://github.com/karthik1122-code/" + id}>GitHub ↗</a>
        </div>
      ))}
      <div className="links">
        <button onClick={() => open("lab")}>Retrieval playground ↗</button>
        <a href="/assets/Karthik_Uppari_Resume.pdf">Résumé ↗</a>
        <a href="mailto:upparikarthik505@gmail.com">Email ↗</a>
      </div>
    </dialog>
  );
}
