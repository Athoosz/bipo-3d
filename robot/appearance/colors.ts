import type { PaintablePart } from "../types";
export type Colors = Record<PaintablePart, string>;
export const ORIGINAL_COLORS: Colors = {
  helmet: "#ffc136",
  body: "#f6f7f9",
  belly: "#3a3f4b",
  legs: "#3a3f4b",
  soles: "#ffc136",
  hands: "#ffc136",
  antennas: "#ffc136",
  trim: "#f3f4f6",
  screen: "#05071a",
  light: "#12f0ff",
  joint: "#23262d",
  metal: "#c3c9d2",
};
/** The colours the other models keep. */
export const CLASSIC_COLORS: Colors = {
  ...ORIGINAL_COLORS,
  belly: "#c6c8cc",
  legs: "#bfc1c6",
  soles: "#6b6e74",
  hands: "#ffb021",
  antennas: "#ff9c28",
};
/** The parts a person can paint, in the order they are listed. */
export const PAINTABLE_PARTS: [PaintablePart, string][] = [
  ["helmet", "Helmet"],
  ["body", "Body"],
  ["belly", "Belly"],
  ["legs", "Legs"],
  ["soles", "Soles"],
  ["hands", "Hands"],
  ["antennas", "Antennas"],
  ["trim", "Trim"],
  ["metal", "Metal"],
  ["joint", "Joints"],
  ["screen", "Screen"],
  ["light", "Light"],
];
export const THEMES: [string, Partial<Colors>][] = [
  ["Original", {}],
  [
    "Cherry",
    {
      helmet: "#a3161c",
      body: "#e7b04a",
      belly: "#7d1418",
      legs: "#7d1418",
      soles: "#3a0d10",
      hands: "#a3161c",
      antennas: "#e7b04a",
      trim: "#e7b04a",
      light: "#7fe9ff",
    },
  ],
  [
    "Graphite",
    {
      helmet: "#2a2e37",
      body: "#4a505c",
      belly: "#353a44",
      legs: "#2a2e37",
      soles: "#15171c",
      hands: "#2a2e37",
      antennas: "#ff7a2f",
      trim: "#5b616e",
      light: "#ff7a2f",
    },
  ],
  [
    "Mint",
    {
      helmet: "#4fc3a1",
      body: "#f4f6f3",
      belly: "#9fb5ad",
      legs: "#9fb5ad",
      soles: "#4d625b",
      hands: "#3fb391",
      antennas: "#ff8f70",
      trim: "#f4f6f3",
      light: "#9dffdf",
    },
  ],
  [
    "Ocean",
    {
      helmet: "#2f6fe0",
      body: "#eef3fb",
      belly: "#93a5c4",
      legs: "#93a5c4",
      soles: "#44536f",
      hands: "#2a62cc",
      antennas: "#ffc83d",
      trim: "#eef3fb",
      light: "#5ff0ff",
    },
  ],
  [
    "Bubblegum",
    {
      helmet: "#f27ba5",
      body: "#fff4f7",
      belly: "#d3b3c6",
      legs: "#d3b3c6",
      soles: "#8a647c",
      hands: "#ea6494",
      antennas: "#8f7bea",
      trim: "#fff4f7",
      light: "#ffd1f2",
    },
  ],
];
