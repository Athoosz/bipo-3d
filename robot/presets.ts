import { Build, DEFAULT_BUILD } from "./assemble";
/** Ready-made part combinations. Colours are up to whoever paints it. */
export const PRESETS: [string, Build][] = [
  ["Original", DEFAULT_BUILD],
  [
    "Pirate",
    {
      ...DEFAULT_BUILD,
      chest: "plate",
      top: "beacon",
      arms: "jointed",
      hands: "hook",
      screen: "visor",
    },
  ],
  [
    "Workshop",
    {
      body: "square",
      screen: "tv",
      top: "dish",
      arms: "bellows",
      hands: "pincer",
      legs: "tracks",
      back: "backpack",
      chest: "plate",
    },
  ],
  [
    "Explorer",
    {
      body: "sphere",
      screen: "eye",
      top: "propeller",
      arms: "bellows",
      hands: "claw",
      legs: "hover",
      back: "none",
      chest: "plate",
    },
  ],
  [
    "DJ",
    {
      body: "tall",
      screen: "visor",
      top: "headphones",
      arms: "smooth",
      hands: "fingers",
      legs: "wheels",
      back: "none",
      chest: "plate",
    },
  ],
  [
    "Rocket",
    {
      body: "egg",
      screen: "wavy",
      top: "beacon",
      arms: "jointed",
      hands: "fingers",
      legs: "hover",
      back: "jetpack",
      chest: "plate",
    },
  ],
];
