import { Group } from "three";
import { lathe } from "../geometry/shapes3d";
import type { Workbench } from "../types";
/** A flame shooting down from (0, y): radius, length. Returns the function that sets its strength. */
export function createFlame(
  bench: Workbench,
  parent: Group,
  radius: number,
  length: number,
  y: number,
): (strength: number) => void {
  const g = bench.addGroup(parent, 0, y);
  for (const k of [1, 0.62]) {
    const flame = bench.place(
      "flame",
      g,
      lathe(
        [
          [radius * k, 0],
          [radius * k * 0.92, -0.22 * length * k],
          [radius * k * 0.55, -0.62 * length * k],
          [0.01, -length * k],
        ],
        40,
      ),
      bench.materials.flame,
    );
    flame.castShadow = flame.receiveShadow = false;
    flame.renderOrder = 3;
  }
  let t = 0;
  bench.animators.push((state) => {
    t = state.t;
  });
  return (f) =>
    g.scale.set(1, Math.max(0.05, f * (1 + 0.07 * Math.sin(t * 31) + 0.05 * Math.sin(t * 47))), 1);
}
