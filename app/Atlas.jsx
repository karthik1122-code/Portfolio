import { projects } from "./projects";
import { order } from "./Console";
import { useEffect, useRef, useState } from "react";
import { CONDITIONS, media, onMedia } from "./motion";

export function Navigation({ index, go, openMenu }) {
  const menu = useRef(null);
  const trigger = useRef(null);
  const bar = useRef(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {

    let previous = window.scrollY;
    const dock = bar.current;
    function track() {
      const y = Math.max(window.scrollY, 0);
      if (Math.abs(y - previous) < 10) return;
      dock.dataset.away = String(
        media(CONDITIONS.phone) &&
          y > 100 &&
          y > previous &&
          y - previous < innerHeight &&
          y + innerHeight < document.documentElement.scrollHeight - 40 &&
          !menu.current.open,
      );
      previous = y;
    }
    function reset() {
      menu.current.close();
      dock.dataset.away = "false";
    }
    window.addEventListener("scroll", track, { passive: true });
    const stopNarrow = onMedia(CONDITIONS.phone, reset);
    return () => {
      window.removeEventListener("scroll", track);
      stopNarrow();
    };
  }, []);
  function navigate(i) {
    if (i === 1 && media(CONDITIONS.phone)) {
      const rect = trigger.current.getBoundingClientRect();
      menu.current.style.left =
        Math.max(
          12,
          Math.min(innerWidth - 192, rect.left + rect.width / 2 - 90),
        ) + "px";
      menu.current.showModal();
      setExpanded(true);
    } else go.current?.(targets[i]);
  }
  // Panel indices, not nav order. "Contact me" pointed at panel 6, which
  // stopped existing when the duplicate AI-labs chapter was cut, so the
  // button did nothing at all.
  const links = ["Home", "Projects", "About me", "Retrieval", "Contact me"];
  const targets = [0, 1, 3, 2, 5];
  return (
    <>
      <nav ref={bar} className="mast" aria-label="Main navigation">
        <button
          type="button"
          className="markword"
          aria-label="Karthik Uppari, back to the top"
          onClick={() => go.current?.(0)}
        >
          <span className="markword-id" aria-hidden="true">
            <img src="/ku.svg" width="38" height="38" alt="" />
          </span>
          <span className="markword-name">
            Karthik Uppari
            <small>Open to internships</small>
          </span>
        </button>
        <div>
          {links.map((label, i) => (
            <button
              key={label}
              ref={i === 1 ? trigger : null}
              aria-haspopup={i === 1 ? "dialog" : undefined}
              aria-expanded={i === 1 ? expanded : undefined}
              aria-label={label}
              aria-current={
                targets[i] === (index === 4 ? 3 : index)
                  ? "location"
                  : undefined
              }
              onClick={() => navigate(i)}
            >
              <em className="navnum" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}.
              </em>
              <span>
                {Array.from(label, (char, j) => (
                  <i
                    key={j}
                    data-letter={char}
                    style={{ transitionDelay: j * 18 + "ms" }}
                  >
                    {char}
                  </i>
                ))}
              </span>
            </button>
          ))}
        </div>
        <button type="button" className="mobile-menu" aria-haspopup="dialog" onClick={openMenu}>
          Menu <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true"><path d="M0 4h16M4 10h12" stroke="currentColor" strokeWidth="1.6"/></svg>
        </button>
        <button type="button" hidden data-sound="" aria-label="Enable sound">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M2 8h3l5-5v14l-5-5H2z" />
            <path className="on" d="M13 7q3 3 0 6M15 4q6 6 0 12" />
            <path className="off" d="M13 8l5 5m0-5-5 5" />
          </svg>
        </button>
      </nav>
      <dialog
        className="projectPicker"
        ref={menu}
        aria-label="Projects"
        onClose={() => setExpanded(false)}
        onClick={(e) => {
          if (e.target === menu.current) menu.current.close();
        }}
      >
        <button
          aria-label="Close projects"
          onClick={() => menu.current.close()}
        >
          ×
        </button>
        <section>
          {order.map((id) => (
            <a
              key={id}
              href={"#" + projects[id].slug}
              onClick={() => menu.current.close()}
            >
              {projects[id].name}
            </a>
          ))}
          <button
            onClick={() => {
              menu.current.close();
              go.current?.(1);
            }}
          >
            All projects
          </button>
        </section>
      </dialog>
    </>
  );
}

export function About() {
  return (
    <section className="bio personal" aria-labelledby="story-title">
      <div className="personal-copy">
        <div className="personal-label" data-reveal="scramble">Karthik Uppari　/　My story</div>
        <h3 id="story-title">From streetlights<br />to <i>search.</i></h3>
        <p>At Airbac Labs, I used Python to model stock prices. At T-Works, I wired sensors into a smart streetlight prototype. Before I could trust a reading, I had to calibrate the sensor.</p>
        <p>Now I study AI at NIAT in Hyderabad. When I built DocuMind, I started with a question about trust again. <i>Could I trace an answer back to the right passage?</i></p>
        <p>I wrote 50 test questions before building the search pipeline. That gave me a way to tell whether a change actually helped.</p>
      </div>
      {/* The dated strip is adikrz.netlify.app's device: a row of years, each
          with a place and one italic line, read left to right. Every entry
          below is from the record - nothing is rounded up or invented. */}
      <ol className="timeline" aria-label="Where I have worked and studied">
        {[
          ["2024", "Airbac Labs", "Student intern. Modelled stock prices in Python."],
          ["2024", "T-Works", "Prototype developer. Sensors for an AI streetlight."],
          ["2024", "Rubaroo", "STEM volunteer. Ran sessions for 100+ students."],
          ["2025\u201329", "NIAT", "B.Tech CS, AI and ML. Hyderabad."],
          ["2026", "Now", "Retrieval, agent policy, and a storage engine."],
        ].map(([year, place, line]) => (
          <li key={year + place}>
            <span className="timeline-year">{year}</span>
            <h4>{place}</h4>
            <p>{line}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Services() {
  return (
    <div className="journey">
      <div className="pin">
        <div className="strip">
          {[
            {
              title: "AI",
              copy: (
                <>
                  I test how well <i>models</i> answer questions.
                </>
              ),
              tags: [
                "Python",
                "PyTorch",
                "BM25",
                "LSA",
                "Tokenization",
                "Token F1",
              ],
            },
            {
              title: "Systems",
              copy: (
                <>
                  I build <i>backends</i> that handle retries safely.
                </>
              ),
              tags: [
                "Node.js",
                "Express",
                "PostgreSQL",
                "Webhooks",
                "React",
                "MongoDB",
              ],
            },
          ].map(({ title, copy, tags }) => (
            <div className="discipline" key={title}>
              <div className="phrase">
                <small>( {title} )</small>
                <p>{copy}</p>
              </div>
              <div className="tiles">
                <strong>{title}</strong>
                {tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          ))}
          <b aria-hidden="true">✳</b>
        </div>
      </div>
    </div>
  );
}

export function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      timeStyle: "medium",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return <small>© 2026 Karthik Uppari　 IST {time}</small>;
}
