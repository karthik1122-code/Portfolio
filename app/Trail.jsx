import { useEffect, useRef, useState } from "react";

const moves = { ArrowLeft: -1, ArrowUp: -16, ArrowDown: 16, ArrowRight: 1 };
const start = { body: [119, 118, 117], food: 123, step: 1, status: "Play" };

function advance(game, turn) {
  const { body, food, step } = game;
  const delta = turn && turn !== -step ? turn : step;
  const head = body[0] + delta;
  const wrapped = Math.abs((head % 16) - (body[0] % 16)) > 1;
  const next = head === food ? body : body.slice(0, -1);
  if (wrapped || head < 0 || head >= 256 || next.includes(head))
    return { ...game, status: "Retry" };
  const trail = [head, ...next];
  const empty = Array.from({ length: 256 }, (_, i) => i).filter(
    (i) => !trail.includes(i),
  );
  return {
    body: trail,
    step: delta,
    food:
      head === food ? empty[Math.floor(Math.random() * empty.length)] : food,
    status: empty.length ? "" : "Won",
  };
}

export default function Trail() {
  const modal = useRef(null),
    turn = useRef(0);
  const [game, setGame] = useState(start);
  useEffect(() => {
    if (game.status) return;
    const timer = setInterval(() => {
      const direction = turn.current;
      turn.current = 0;
      setGame((previous) => advance(previous, direction));
    }, 180);
    return () => clearInterval(timer);
  }, [game.status]);
  function play() {
    turn.current = 0;
    setGame({ ...start, status: "" });
  }
  return (
    <>
      <button className="snake" onClick={() => modal.current.showModal()}>
        ⌜ Snake ⌟
      </button>
      <dialog
        ref={modal}
        className="trail"
        aria-label="Snake"
        onClose={() => setGame(start)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (moves[e.key]) {
            e.preventDefault();
            turn.current = moves[e.key];
          }
        }}
      >
        <div>
          Snake · {game.body.length - 3}
          <button onClick={() => modal.current.close()}>Close ×</button>
        </div>
        <svg
          viewBox="0 0 16 16"
          aria-label="Collect the white square using the arrows"
        >
          {game.body.map((n) => (
            <rect
              key={n}
              x={n % 16}
              y={Math.floor(n / 16)}
              width=".96"
              height=".96"
              fill="#536cff"
            />
          ))}
          {game.status !== "Won" && (
            <rect
              x={game.food % 16}
              y={Math.floor(game.food / 16)}
              width="1"
              height="1"
              fill="#141412"
            />
          )}
        </svg>
        <div>
          {Object.keys(moves).map((key, i) => (
            <button
              key={key}
              aria-label={key}
              onClick={() => (turn.current = moves[key])}
            >
              {["←", "↑", "↓", "→"][i]}
            </button>
          ))}
        </div>
        {game.status ? (
          <button onClick={play}>
            {game.status === "Won" ? "Won! Play again" : game.status}
          </button>
        ) : (
          <span>Collect the white squares</span>
        )}
      </dialog>
    </>
  );
}
