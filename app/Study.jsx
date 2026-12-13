import { useRef, useEffect } from "react";
import { projects, details } from "./projects";
export default function Study({ id, close }) {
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
