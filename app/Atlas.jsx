import { useEffect, useState } from "react";

export function Navigation({ index, go, directory }) {
  const links = [
    "Home",
    "Projects",
    "About me",
    "AI Labs",
    "Skills",
    "Contact me",
  ];
  const targets = [0, 1, 4, 3, 5, 6];
  return (
    <nav className="mast" aria-label="Main navigation">
      <div>
        {links.map((label, i) => (
          <button
            key={label}
            aria-label={label}
            aria-current={targets[i] === index ? "location" : undefined}
            onClick={() => go.current?.(targets[i])}
          >
            <sup>0{i + 1}.</sup>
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
      <button
        className="lookupKey"
        onClick={directory}
        aria-label="Open project index"
        title="Project index (⌘K or Ctrl+K)"
      >
        KU
      </button>
    </nav>
  );
}

export function About() {
  return (
    <div className="bio">
      <small>( About me )</small>
      <p>
        I study <i>AI and machine learning</i> at NIAT in Hyderabad. At T-Works,
        I wired and tested smart street lights. Now I build tools that check{" "}
        <i>where an answer came from.</i>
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
