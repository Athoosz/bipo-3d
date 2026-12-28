import { CatmullRomCurve3 } from "three";
import { vec3, roundedRectPoint } from "../geometry/shapes3d";

/** Measurements taken from the concept art: 100 of its pixels are 1 unit here, and the floor is height 0. */
//# The body egg
// prettier-ignore
const EGG_OUTLINE = [
  [0, 0.71], [0.55, 0.75], [1.02, 0.86], [1.50, 1.05],
  [1.88, 1.30], [2.11, 1.60], [2.24, 1.90], [2.31, 2.20],
  [2.33, 2.60], [2.33, 3.20], [2.31, 3.68], [2.25, 4.08],
  [2.17, 4.48], [2.06, 4.88], [1.90, 5.28], [1.70, 5.58],
  [1.42, 5.88], [1.08, 6.12], [0.62, 6.33], [0, 6.40],
];
const EGG_DEPTH = 0.88; // seen from the side it is a bit thinner
//#

export type BodyShape = {
  name: string;
  outline: number[][];
  depth: number;
  /** 2 is round; the higher, the squarer seen from above. */
  squareness: number;
  seam: number;
  waist: number;
  shoulder: [number, number];
  legSpread: number;
  legScale: number;
  /** Height of the screen centre and how much it shrinks in x and y. */
  screen: [number, number, number];
  antennas?: { right: [number, number]; left: [number, number]; tilt: number };
  /** Where the square chest light sits, sideways. */
  light?: number;
  ear: number;
};
const sphere = Array.from({ length: 21 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 20) * Math.PI;
  return [Math.max(0, 2.62 * Math.cos(a)), 3.36 + 2.65 * Math.sin(a)];
});
export const BODY_SHAPES: Record<string, BodyShape> = {
  egg: {
    name: "Egg",
    outline: EGG_OUTLINE,
    depth: EGG_DEPTH,
    squareness: 2,
    seam: 3.25,
    waist: 1.92,
    shoulder: [2.1, 3.08],
    legSpread: 1.2,
    legScale: 1,
    screen: [3.95, 1, 1],
    antennas: { right: [-1.84, 5.1], left: [1.4, 5.8], tilt: -0.56 },
    light: 1.45,
    ear: 4.3,
  },
  square: {
    name: "Square",
    outline: [
      [0, 0.71],
      [0.8, 0.72],
      [1.55, 0.78],
      [2.02, 0.98],
      [2.22, 1.38],
      [2.28, 1.95],
      [2.29, 2.7],
      [2.29, 3.5],
      [2.28, 4.3],
      [2.24, 4.95],
      [2.12, 5.45],
      [1.82, 5.8],
      [1.35, 5.96],
      [0.7, 6.02],
      [0, 6.03],
    ],
    depth: 0.86,
    squareness: 4.2,
    seam: 3.2,
    waist: 1.86,
    shoulder: [2.08, 3.02],
    legSpread: 1.18,
    legScale: 1,
    screen: [3.86, 1, 0.94],
    ear: 4.15,
  },
  sphere: {
    name: "Sphere",
    outline: sphere,
    depth: 0.96,
    squareness: 2,
    seam: 3.1,
    waist: 1.82,
    shoulder: [2.36, 3.05],
    legSpread: 1.02,
    legScale: 0.96,
    screen: [3.72, 0.98, 0.94],
    ear: 4.15,
  },
  tall: {
    name: "Tall",
    outline: [
      [0, 0.71],
      [0.5, 0.73],
      [1.0, 0.84],
      [1.4, 1.1],
      [1.62, 1.5],
      [1.72, 2.05],
      [1.76, 2.8],
      [1.77, 3.6],
      [1.75, 4.4],
      [1.7, 5.1],
      [1.6, 5.7],
      [1.4, 6.25],
      [1.1, 6.62],
      [0.62, 6.87],
      [0, 6.95],
    ],
    depth: 0.95,
    squareness: 2.4,
    seam: 3.62,
    waist: 2.05,
    shoulder: [1.52, 3.4],
    legSpread: 0.86,
    legScale: 0.84,
    screen: [4.55, 0.78, 0.9],
    ear: 4.95,
  },
};

//# The screen outline
/** A rounded rectangle: the higher `SOFTNESS`, the squarer its corners. */
const SCREEN = { width: 1.46, height: 1.19, drop: 0.02, SOFTNESS: 3.4 };
const screenPoint = (u: number): number[] => {
  const angle = u * Math.PI * 2 + Math.PI / 2;
  const bend = (value: number): number =>
    Math.sign(value) * Math.abs(value) ** (2 / SCREEN.SOFTNESS);
  return [
    SCREEN.width * bend(Math.cos(angle)),
    SCREEN.height * bend(Math.sin(angle)) - SCREEN.drop,
  ];
};
//#

/** The wavy outline the other models still wear. */
// prettier-ignore
const SCREEN_OUTLINE = [
  [0, 5.44], [0.60, 5.41], [1.05, 5.28], [1.35, 5.11],
  [1.53, 4.88], [1.62, 4.58], [1.67, 4.18], [1.70, 3.78],
  [1.69, 3.38], [1.66, 3.03], [1.57, 2.73], [1.42, 2.56],
  [1.22, 2.49], [1.00, 2.52], [0.75, 2.64], [0.50, 2.75],
  [0.25, 2.78], [0, 2.78],
];
const mirrored = SCREEN_OUTLINE.slice(1, -1)
  .reverse()
  .map(([x, y]) => [-x, y]);
const screenCurve = new CatmullRomCurve3(
  [...SCREEN_OUTLINE, ...mirrored].map(([x, y]) => vec3(x * 1.04, y)),
  true,
);

/** How many points go around the screen. */
export const SEGMENTS = 320;
export type ScreenShape = {
  name: string;
  /** outline around the screen centre */ border: number[][];
  /** size of the face drawing */ faceScale: number;
  /** single eye */ singleEye?: boolean;
};
const trace = (f: (u: number) => number[]): number[][] =>
  Array.from({ length: SEGMENTS }, (_, i) => f(i / SEGMENTS));
export const SCREEN_SHAPES: Record<string, ScreenShape> = {
  original: {
    name: "Original",
    border: trace(screenPoint),
    faceScale: 0.93,
  },
  tv: { name: "TV", border: trace((u) => roundedRectPoint(u, 1.72, 1.2, 0.38)), faceScale: 1 },
  visor: {
    name: "Visor",
    border: trace((u) => roundedRectPoint(u, 1.76, 0.66, 0.62)),
    faceScale: 0.68,
  },
  eye: {
    name: "Single eye",
    border: trace((u) => [1.36 * Math.cos(u * Math.PI * 2), 1.36 * Math.sin(u * Math.PI * 2)]),
    faceScale: 1.12,
    singleEye: true,
  },
  wavy: {
    name: "Wavy",
    border: screenCurve
      .getSpacedPoints(SEGMENTS)
      .slice(0, SEGMENTS)
      .map((p) => [p.x, p.y - 3.95]),
    faceScale: 1,
  },
};
