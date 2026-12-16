import gsap from "gsap";
import { prefersReducedMotion } from "./motion";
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
export function LabLinks({ active, quiet }) {
  const timing = { active, quiet };
  return (
    <>
      {experiments.map(({ id, name, description }, i) => (
        <div className="experiment" key={id}>
          <a href={"/labs/" + id + "/"}>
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
  const [category, filter] = useState("All");
  const matches = (text) =>
    text.toLowerCase().includes(query.trim().toLowerCase());
  const entries = [
    ...order.map((id, i) => ({
      item: projects[id],
      id,
      slug: projects[id].slug,
      number: i + 1,
      category: "Projects",
    })),
    ...experiments.map((item, i) => ({
      item,
      id: null,
      slug: item.id,
      number: i + 6,
      category: "AI Labs",
    })),
  ];
  const visible = entries.filter(
    (entry) =>
      (category === "All" || entry.category === category) &&
      matches(Object.values(entry.item).join(" ")),
  );
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const rows = modal.current.querySelectorAll(".entry");
      if (rows.length)
        gsap.from(rows, {
          opacity: 0.25,
          y: 12,
          stagger: 0.045,
          duration: 0.38,
          ease: "power3.out",
        });
    }, modal);
    return () => ctx.revert();
  }, [category]);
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
          "Selected work",
          "Inside a request",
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
      <div className="index-types" role="group" aria-label="Filter projects">
        {["All", "Projects", "AI Labs"].map((type) => (
          <button
            key={type}
            aria-pressed={category === type}
            onClick={() => filter(type)}
          >
            {type}
          </button>
        ))}
        <small aria-live="polite">
          {visible.length} / {entries.length}
        </small>
      </div>
      {!visible.length && <p>No matching projects.</p>}
      {visible.map(({ item, id, slug, number }) => {
        const demo = id === null ? `/labs/${slug}/` : projects[id].live;
        return (
          <div className="entry" key={slug}>
            <small>0{number}</small>
            {id === null ? (
              <a href={demo}>{item.name}</a>
            ) : (
              <button onClick={() => open(id)}>{item.name}</button>
            )}
            <img
              src={`/art/${slug}.webp`}
                srcSet={`/art/${slug}-480.webp 480w, /art/${slug}-800.webp 800w, /art/${slug}.webp 1200w`}
                sizes="(max-width: 860px) 28vw, 130px"
              loading="lazy"
              alt=""
              width="1200"
              height="800"
            />
            <a aria-label={item.name + " demo"} href={demo}>
              Demo ↗
            </a>
            <a
              aria-label={item.name + " GitHub"}
              href={`https://github.com/karthik1122-code/${slug}`}
            >
              GitHub ↗
            </a>
          </div>
        );
      })}
      <div className="links">
        <button onClick={() => open("lab")}>Retrieval playground ↗</button>
        <a href="/assets/Karthik_Uppari_Resume.pdf">Résumé ↗</a>
        <a href="mailto:upparikarthik505@gmail.com">Email ↗</a>
      </div>
    </dialog>
  );
}
