import React from 'react';

export default function Sparkline({ history = [], width = 80, height = 30 }) {
  const pts = history.slice(-20);
  if (pts.length < 2) return <span style={{ color: 'var(--muted)', fontSize: 11 }}>—</span>;

  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const range = max - min || 1;

  const points = pts.map((v, i) => {
    const x = (i / (pts.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 6) - 3;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  const up = pts[pts.length - 1] >= pts[0];
  const color = up ? '#1D9E75' : '#D85A30';

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
