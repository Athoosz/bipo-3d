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
  if (isNarrow()) {
    // While building, the panel takes the lower half: everything moves up.
    return {
      x: 18,
      width: w - 36,
      middle: h * (building ? 0.24 : 0.265),
      height: h * (building ? 0.22 : 0.29),
      robotGap: 0,
      pixelsPerUnit: Math.min((h * (building ? 0.29 : 0.42)) / 7.9, (w * 0.76) / 6.4),
      feet: h * (building ? 0.45 : 0.745),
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
