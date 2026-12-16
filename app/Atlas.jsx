import { projects } from "./projects";
import { order } from "./Console";
import { useEffect, useRef, useState } from "react";

export function Navigation({ index, go }) {
  const menu = useRef(null);
  const trigger = useRef(null);
  const bar = useRef(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const narrow = matchMedia("(max-width:759px)");
    let previous = window.scrollY;
    const dock = bar.current;
    function track() {
      const y = Math.max(window.scrollY, 0);
      if (Math.abs(y - previous) < 10) return;
      dock.dataset.away = String(
        narrow.matches &&
          y > 100 &&
          y > previous &&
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
    narrow.addEventListener("change", reset);
    return () => {
      window.removeEventListener("scroll", track);
      narrow.removeEventListener("change", reset);
    };
  }, []);
  // Keep the active link visible without scrolling the page itself.
  useEffect(() => {
    const row = bar.current.firstElementChild;
    const active = row.querySelector("[aria-current]");
    if (!active || row.scrollWidth <= row.clientWidth) return;
    const link = active.getBoundingClientRect();
    const bounds = row.getBoundingClientRect();
    if (link.left < bounds.left + 12 || link.right > bounds.right - 26) {
      row.scrollBy({
        left: link.left + link.width / 2 - bounds.left - bounds.width / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  }, [index]);
  function navigate(i) {
    if (i === 1 && matchMedia("(max-width:759px)").matches) {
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
  const links = ["Home", "Projects", "About me", "AI Labs", "Contact me"];
  const targets = [0, 1, 4, 3, 6];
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
            KU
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
                targets[i] === (index === 5 ? 4 : index === 2 ? 3 : index)
                  ? "location"
                  : undefined
              }
              onClick={() => navigate(i)}
            >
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
    <div className="bio">
      <small>( About me )</small>
      <p>
        {[
          "At Airbac Labs, I used Python to model stock prices. At T-Works, I traded datasets for ",
          "sensors and wires",
          " on a smart street-light prototype. Today, while studying AI at NIAT in Hyderabad, I test a different signal. When DocuMind answers a question, ",
          "can I trace it back to the right passage?",
        ].map((phrase, i) => {
          const Tag = i % 2 ? "i" : "span";
          return (
            <Tag key={i}>
              {phrase.split(/( +)/).map((word, j) =>
                word.trim() ? (
                  <span className="word" key={j}>
                    {word}
                  </span>
                ) : (
                  word
                ),
              )}
            </Tag>
          );
        })}
      </p>
    </div>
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
