import { useRef, useEffect } from "react";
import { projects, details } from "./projects";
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

function Plate({ id }) {
  const film = useRef(null);
  const slug = projects[id].walk;
  useEffect(() => {
    const video = film.current;
    if (!video) return;
    const button = video.closest("button");
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    function stop() {
      video.pause();
      video.currentTime = 0;
      video.classList.remove("playing");
    }
    function start() {
      if (!motion.matches) return;
      if (!video.src) video.src = "/assets/loop-" + slug + ".mp4";
      video.play().catch(stop);
    }
    const touch = matchMedia("(hover:none), (max-width:759px)");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!touch.matches) return;
        if (entry.intersectionRatio > 0.65) start();
        else stop();
      },
      { threshold: [0, 0.65, 1] },
    );
    observer.observe(button);
    button.addEventListener("pointerenter", start);
    button.addEventListener("pointerleave", stop);
    button.addEventListener("focus", start);
    button.addEventListener("blur", stop);
    motion.addEventListener("change", stop);
    return () => {
      stop();
      observer.disconnect();
      button.removeEventListener("pointerenter", start);
      button.removeEventListener("pointerleave", stop);
      button.removeEventListener("focus", start);
      button.removeEventListener("blur", stop);
      motion.removeEventListener("change", stop);
    };
  }, [slug]);
  return (
    <div className="plate">
      <img
        loading="lazy"
        decoding="async"
        alt=""
        width="1100"
        height="688"
        src={`/assets/${details[id].img}.webp`}
      />
      {slug && (
        <video
          ref={film}
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          onPlaying={(e) => e.currentTarget.classList.add("playing")}
          loop
        />
      )}
    </div>
  );
}

export function Gallery({ open }) {
  return (
    <div className="folio">
      {order.slice(0, 4).map((id, i) => (
        <button
          type="button"
          className="print"
          key={id}
          data-slug={projects[id].slug}
          onClick={() => open(id)}
        >
          <Plate id={id} />
          <small className="ordinal">0{i + 1}.</small>
          <span>{projects[id].name}</span>

          <small>
            {details[id].kind}{" "}
            <span className="metric"> / {projects[id].result}</span>
          </small>
        </button>
      ))}
      <div className="more">
        <small>( More projects )</small>
        <button onClick={() => open(order[4])}>
          <Plate id={order[4]} />
          <span>SpendLog</span>
        </button>
        <a href="/labs/tinygpt/">
          <div className="sample" aria-hidden="true">
            The sky is <i>clear</i> ▊
          </div>
          <span>TinyGPT</span>
        </a>
        <a href="/labs/evalkit/">
          <div className="sample bars" aria-hidden="true">
            {Array.from({ length: 36 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <span>evalkit</span>
        </a>
      </div>
    </div>
  );
}
