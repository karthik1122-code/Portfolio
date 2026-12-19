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
    const row = el.closest(".research-row");
    function update() {
      const play = visible && !document.hidden && !prefersReducedMotion() &&
        (row ? row.hasAttribute("data-current") : media(CONDITIONS.fine) ? hovering || focused : slug !== "play");
      if (play === active) return;
      active = play;
      gsap.to(slug === "play" ? surface : el.querySelector(".device"), {scale: play && media(CONDITIONS.fine) ? 1.055 : 1, duration: prefersReducedMotion() ? 0 : T.state,
        ease: play ? "enter" : "leave", overwrite: true});
      if (play) {
        // Touch previews load only while the frame is in view.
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
    if (row) watch(row, 'previewchange', update);
    watch(video, 'playing', () => video.classList.toggle('playing', active));
    const stop = [CONDITIONS.reduce, CONDITIONS.fine].map(q => onMedia(q, update));
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      update();
    }, { threshold: 0.25 });
    observer.observe(el);
    return () => {
      controller.abort();
      observer.disconnect();
      stop.forEach(off => off());
      gsap.killTweensOf([surface, el.querySelector(".device")]);
      video.pause();
    };
  }, [slug]);
  return (
    <div className="cover exhibit" data-film={slug} ref={frame} aria-hidden="true">
      {slug !== "play" && <div className="print-art" />}
      <div className="print-travel">
        <div className="device">
          <div className="scene">
            <img src={`/previews/${slug}.webp`} alt="" loading="lazy" width="1200" height="750" />
            <video muted loop playsInline preload="none" />
          </div>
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

};

const labs = [
  { slug: "tinygpt", name: "TinyGPT", kind: "Text generation" },
  { slug: "evalkit", name: "evalkit", kind: "Retrieval evaluation" },
];

function Caption({ name }) {
  return <span className="work-caption"><span className="work-name">{name}</span><i aria-hidden="true">↗</i></span>;
}

export function Gallery({ open }) {
  return (
    <div className="folio work-edition">
      {order.map(id => {
        const project = projects[id];
        const story = stories[project.slug];
        return (
          <article className="work-entry" key={project.slug} aria-label={project.name}>
            <button className="project-window" data-slug={project.slug} aria-label={`Open ${project.name} case study`} aria-haspopup="dialog" onClick={() => open(id)}>
              <Plate id={id} />
              <Caption name={project.name} />
            </button>
            <div className="work-links">
              <a href={project.live}>Demo ↗</a><a href={project.repo}>Code ↗</a>
            </div>
            <details className="work-notes">
              <summary>{project.result}</summary>
              <small>{details[id].kind}</small>
              <strong>{story.question}</strong>
              <p>{story.text}</p>
              <p>{story.path.join(" → ")}</p>
              <small>{project.stack}</small>
            </details>
            {project.skillUrl && <a className="work-skill" href={project.skillUrl}>Agent skill · Available on Agensi ↗</a>}
          </article>
        );
      })}
      <section className="research-list" aria-label="Labs and systems">
        <h3>Labs <i>&amp;</i> systems</h3>
        {labs.map(({ slug, name, kind }) => (
          <article className="work-entry research-row" key={slug} aria-label={name}>
            <a href={`/labs/${slug}/`}>
              <Plate lab={slug} />
              <Caption name={name} />
            </a>
            <div className="work-meta"><span>{kind}</span><a href={`/labs/${slug}/`}>Open lab ↗</a></div>
          </article>
        ))}
        {systems.map(s => (
          <article className="work-entry research-row" key={s.id} aria-label={s.name}>
            <a href={s.live || s.repo}>
              <Plate lab={s.id} />
              <Caption name={s.name} />
            </a>
            <div className="work-meta">
              <span>{s.kind}</span>
              {s.live && <a href={s.live}>Demo ↗</a>}
              <a href={s.repo}>Code ↗</a>
            </div>
            <details className="work-notes">
              <summary>Engineering notes</summary>
              <p>{s.lede}</p><p>{s.result}</p><p>{s.proof}</p>
              <small>{s.stack.join(" / ")}</small>
            </details>
          </article>
        ))}
      </section>
    </div>
  );
}
