const houses = [
  { x: 40, w: 110, h: 46 }, { x: 190, w: 90, h: 40 }, { x: 330, w: 130, h: 52 },
  { x: 700, w: 100, h: 44 }, { x: 850, w: 120, h: 50 }, { x: 1020, w: 100, h: 42 },
];

export default function Village() {
  return (
    <svg className="village" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 220V130L140 70l110 55 130-90 150 95 120-60 150 70 130-75 120 60 150-40 140 60V220Z" fill="#262F4D" />
      <path d="M0 220V170l160-40 120 30 160-45 140 40 160-30 140 35 180-40 140 35V220Z" fill="#1E2640" />
      {houses.map((h, i) => (
        <g key={i} fill="#0F1424">
          <rect x={h.x} y={220 - h.h} width={h.w} height={h.h} />
          <polygon points={`${h.x - 16},${220 - h.h} ${h.x + h.w / 2},${220 - h.h - 38} ${h.x + h.w + 16},${220 - h.h}`} />
          <rect className="lit" x={h.x + 16} y={220 - h.h + 12} width="14" height="16" fill="#E9A23B" />
          {i % 2 === 0 && <rect className="lit lit2" x={h.x + h.w - 32} y={220 - h.h + 12} width="14" height="16" fill="#E9A23B" />}
        </g>
      ))}
      <g fill="#C8402A">
        <rect x="560" y="96" width="9" height="124" />
        <rect x="631" y="96" width="9" height="124" />
        <path d="M540 92q60 10 120 0l-6 14q-54 8-108 0z" />
        <rect x="552" y="118" width="96" height="7" />
      </g>
    </svg>
  );
}
