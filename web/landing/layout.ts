import { clamp } from "../../robot/geometry/shapes3d";
import { isNarrow } from "../shared/dom";
import { scroll } from "./state";

/** Room for the giant word and the robot in the current viewport. */
export type Area = {
  x: number;
  width: number;
  middle: number;
  height: number;
  robotGap: number;
  pixelsPerUnit: number;
  feet: number;
};

export function stageArea(): Area {
  const w = innerWidth;
  const h = innerHeight;
  const building = scroll.place === "build";
  if (isNarrow() && building) {
    // The panel is a fixed height at the bottom: the robot takes all the room above it.
    const feet = h - Math.min(360, h * 0.62);
    return {
      x: 18,
      width: w - 36,
      middle: feet * 0.55,
      height: feet * 0.5,
      robotGap: 0,
      pixelsPerUnit: Math.min((feet - 96) / 8, (w * 0.76) / 6.4),
      feet,
    };
  }
  if (isNarrow()) {
    return {
      x: 18,
      width: w - 36,
      middle: h * 0.265,
      height: h * 0.29,
      robotGap: 0,
      pixelsPerUnit: Math.min((h * 0.42) / 7.9, (w * 0.76) / 6.4),
      feet: h * 0.745,
    };
  }
  const gutter = clamp(w * 0.034, 20, 56);
  const panel = building ? clamp(w * 0.32, 330, 410) + 28 : 0;
  const pixelsPerUnit = Math.min((h * 0.7) / 7.9, ((w - panel) * 0.36) / 6.2);
  return {
    x: gutter,
    width: w - gutter * 2 - panel,
    middle: h * 0.46,
    height: h * (building ? 0.56 : 0.58),
    robotGap: pixelsPerUnit * 5.3,
    pixelsPerUnit,
    feet: h * 0.84,
  };
}
