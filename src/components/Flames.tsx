// Procedural flame edge with an animated displacement filter so the tongues flicker.
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function flamePath(seed: number) {
  const random = seeded(seed);
  let d = "M0 400 L0 250";
  let x = 0;
  while (x < 1600) {
    const width = 40 + random() * 90;
    const height = 70 + random() * 190;
    const lean = (random() - 0.5) * 50;
    const base = 250 + random() * 30;
    d += ` Q${x + width * 0.15} ${base - height * 0.45} ${x + width * 0.5 + lean} ${base - height}`;
    d += ` Q${x + width * 0.62} ${base - height * 0.4} ${x + width} ${base}`;
    x += width;
  }
  return `${d} L1600 400 Z`;
}

export default function Flames({ id, flip = false, color = "#8e0000" }: { id: string; flip?: boolean; color?: string }) {
  return (
    <svg className={`flames ${flip ? "is-flipped" : ""}`} viewBox="0 0 1600 400" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id={`${id}-burn`} x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="3" seed="4" result="noise">
            <animate attributeName="baseFrequency" dur="6s" values="0.012 0.03;0.016 0.045;0.012 0.03" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="46" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff2a1a" />
          <stop offset="0.55" stopColor={color} />
          <stop offset="1" stopColor={color} />
        </linearGradient>
      </defs>
      <g filter={`url(#${id}-burn)`}>
        <path d={flamePath(7)} fill="#5a0000" opacity="0.7" transform="translate(-30 -40)" />
        <path d={flamePath(19)} fill={`url(#${id}-fill)`} />
      </g>
    </svg>
  );
}
