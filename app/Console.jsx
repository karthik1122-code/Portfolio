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
    return () => { tween.kill(); };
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
                Retrieval gained +
                <Counter value={34.6} digits={1} {...timing} /> points on 26
                answerable questions · 52 tests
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
        <button onClick={exit}>Return to spatial ×</button>
      </div>
      <div className="links">
        {[
          "The Signal",
          "Inside a request",
          "Selected work",
          "Laboratory",
          "Contact",
        ].map((label, i) => (
          <button key={label} onClick={() => jump(i)}>
            {label} ↓
          </button>
        ))}
      </div>
      {order.map((id, i) => (
        <div className="entry" key={id}>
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
        <div className="entry" key={id}>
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

export function Sound() {
  const ctx = useRef(null);
  const [enabled, set] = useState(false);
  useEffect(
    () => () => {
      ctx.current?.close();
    },
    [],
  );
  useEffect(() => {
    if (!enabled) return;
    let last = 0;
    function play(e) {
      const item = e.target.closest("button,a,summary");
      if (!item || item.contains(e.relatedTarget)) return;
      const c = ctx.current,
        t = c.currentTime;
      if (t - last < 0.045) return;
      last = t;
      const hit = e.type === "click";
      const tone = c.createOscillator(),
        amp = c.createGain(),
        filter = c.createBiquadFilter();
      tone.type = "triangle";
      tone.frequency.setValueAtTime(hit ? 1140 : 640, t);
      tone.frequency.exponentialRampToValueAtTime(hit ? 190 : 380, t + 0.045);
      filter.type = "lowpass";
      filter.frequency.value = hit ? 1600 : 720;
      filter.Q.value = 2;
      amp.gain.setValueAtTime(0.0001, t);
      amp.gain.exponentialRampToValueAtTime(hit ? 0.049 : 0.018, t + 0.003);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.072);
      tone.connect(filter).connect(amp).connect(c.destination);
      tone.start(t);
      tone.stop(t + 0.08);
    }
    document.addEventListener("pointerover", play);
    document.addEventListener("click", play);
    return () => {
      document.removeEventListener("pointerover", play);
      document.removeEventListener("click", play);
    };
  }, [enabled]);
  return (
    <button
      aria-pressed={enabled}
      onClick={async () => {
        if (!enabled) {
          if (!window.AudioContext) return;
          ctx.current ??= new AudioContext();
          await ctx.current.resume();
        } else await ctx.current.suspend();
        set(!enabled);
      }}
    >
      Sound {enabled ? "on" : "off"}
    </button>
  );
}
