"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Vector2 } from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { projects, details } from "./projects";
import { mount } from "./play";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const order = [2, 3, 1, 0, 4];
const email = "upparikarthik505@gmail.com";
const chapters = ["Origin", "Method", "Index", "Contact"];
const notes = [
  "I build tools that show their sources.",
  "I measure what they miss.",
  "And before an agent acts, I check what it can change.",
];

function Study({ id, close }) {
  const modal = useRef(null);
  const project = projects[id],
    data = details[id];
  useEffect(() => {
    const dialog = modal.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={modal}
      onCancel={close}
      data-lenis-prevent
      aria-labelledby="study-name"
    >
      <button className="close" onClick={close}>
        Close ×
      </button>
      <small>{data.kind}</small>
      <h2 id="study-name">{project.name}</h2>
      <p>{project.sum}</p>
      <div className="links">
        <a href={project.live}>Open demo ↗</a>
        <a href={project.repo}>Source ↗</a>
      </div>
      {project.walk ? (
        <video
          controls
          playsInline
          preload="none"
          poster={"/assets/walk-" + project.walk + ".webp"}
          aria-label={project.name + " walkthrough"}
        >
          <source src={"/assets/walk-" + project.walk + ".webm"} />
          <source src={"/assets/walk-" + project.walk + ".mp4"} />
        </video>
      ) : (
        <img alt={project.name} src={"/assets/" + data.img + ".webp"} />
      )}
      {data.dec.map(([title, body]) => (
        <div key={title}>
          <h3>{title}</h3>
          <p>{body}</p>
        </div>
      ))}
      <h3>Measured outcomes</h3>
      {data.stats.map((s) => (
        <p key={s.l}>
          <strong>{s.v}</strong> {s.l}
        </p>
      ))}
      <p>{data.limit}</p>
      <details>
        <summary>Implementation notes</summary>
        <ul>
          {project.bul.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        {project.stack}
      </details>
    </dialog>
  );
}

export default function Home() {
  const signals = useRef({ chapter: 0, speed: 0, cursor: new Vector2() });
  const [still, setStill] = useState(true),
    [paused, setPaused] = useState(false);
  const [study, setStudy] = useState(null),
    [preview, setPreview] = useState(null);
  const [copy, setCopy] = useState("Copy email"),
    [chapter, setChapter] = useState(0);
  const lab = useRef(null),
    coords = useRef(null),
    ghost = useRef(null),
    picture = useRef(null);
  useEffect(() => {
    mount(lab.current);
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setStill(query.matches);
    change();
    query.addEventListener("change", change);
    function hash() {
      const id = projects.findIndex((p) => p.slug === location.hash.slice(1));
      setStudy(id < 0 ? null : id);
    }
    hash();
    window.addEventListener("hashchange", hash);
    return () => {
      query.removeEventListener("change", change);
      window.removeEventListener("hashchange", hash);
    };
  }, []);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const s = signals.current;
    const sections = [...document.querySelectorAll("[data-chapter]")];
    const track = () => {
      const mid = innerHeight * 0.5;
      const index = sections.findLastIndex(
        (el) => el.getBoundingClientRect().top <= mid,
      );
      setChapter(Math.max(0, index));
    };
    track();
    window.addEventListener("scroll", track, { passive: true });
    const context = gsap.context(() => {
      sections.forEach((section, i) => {
        if (i < 3)
          ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: "bottom top",
            onUpdate: (t) => {
              if (t.isActive) s.chapter = i + t.progress;
            },
            onLeave: () => {
              s.chapter = i + 1;
            },
            onLeaveBack: () => {
              s.chapter = i;
            },
          });
      });
      if (still || paused) return;
      gsap.fromTo(
        ".name b",
        { yPercent: 114, rotate: 4 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.1,
          stagger: 0.11,
          ease: "power4.out",
        },
      );
      gsap.to(".name", {
        yPercent: -26,
        scrollTrigger: {
          trigger: "#origin",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.fromTo(
        ".phrase span",
        { opacity: 0.21 },
        {
          opacity: 1,
          stagger: 0.13,
          scrollTrigger: {
            trigger: ".phrase",
            start: "top 82%",
            end: "bottom 57%",
            scrub: 0.4,
          },
        },
      );
      gsap.fromTo(
        ".line",
        { y: 42, opacity: 0.1 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.06,
          scrollTrigger: {
            trigger: ".index",
            start: "top 85%",
            end: "top 28%",
            scrub: 0.35,
          },
        },
      );
      gsap.fromTo(
        ".outro",
        { xPercent: -13 },
        {
          xPercent: 0,
          scrollTrigger: {
            trigger: "#contact",
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
          },
        },
      );
    });
    if (still || paused)
      return () => {
        context.revert();
        window.removeEventListener("scroll", track);
      };
    const lenis = new Lenis({
      duration: 1.08,
      anchors: true,
      allowNestedScroll: true,
    });
    const tick = (t) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    let last = performance.now(),
      x = 0,
      y = 0;
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now(),
        dt = Math.max(8, now - last);
      s.speed = Math.min(
        1,
        (Math.hypot(e.clientX - x, e.clientY - y) / dt) * 0.45,
      );
      x = e.clientX;
      y = e.clientY;
      last = now;
      s.cursor.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2);
      coords.current.textContent =
        "X " +
        String(Math.round(x)).padStart(4, "0") +
        "   Y " +
        String(Math.round(y)).padStart(4, "0");
      const button = e.target.closest("button,a,summary");
      const box = button?.getBoundingClientRect();
      const magnet = box && box.width < 250;
      gsap.to(ghost.current, {
        x: magnet ? x * 0.65 + (box.left + box.width / 2) * 0.35 : x,
        y: magnet ? y * 0.65 + (box.top + box.height / 2) * 0.35 : y,
        scale: button ? 2.4 : 1,
        opacity: 1,
        duration: 0.22,
        overwrite: true,
      });
      if (picture.current) {
        gsap.to(picture.current, {
          y: Math.max(-110, Math.min(110, y - innerHeight / 2)) * 0.65,
          rotation: s.cursor.x * 4,
          duration: 0.44,
          overwrite: true,
        });
        gsap.fromTo(
          picture.current,
          { "--shift": s.speed * 10 + "px" },
          { "--shift": "0px", duration: 0.5, overwrite: "auto" },
        );
      }
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("scroll", track);
      context.revert();
      lenis.destroy();
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", move);
    };
  }, [still, paused]);
  function show(id) {
    history.replaceState(null, "", "#" + projects[id].slug);
    setStudy(id);
  }
  function close() {
    history.replaceState(null, "", "#work");
    setStudy(null);
    setPreview(null);
  }
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopy("Copied ✓");
    } catch {
      setCopy("Select the address below");
    }
  }
  return (
    <>
      <a className="skip" href="#origin">
        Skip to introduction
      </a>
      <div className={"world ch" + chapter} aria-hidden="true">
        <Scene signals={signals} still={still || paused || study !== null} />
      </div>
      <svg
        width="0"
        height="0"
        style={{ position: "absolute" }}
        aria-hidden="true"
      >
        <defs>
          {["red", "green", "blue"].map((channel, i) => (
            <filter key={channel} id={channel} colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values={[0, 1, 2, 3]
                  .map((row) =>
                    [0, 1, 2, 3, 4]
                      .map((col) =>
                        Number(row === col && (row === i || row === 3)),
                      )
                      .join(" "),
                  )
                  .join(" ")}
              />
            </filter>
          ))}
        </defs>
      </svg>
      <div className="grain" />
      <div className="pointer" ref={ghost} hidden={still || paused} />
      <header>
        <a className="brand" href="#origin" aria-label="Karthik Uppari home">
          KU<span>.</span>
        </a>
        <span className="location">Hyderabad, IN</span>
        <nav>
          <a href="#work">
            Work <sup>05</sup>
          </a>
          <a href="#contact">Contact ↗</a>
        </nav>
      </header>
      <aside>
        <span>
          0{chapter + 1} / 04 &nbsp; {chapters[chapter]}
        </span>
        <span ref={coords} className="coords">
          X 0000 Y 0000
        </span>
        {!still && (
          <button onClick={() => setPaused(!paused)}>
            {paused ? "▶ Resume" : "Ⅱ Pause"}
          </button>
        )}
      </aside>
      <main>
        <section id="origin" data-chapter="">
          <div className="hook">
            <small>
              <i /> AI &amp; systems engineer
            </small>
            <h1 className="name" aria-label="Karthik Uppari">
              <span>
                <b>Karthik</b>
              </span>{" "}
              <span>
                <b>
                  Uppari<em>.</em>
                </b>
              </span>
            </h1>
            <p>I build retrieval systems and put AI agents to the test.</p>
            <div className="links">
              <a href="#method">Scroll to explore ↓</a>
              <a href="/assets/Karthik_Uppari_Resume.pdf">Résumé ↗</a>
            </div>
          </div>
        </section>
        <section id="method" data-chapter="">
          <div>
            <small>02 — Inside a request</small>
            <h2 className="phrase" aria-label={notes.join(" ")}>
              {notes.map((line) => (
                <b key={line}>
                  {line.split(" ").map((word, i) => (
                    <span key={i}>{word} </span>
                  ))}
                </b>
              ))}
            </h2>
            <p>
              At T-Works I connected sensors to a street-light prototype. Now,
              as a CS student at NIAT, I study the same problem in software.
              What happens when the input is messy?
            </p>
          </div>
        </section>
        <section id="work" data-chapter="">
          <small>Interactive index</small>
          <h2>
            Selected work<em>.</em>
          </h2>
          <div
            className="index"
            onMouseLeave={() => setPreview(null)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setPreview(null);
            }}
          >
            {order.map((id, i) => (
              <button
                key={id}
                className="line"
                onFocus={() => setPreview(id)}
                onMouseEnter={() => setPreview(id)}
                onClick={() => show(id)}
              >
                <small>0{i + 1}</small>
                <span>{projects[id].name}</span>
                <small>{details[id].kind}</small>
                <b>↗</b>
              </button>
            ))}
            {preview !== null && (
              <div
                ref={picture}
                className="preview"
                style={{ top: 10 + 20 * order.indexOf(preview) + "%" }}
                key={preview}
                aria-hidden="true"
              >
                {[0, 1, 2].map((n) => (
                  <img
                    key={n}
                    alt=""
                    src={"/assets/" + details[preview].img + ".webp"}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="research" id="ml">
            <small>Proof of work</small>
            <h2>
              Try retrieval<em>.</em>
            </h2>
            <div ref={lab} className="lab" />
            <a id="evalkit" href="/studies/evalkit-report.html">
              <b>evalkit ↗</b>
              <span>
                Read the held-out results for 26 Express questions, with
                uncertainty intervals.
              </span>
            </a>
            <a id="tinygpt" href="https://github.com/karthik1122-code/tinygpt">
              <b>TinyGPT ↗</b>
              <span>
                Compare three tokenizer vocabularies on a transformer trained
                from scratch.
              </span>
            </a>
          </div>
        </section>
        <footer id="contact" data-chapter="">
          <small>
            <i /> Open to internships
          </small>
          <h2 className="outro">
            Let’s talk<em>.</em>
          </h2>
          <div className="links">
            <a href={"mailto:" + email}>{email}</a>
            <button onClick={copy} aria-live="polite">
              {copy}
            </button>
          </div>
          <div className="links">
            <a href="https://github.com/karthik1122-code">GitHub ↗</a>
            <a href="https://linkedin.com/in/karthik-uppari-4005a7373">
              LinkedIn ↗
            </a>
            <a href="#origin">Top ↑</a>
          </div>
        </footer>
      </main>
      {study !== null && <Study id={study} close={close} />}
    </>
  );
}
