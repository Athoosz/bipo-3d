import { Build, DEFAULT_BUILD, SLOTS } from "../../../robot/assemble";
import { PRESETS } from "../../../robot/presets";

/** What the stage shows: the giant word, the colours and the robot. */
export type Scene = {
  word: string;
  palette: string;
  build: Build;
  gesture: string;
  face: string;
  prop: string;
  /** The visitor picked this face: keep it, whatever the gesture would show. */
  keepFace?: boolean;
};

const preset = (name: string): Build => PRESETS.find(([presetName]) => presetName === name)![1];

const scene = (
  word: string,
  palette: string,
  build: Build,
  gesture: string,
  face: string,
  prop = "",
) => ({
  word,
  palette,
  build,
  gesture,
  face,
  prop,
});

/** `word` is in English; it is translated before being written on the page. */
export const SCENES: Record<string, Scene> = {
  bipo: scene("Bipo", "honey", DEFAULT_BUILD, "wave", "normal"),
  pirate: scene("Pirate", "cherry", preset("Pirate"), "wave", "wink"),
  workshop: scene("Workshop", "ember", preset("Workshop"), "idle", "normal", "wrench"),
  explorer: scene("Explorer", "mint", preset("Explorer"), "listen", "surprised"),
  dj: scene("DJ", "bubblegum", preset("DJ"), "thumbsUp", "happy"),
  rocket: scene("Rocket", "ocean", preset("Rocket"), "wave", "happy"),
};

/** Names for parts that read better than the option name alone. */
const PART_NAMES: Record<string, string> = {
  "body sphere": "Round body",
  "body square": "Square body",
  "body tall": "Tall body",
  "screen tv": "TV screen",
  "screen eye": "Single eye",
  "hands fingers": "Fingered hands",
  "arms bellows": "Bellows arms",
  "arms jointed": "Jointed arms",
  "legs hover": "Hovers",
};

/** The parts a build has that the original Bipo does not. */
export const changedParts = (build: Build): string[] =>
  SLOTS.filter(([slot]) => build[slot] !== DEFAULT_BUILD[slot] && build[slot] !== "none").map(
    ([slot, , options]) => PART_NAMES[`${slot} ${build[slot]}`] ?? options[build[slot]].name,
  );

export const COMBINATIONS = SLOTS.reduce(
  (total, [, , options]) => total * Object.keys(options).length,
  1,
);

/** Film chapters, one every 3.1 seconds. */
export const CHAPTERS = [
  "The body egg",
  "The screen outline",
  "Helmet and belly",
  "The glass screen",
  "Legs and soles",
  "The arms",
  "The hands",
  "The antennas",
  "The chest light",
  "The face",
]
  .map((name, i) => ({ name, at: 0.9 + i * 3.1 }))
  .concat({ name: "Ready", at: 31.9 });
