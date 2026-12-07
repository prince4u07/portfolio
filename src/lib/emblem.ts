// Original thorned "wings" emblem. Coordinates use SVG space (y points down),
// centered on 0,0 and spanning roughly ±120 horizontally and ±110 vertically.
export type Point = [number, number];

type Blade = { base: Point; tip: Point; width: number; bend: number };

const rightWing: Blade[] = [
  { base: [6, -10], tip: [40, -108], width: 18, bend: 34 },
  { base: [12, -8], tip: [120, -66], width: 22, bend: -32 },
  { base: [16, -2], tip: [128, -2], width: 12, bend: 20 },
  { base: [14, 8], tip: [106, 60], width: 17, bend: 28 },
  { base: [8, 12], tip: [44, 110], width: 14, bend: -30 },
  { base: [46, -46], tip: [58, -84], width: 8, bend: -11 },
  { base: [74, -56], tip: [98, -98], width: 7, bend: -11 },
  { base: [62, 40], tip: [72, 86], width: 7, bend: 11 },
  { base: [36, 48], tip: [26, 90], width: 6, bend: -9 },
  { base: [8, -14], tip: [26, -60], width: 7, bend: -14 },
  { base: [80, 9], tip: [108, -24], width: 6, bend: -8 },
];

const body: Point[] = [
  [0, -70], [7, -16], [4, -4], [11, 6], [0, 78], [-11, 6], [-4, -4], [-7, -16],
];

export type Outline =
  | { kind: "blade"; start: Point; c1: Point; tip: Point; c2: Point; end: Point }
  | { kind: "poly"; points: Point[] };

function bladeOutline({ base, tip, width, bend }: Blade, mirror: boolean): Outline {
  const sx = mirror ? -1 : 1;
  const b: Point = [base[0] * sx, base[1]];
  const t: Point = [tip[0] * sx, tip[1]];
  const dx = t[0] - b[0];
  const dy = t[1] - b[1];
  const len = Math.hypot(dx, dy);
  // Perpendicular; mirrored blades flip it so the curvature stays symmetric.
  const nx = (-dy / len) * sx;
  const ny = (dx / len) * sx;
  const half = width / 2;
  const mid: Point = [b[0] + dx * 0.5, b[1] + dy * 0.5];
  const off1 = bend + width * 0.38;
  const off2 = bend - width * 0.38;
  return {
    kind: "blade",
    start: [b[0] + nx * half, b[1] + ny * half],
    c1: [mid[0] + nx * off1, mid[1] + ny * off1],
    tip: t,
    c2: [mid[0] + nx * off2, mid[1] + ny * off2],
    end: [b[0] - nx * half, b[1] - ny * half],
  };
}

export const emblemOutlines: Outline[] = [
  ...rightWing.map((blade) => bladeOutline(blade, false)),
  ...rightWing.map((blade) => bladeOutline(blade, true)),
  { kind: "poly", points: body },
];

const f = (p: Point) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;

export const emblemPath = emblemOutlines
  .map((o) =>
    o.kind === "blade"
      ? `M${f(o.start)}Q${f(o.c1)} ${f(o.tip)}Q${f(o.c2)} ${f(o.end)}Z`
      : `M${o.points.map(f).join("L")}Z`,
  )
  .join("");

export const emblemViewBox = "-130 -115 260 230";
