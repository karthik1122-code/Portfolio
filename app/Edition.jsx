import { useRef, useEffect } from "react";
import {
  CONDITIONS,
  media,
  onMedia,
  prefersReducedMotion,
} from "./motion";
import { projects, details, systems } from "./projects";
import { order } from "./Console";

export function Dial() {
  return (
    <svg className="dial" viewBox="0 0 100 100" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 45} 50 50)`}
          d="M48 5h4v7h-4z M48 14h4v7h-4z M48 23h4v27h-4z"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

const captions = {
  documind: "85.7% recall@3",
  agentgate: "0 of 44 attacks ran",
  recoverflow: "200 deliveries. One record.",
  cognispace: "Every save, versioned.",
  spendlog: "Track every expense.",
  tinygpt: "Two layers. One poem.",
  evalkit: "+34.6 exact-match points",
};

function LabFilm({ lab }) {
  return (
    <div className="lab-film">
      <div>
        {lab === "tinygpt" ? "TinyGPT / Seed text" : "evalkit / Exact match"}
      </div>
      {lab === "tinygpt" ? (
        <div className="weather">
          the signal
          {[" fades", " into", " the", " rain"].map((word, i) => (
            <b key={word} style={{ animationDelay: 0.6 + i * 0.48 + "s" }}>
              {word}
            </b>
          ))}
        </div>
      ) : (
        <div className="results">
          26 answerable questions
          <div>Baseline　3.8%</div>
          <b style={{ width: "10%" }} />
          <div>Retrieval　38.5%</div>
          <b />
        </div>
      )}
    </div>
  );
}

function Plate({ id = undefined, lab = undefined }) {
  const frame = useRef(null);
  const slug = lab || projects[id].slug;
  const walk = projects[id]?.walk;
  useEffect(() => {
    const el = frame.current,
      button = el.parentElement,
      video = el.querySelector("video");
    const motion = { get matches() { return !prefersReducedMotion(); } };
    const touch = { get matches() { return media(CONDITIONS.touch); } };
    const stopMedia = [
      onMedia(CONDITIONS.reduce, () => update()),
      onMedia(CONDITIONS.touch, () => update()),
    ];
    let visible = false,
      hover = false,
      active = false,
      timer;
    function update() {
      const next =
        !document.hidden &&
        (button.matches(":focus-visible") ||
          (touch.matches ? visible && motion.matches : hover));
      clearTimeout(timer);
      if (next && !active && touch.matches)
        timer = setTimeout(() => show(true), 550);
      else show(next);
    }
    function show(next) {
      active = next;
      el.classList.toggle("screening", active);
      if (!video) return;
      if (!active || !motion.matches) {
        video.pause();
        video.classList.remove("playing");
        if (video.readyState) video.currentTime = 0;
      } else if (video.paused) {
        if (!video.src) video.src = "/assets/loop-" + walk + ".mp4";
        video.play().catch(() => {});
      }
    }
    // Limit touch playback to the project crossing the middle of the viewport.
    let observer;
    function observeCenter() {
      observer?.disconnect();
      const margin = Math.floor(window.innerHeight * 0.47);
      observer = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting && entry.intersectionRect.height > 0;
          update();
        },
        { root: document, rootMargin: `-${margin}px 0px` },
      );
      observer.observe(el);
    }
    observeCenter();
    const controller = new AbortController();
    const listen = (target, type, fn = update) =>
      target.addEventListener(type, fn, { signal: controller.signal });
    listen(window, "resize", observeCenter);
    listen(button, "pointerenter", () => {
      hover = true;
      update();
    });
    listen(button, "pointerleave", () => {
      hover = false;
      update();
    });
    listen(button, "focus");
    listen(button, "blur");
    listen(document, "visibilitychange");
    if (video)
      listen(video, "playing", () => video.classList.toggle("playing", active));
    return () => {
      clearTimeout(timer);
      controller.abort();
      stopMedia.forEach((stop) => stop());
      observer.disconnect();
      show(false);
    };
  }, [walk]);
  return (
    <div ref={frame} className="cover" data-product={lab ? undefined : slug} aria-hidden="true">
      <div className="scene">
        <div className="artwork">
          {/* A real image rather than a CSS background, so the browser can
              pick a width. As a background it always fetched the 1200px file,
              which was 1.37MB across the seven covers on first view. */}
          <img
            alt=""
            loading="lazy"
            decoding="async"
            width="1200"
            height="800"
            src={`/art/${slug}-800.webp`}
            srcSet={`/art/${slug}-480.webp 480w, /art/${slug}-800.webp 800w, /art/${slug}.webp 1200w`}
            sizes="(max-width: 860px) 100vw, 55vw"
          />
        </div>
        <div className="project-reel">
          {lab ? (
            <LabFilm lab={lab} />
          ) : (
            <img
              loading="lazy"
              decoding="async"
              alt=""
              width="1100"
              height="688"
              src={`/assets/${details[id].img}.webp`}
            />
          )}
          {walk && <video muted playsInline preload="none" loop />}
          <div className="endcard">{captions[slug]}</div>
        </div>
      </div>
    </div>
  );
}

const stories = {
  documind: {
    question: "Can I trust the citation?",
    text: "I wrote the questions before building the search engine. Combining keyword and semantic rankings put the right passage in the top three for 30 of my 35 answerable questions.",
    path: ["Express docs", "BM25 + LSA", "Cited passage"],
  },
  agentgate: {
    question: "Who gets to run a tool?",
    text: "I tied each approval to one exact tool call. In my simulation, the gate denied 37 attacks and held seven for review. All 12 legitimate calls passed the denial check.",
    path: ["Tool call", "Policy check", "Approval log"],
  },
  recoverflow: {
    question: "What if a payment event arrives twice?",
    text: "I sent the same webhook 200 times at once. Saving the event and its unique key in one Postgres transaction kept the sandbox ledger down to one record.",
    path: ["Webhook", "Deduplication", "Audit record"],
  },
  cognispace: {
    question: "Whose edit survives a reconnect?",
    text: "An offline draft can overwrite a newer edit. I added version checks so the writer can choose which copy to keep.",
    path: ["Local draft", "Version check", "Confirmed save"],
  },
  spendlog: {
    question: "Can a search cross account boundaries?",
    text: "I scoped every expense query to the signed-in user. Injecting test models let me run 23 API tests without a database. A separate browser test exercises MongoDB.",
    path: ["Search", "User session", "Scoped query"],
  },
};

export function Gallery({ open }) {
  return (
    <div className="folio stories">
      {order.map((id, i) => {
        const project = projects[id];
        const story = stories[project.slug];
        return (
          <article className="work-story" key={project.slug} data-slug={project.slug} aria-labelledby={project.slug + "-title"}>
            <div className="story-copy">
              <div className="story-kicker" data-reveal="scramble">0{i + 1} / 05　{details[id].kind}</div>
              <h3 id={project.slug + "-title"}><span>{project.name}</span></h3>
              <p className="story-question">{story.question}</p>
              <p className="story-text">{story.text}</p>
              <p className="story-result">
                <em>{project.result}</em>
              </p>
              <ul className="story-stack" aria-label={`${project.name} is built with`}>
                {project.stack.split(",").map((part) => (
                  <li key={part}>{part.trim()}</li>
                ))}
              </ul>
              <div className="story-actions">
                <button onClick={() => open(id)} aria-haspopup="dialog">Case study →</button>
                <a className="story-demo" href={project.live}>Live demo ↗</a>
                <a href={project.repo}>Code ↗</a>
              </div>
            </div>
            <div className="story-visual">
              <button className="project-window" data-slug={project.slug} aria-label={`Open ${project.name} case study`} aria-haspopup="dialog" onClick={() => open(id)}>
                <Plate id={id} />
              </button>
              <ol className="story-path" aria-label="System flow">
                {story.path.map(node => <li key={node}>{node}</li>)}
              </ol>
            </div>
          </article>
        );
      })}
      <div className="more">
        <small>( Interactive labs )</small>
        <a href="/labs/tinygpt/">
          <Plate lab="tinygpt" />
          <span>TinyGPT</span>
        </a>
        <a href="/labs/evalkit/">
          <Plate lab="evalkit" />
          <span>evalkit</span>
        </a>
      </div>
      <div className="systems">
        <small>( Systems &amp; research )</small>
        {systems.map((s) => (
          <article key={s.id}>
            <h3>
              {s.name} <em>{s.kind}</em>
            </h3>
            <p className="systems-lede">{s.lede}</p>
            <ul className="story-stack" aria-label={`${s.name} is built with`}>
              {s.stack.map((part) => (
                <li key={part}>{part}</li>
              ))}
            </ul>
            <p className="systems-result">{s.result}</p>
            <p className="systems-proof">{s.proof}</p>
            {s.live && <a href={s.live}>Explore features ↗</a>}
            <a href={s.repo}>Code ↗</a>
          </article>
        ))}
      </div>
    </div>
  );
}
