/** The giant letters. Each one is made of capsule strokes, the same shape as Bipo's eyes, so every word knows how to blink. */
type Box = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  midX: number;
  midY: number;
  r: number;
};
const n = (x: number): string => x.toFixed(1);
const arc = (r: number, sweep: 0 | 1, x: number, y: number): string =>
  `A${n(r)} ${n(r)} 0 0 ${sweep} ${n(x)} ${n(y)}`;
const polyline = (...p: number[]): string => {
  let d = `M${n(p[0])} ${n(p[1])}`;
  for (let i = 2; i < p.length; i += 2) {
    d += `L${n(p[i])} ${n(p[i + 1])}`;
  }
  return d;
};

/** A stem with a bowl on top, used by P and R. */
const bowl = ({ left, right, top, bottom, r }: Box, until: number): [string, number] => {
  const y = top + (bottom - top) * until,
    b = Math.min(r, (y - top) / 2);
  return [
    `M${n(left)} ${n(bottom)}V${n(top)}H${n(right - b)}${arc(b, 1, right, top + b)}V${n(y - b)}${arc(b, 1, right - b, y)}H${n(left)}`,
    y,
  ];
};
const hookShape = ({ left, right, top, bottom, r }: Box, ending: string): string =>
  `M${n(right)} ${n(top + r + (bottom - top - 2 * r) * 0.12)}V${n(top + r)}${arc(r, 0, right - r, top)}H${n(left + r)}${arc(r, 0, left, top + r)}V${n(bottom - r)}${arc(r, 0, left + r, bottom)}H${n(right - r)}${arc(r, 0, right, bottom - r)}${ending}`;
const ring = ({ left, right, top, bottom, r }: Box): string =>
  `M${n(left)} ${n(top + r)}${arc(r, 1, left + r, top)}H${n(right - r)}${arc(r, 1, right, top + r)}V${n(bottom - r)}${arc(r, 1, right - r, bottom)}H${n(left + r)}${arc(r, 1, left, bottom - r)}Z`;

const GLYPHS: Record<string, (c: Box) => string> = {
  A: (c) =>
    `M${n(c.left)} ${n(c.bottom)}V${n(c.top + c.r)}${arc(c.r, 1, c.left + c.r, c.top)}H${n(c.right - c.r)}${arc(c.r, 1, c.right, c.top + c.r)}V${n(c.bottom)}` +
    polyline(c.left, c.top + (c.bottom - c.top) * 0.6, c.right, c.top + (c.bottom - c.top) * 0.6),
  B: ({ left, right, top, bottom, midY, r }) => {
    const b = Math.min(r, (midY - top) / 2);
    return `M${n(left)} ${n(midY)}V${n(top)}H${n(right - b)}${arc(b, 1, right, top + b)}V${n(midY - b)}${arc(b, 1, right - b, midY)}H${n(left)}V${n(bottom)}H${n(right - b)}${arc(b, 0, right, bottom - b)}V${n(midY + b)}${arc(b, 0, right - b, midY)}`;
  },
  C: (c) => hookShape(c, `V${n(c.bottom - c.r - (c.bottom - c.top - 2 * c.r) * 0.12)}`),
  D: ({ left, right, top, bottom, r }) =>
    `M${n(left)} ${n(top)}H${n(right - r)}${arc(r, 1, right, top + r)}V${n(bottom - r)}${arc(r, 1, right - r, bottom)}H${n(left)}Z`,
  E: ({ left, right, top, bottom, midX, midY }) =>
    polyline(right, top, left, top, left, bottom, right, bottom) +
    polyline(left, midY, (midX + right * 3) / 4, midY),
  F: ({ left, right, top, bottom, midX, midY }) =>
    polyline(right, top, left, top, left, bottom) +
    polyline(left, midY, (midX + right * 3) / 4, midY),
  G: (c) =>
    hookShape(
      c,
      `V${n(c.midY + (c.bottom - c.top) * 0.06)}H${n(c.midX + (c.right - c.midX) * 0.1)}`,
    ),
  H: ({ left, right, top, bottom, midY }) =>
    polyline(left, top, left, bottom) +
    polyline(right, top, right, bottom) +
    polyline(left, midY, right, midY),
  I: ({ midX, top, bottom }) => polyline(midX, top, midX, bottom),
  J: ({ left, right, top, bottom, r }) =>
    `M${n(right)} ${n(top)}V${n(bottom - r)}${arc(r, 1, right - r, bottom)}H${n(left + r)}${arc(r, 1, left, bottom - r)}V${n(bottom - r - (bottom - top - 2 * r) * 0.12)}`,
  K: ({ left, right, top, bottom, midY }) =>
    polyline(left, top, left, bottom) + polyline(right, top, left, midY, right, bottom),
  L: ({ left, right, top, bottom }) => polyline(left, top, left, bottom, right, bottom),
  M: ({ left, right, top, bottom, midX, midY }) =>
    polyline(left, bottom, left, top, midX, midY, right, top, right, bottom),
  N: ({ left, right, top, bottom }) => polyline(left, bottom, left, top, right, bottom, right, top),
  O: ring,
  P: (c) => bowl(c, 0.56)[0],
  Q: (c) => ring(c) + polyline(c.midX, c.bottom - c.r, c.right, c.bottom),
  R: (c) => {
    const [d, y] = bowl(c, 0.52);
    return d + polyline(c.midX, y, c.right, c.bottom);
  },
  S: ({ left, right, top, bottom, midY, r }) => {
    const b = Math.min(r, (midY - top) / 2);
    return `M${n(right)} ${n(top + b)}${arc(b, 0, right - b, top)}H${n(left + b)}${arc(b, 0, left, top + b)}V${n(midY - b)}${arc(b, 0, left + b, midY)}H${n(right - b)}${arc(b, 1, right, midY + b)}V${n(bottom - b)}${arc(b, 1, right - b, bottom)}H${n(left + b)}${arc(b, 1, left, bottom - b)}`;
  },
  T: ({ left, right, top, bottom, midX }) =>
    polyline(left, top, right, top) + polyline(midX, top, midX, bottom),
  U: ({ left, right, top, bottom, r }) =>
    `M${n(left)} ${n(top)}V${n(bottom - r)}${arc(r, 0, left + r, bottom)}H${n(right - r)}${arc(r, 0, right, bottom - r)}V${n(top)}`,
  V: ({ left, right, top, bottom, midX }) => polyline(left, top, midX, bottom, right, top),
  W: ({ left, right, top, bottom, midX, midY }) =>
    polyline(
      left,
      top,
      (left + midX) / 2,
      bottom,
      midX,
      midY,
      (midX + right) / 2,
      bottom,
      right,
      top,
    ),
  X: ({ left, right, top, bottom }) =>
    polyline(left, top, right, bottom) + polyline(right, top, left, bottom),
  Y: ({ left, right, top, bottom, midX, midY }) =>
    polyline(left, top, midX, midY, right, top) + polyline(midX, midY, midX, bottom),
  Z: ({ left, right, top, bottom }) => polyline(left, top, right, top, left, bottom, right, bottom),
};
const WEIGHT = 0.36,
  GAP = 0.13,
  WIDTHS: Record<string, number> = {
    I: WEIGHT,
    M: 1.3,
    W: 1.4,
    E: 0.88,
    F: 0.86,
    L: 0.84,
    J: 0.88,
  };

/** The path of a letter in a w by h box, with stroke width s. With a small h it becomes a closed eye. */
export function glyphPath(letter: string, w: number, h: number, s: number): string {
  const half = s / 2,
    middle = h / 2,
    top = Math.min(half, middle),
    bottom = Math.max(h - half, middle),
    right = Math.max(w - half, half);
  return GLYPHS[letter]({
    left: half,
    right,
    top,
    bottom,
    midX: w / 2,
    midY: middle,
    r: Math.max(0, Math.min((right - half) / 2, (bottom - top) / 2)),
  });
}
/** Letters A to Z only, without accents. */
export const cleanName = (t: string): string =>
  t
    .normalize("NFD")
    .replace(/[^a-z]/gi, "")
    .toUpperCase();

export type Slot = { letter: string; x: number; w: number };
export type Word = { letters: Slot[]; s: number; /** where the robot goes */ robotSlot: number };
/** Lays a word out in width W. With `robotGap`, it opens room in the middle for the robot, as if it were one more letter. */
export function layoutWord(text: string, W: number, H: number, robotGap: number): Word {
  const l = [...cleanName(text)],
    relative = l.map((c) => WIDTHS[c] ?? 1),
    sum = (a: number[]): number => a.reduce((x, y) => x + y, 0),
    cut = Math.floor(l.length / 2),
    splits = robotGap > 0 && l.length > 1;
  const u = Math.min(
      (W - (splits ? robotGap : 0)) /
        Math.max(0.5, sum(relative) + GAP * (l.length - (splits ? 2 : 1))),
      H * 0.56,
    ),
    s = u * WEIGHT,
    total = u * (sum(relative) + GAP * (l.length - (splits ? 2 : 1))) + (splits ? robotGap : 0);
  let x = (W - total) / 2,
    robotSlot = W / 2;
  const letters = l.map((letter, i) => {
    if (splits && i === cut) {
      x += robotGap - GAP * u;
      robotSlot = x - robotGap / 2;
    }
    const o = { letter, x, w: relative[i] * u };
    x += (relative[i] + GAP) * u;
    return o;
  });
  return { letters, s, robotSlot };
}
