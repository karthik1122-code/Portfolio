// Five small, static ink diagrams. Geometry encodes the project idea, never a measurement.
export default function WorkMark({ id }) {
  const sequence = Array.from({ length: 9 }, (_, i) => i);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 116 48"
      className="work-mark"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
    >
      {id === 2 &&
        sequence.map((i) => (
          <path
            key={i}
            transform={`translate(${i * 7} 0)`}
            d="M8 42 24 6H49L33 42Z"
          />
        ))}
      {id === 3 &&
        sequence.map((i) => (
          <ellipse
            key={i}
            cx={58}
            cy={24}
            rx={13 + i * 4.7}
            ry={20 - i * 0.85}
            transform={`rotate(${(4 - i) * 3} 58 24)`}
          />
        ))}
      {id === 1 &&
        sequence.map((i) => (
          <path
            key={i}
            d={`M3 ${4 + 5 * i} C45 ${4 + 5 * i} 39 24 66 24 H110`}
          />
        ))}
      {id === 0 &&
        sequence.map((i) => (
          <rect
            key={i}
            x={8 + 8 * i}
            y={8}
            width={32}
            height={32}
            transform={`rotate(${(i - 4) * 7} ${24 + i * 8} 24)`}
          />
        ))}
      {id === 4 &&
        Array.from({ length: 19 }, (_, i) => (
          <path
            key={i}
            strokeWidth="3"
            d={`M${4 + i * 6} 43v-${8 + (i % 5) * 4 + Math.floor(i / 5) * 6}`}
          />
        ))}
    </svg>
  );
}
