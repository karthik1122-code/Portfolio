import { projects, details } from "./projects";
import { order } from "./Console";

export function Dial() {
  return (
    <svg className="dial" viewBox="0 0 100 100" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 22.5} 50 50)`}
          d="M46 6h8l-2 30h-4z"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

export function Gallery({ open }) {
  return (
    <div className="folio">
      {order.map((id, i) => (
        <button
          type="button"
          className="print"
          key={id}
          data-slug={projects[id].slug}
          onClick={() => open(id)}
        >
          <picture>
            <img
              loading="lazy"
              decoding="async"
              alt=""
              width="1100"
              height="688"
              src={`/assets/${details[id].img}.webp`}
            />
          </picture>
          <small>( 0{i + 1} )</small>
          <span>{projects[id].name}</span>
          <em aria-hidden="true">↗</em>
          <small>
            {details[id].kind} · {projects[id].result}
          </small>
        </button>
      ))}
    </div>
  );
}
