// Flat, playful shape icons in the Sidekick palette (style: bold geometric stickers).
export const PALETTE = { zesty: '#D8E42B', inky: '#102B84', tango: '#E63E18', bonbon: '#F9B0D8', white: '#FFFFFF' };

function burst(n, r1, r2) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const r = i % 2 ? r2 : r1;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const SHAPES = {
  // four soft lobes
  flower: (c) => <g fill={c}><circle cx="50" cy="27" r="23" /><circle cx="73" cy="50" r="23" /><circle cx="50" cy="73" r="23" /><circle cx="27" cy="50" r="23" /><circle cx="50" cy="50" r="24" /></g>,
  // spiky starburst
  burst: (c) => <polygon fill={c} points={burst(16, 48, 38)} />,
  // chunky rounded star
  sun: (c) => <polygon fill={c} stroke={c} strokeWidth="6" strokeLinejoin="round" points={burst(12, 44, 32)} />,
  // four-point sparkle
  sparkle: (c) => <path fill={c} d="M50 3 C54 38 62 46 97 50 C62 54 54 62 50 97 C46 62 38 54 3 50 C38 46 46 38 50 3Z" />,
  // tall arch
  arch: (c) => <path fill={c} d="M20 96 V44 A30 30 0 0 1 80 44 V96 Z" />,
  // eight-petal daisy
  daisy: (c) => <g fill={c}>{[0, 45, 90, 135].map((a) => <ellipse key={a} cx="50" cy="50" rx="12" ry="46" transform={`rotate(${a} 50 50)`} />)}<circle cx="50" cy="50" r="18" /></g>,
  // rainbow half-ring
  rainbow: (c) => <path fill={c} d="M4 74 A46 46 0 0 1 96 74 H72 A22 22 0 0 0 28 74 Z" />,
  // rounded play triangle
  triangle: (c) => <polygon fill={c} stroke={c} strokeWidth="14" strokeLinejoin="round" points="24,12 88,50 24,88" />,
  // quarter circle
  quarter: (c) => <path fill={c} d="M10 90 H90 V10 A80 80 0 0 0 10 90 Z" />,
  // staircase
  stairs: (c) => <path fill={c} d="M10 90 V10 H37 V37 H63 V63 H90 V90 Z" />,
  // pebble
  blob: (c) => <path fill={c} d="M14 72 C4 44 34 8 66 14 C96 20 98 54 78 76 C58 98 22 96 14 72 Z" />,
  // checkerboard
  checker: (c) => <g fill={c}>{[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].filter((k) => (r + k) % 2 === 0).map((k) => <rect key={`${r}${k}`} x={10 + k * 20} y={10 + r * 20} width="20" height="20" />))}</g>,
  // dome
  dome: (c) => <path fill={c} d="M4 76 A46 46 0 0 1 96 76 Z" />,
  // pinwheel rays
  rays: (c) => <g fill={c}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M50 50 L46 4 H54 Z" transform={`rotate(${i * 30} 50 50)`} />)}</g>,
  // cloud pill
  cloud: (c) => <g fill={c}><circle cx="28" cy="50" r="24" /><circle cx="50" cy="50" r="28" /><circle cx="72" cy="50" r="24" /></g>,
  // crossed petals
  cross: (c) => <g fill={c}><ellipse cx="50" cy="50" rx="13" ry="47" transform="rotate(45 50 50)" /><ellipse cx="50" cy="50" rx="13" ry="47" transform="rotate(-45 50 50)" /></g>,
  // asterisk lines
  asterisk: (c) => <g stroke={c} strokeWidth="9" strokeLinecap="round">{[0, 45, 90, 135].map((a) => <line key={a} x1="50" y1="6" x2="50" y2="94" transform={`rotate(${a} 50 50)`} />)}</g>,
};

export function Shape({ name, color = 'inky', size = 20, className = '', title }) {
  const fill = PALETTE[color] || color;
  return (
    <svg className={'shape ' + className} width={size} height={size} viewBox="0 0 100 100" aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      {SHAPES[name](fill)}
    </svg>
  );
}

// A shape on an Inky tile, like the reference's dark sheet.
export function ShapeTile({ name, color = 'zesty', size = 40 }) {
  return (
    <span className="shape-tile" style={{ width: size, height: size }}>
      <Shape name={name} color={color} size={Math.round(size * 0.6)} />
    </span>
  );
}
