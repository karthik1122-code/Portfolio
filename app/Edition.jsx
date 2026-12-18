import gsap from "gsap";
import { useRef, useEffect } from "react";
import {
  T, CONDITIONS,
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

export function Plate({ id = undefined, lab = undefined }) {
  const frame = useRef(null);
  const slug = lab || projects[id].slug;
  useEffect(() => {
    const el = frame.current;
    const link = el.parentElement;
    const video = el.querySelector("video");
    const surface = el.querySelector(".scene");
    const controller = new AbortController();
    let hovering = false;
    let focused = false;
    let visible = false;
    let active = false;
    function update() {
      const play = visible && !document.hidden && !prefersReducedMotion() &&
        media(CONDITIONS.fine) && (hovering || focused);
      if (play === active) return;
      active = play;
      gsap.to(surface, {scale: play ? 1.105 : 1, duration: prefersReducedMotion() ? 0 : T.state,
        ease: play ? "enter" : "leave", overwrite: true});
      if (play) {
        // Posters are the only media requested until a visitor engages.
        if (!video.src) video.src = (['agentgate','documind'].includes(slug) ? '/assets/loop-' : '/previews/') + slug + '.mp4';
        video.play().catch(() => video.classList.remove('playing'));
      } else {
        video.pause();
        video.classList.remove('playing');
        if (video.readyState) video.currentTime = 0;
      }
    }
    const watch = (target, event, handler) =>
      target.addEventListener(event, handler, {signal: controller.signal});
    watch(link, 'pointerenter', () => { hovering = true; update(); });
    watch(link, 'pointerleave', () => { hovering = false; update(); });
    watch(link, 'focus', () => { focused = link.matches(':focus-visible'); update(); });
    watch(link, 'blur', () => { focused = false; update(); });
    watch(document, 'visibilitychange', update);
    watch(video, 'playing', () => video.classList.toggle('playing', active));
    const stop = [CONDITIONS.reduce, CONDITIONS.fine].map(q => onMedia(q, update));
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(el);
    return () => {
      controller.abort();
      observer.disconnect();
      stop.forEach(off => off());
      gsap.killTweensOf(surface);
      video.pause();
    };
  }, [slug]);
  return (
    <div className="cover exhibit" data-film={slug} ref={frame} aria-hidden="true">
      <div className="scene">
        <img src={`/previews/${slug}.webp`} alt="" loading="lazy" width="1200" height="750" />
        <video muted loop playsInline preload="none" />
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
              <div className="story-kicker" data-reveal="scramble">0{i + 1} / 0{order.length}　{details[id].kind}</div>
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
          <div className="cover lab-still"><img alt="" src="/art/tinygpt.webp" srcSet="/art/tinygpt-480.webp 480w, /art/tinygpt-800.webp 800w, /art/tinygpt.webp 1200w" sizes="(max-width: 960px) 100vw, 960px" width="1200" height="800" loading="lazy" /></div>
          <span>TinyGPT</span>
          <i className="lab-arrow" aria-hidden="true">↗</i>
        </a>
        <a href="/labs/evalkit/">
          <div className="cover lab-still"><img alt="" src="/art/evalkit.webp" srcSet="/art/evalkit-480.webp 480w, /art/evalkit-800.webp 800w, /art/evalkit.webp 1200w" sizes="(max-width: 960px) 100vw, 960px" width="1200" height="800" loading="lazy" /></div>
          <span>evalkit</span>
          <i className="lab-arrow" aria-hidden="true">↗</i>
        </a>
      </div>
      <div className="systems">
        <small>( Systems &amp; research )</small>
        {systems.map((s) => (
          <article key={s.id}>
            <a className="system-film" href={s.live || s.repo} aria-label={`Explore ${s.name}`}>
              <Plate lab={s.id} />
            </a>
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
