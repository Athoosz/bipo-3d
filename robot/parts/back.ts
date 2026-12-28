import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { TorusGeometry } from "three";
import { lathe } from "../geometry/shapes3d";
import type { Workbench } from "../types";
import { createFlame } from "./flame";

type BackPart = { name: string; build: (bench: Workbench) => void };
function backpack({ materials, place, addGroup, torso, shell, bodyShape: f }: Workbench): void {
  const y = f.seam + 0.1,
    k = Math.min(1, shell.widthAt(y) / 2.3),
    g = addGroup(torso, 0, y, shell.onFront(0, y, -1).p.z);
  g.scale.setScalar(k);
  g.rotation.y = Math.PI;
  place(
    "back",
    g,
    new RoundedBoxGeometry(2.2, 2.05, 1.1, 8, 0.34).translate(0, 0, 0.28),
    materials.antennas,
  );
  place(
    "back",
    g,
    new RoundedBoxGeometry(2.28, 0.8, 1.18, 8, 0.32).translate(0, 0.72, 0.29),
    materials.trim,
  );
  place(
    "back",
    g,
    new RoundedBoxGeometry(1.4, 0.8, 0.42, 8, 0.17).translate(0, -0.45, 0.8),
    materials.antennas,
  );
  place(
    "back",
    g,
    new RoundedBoxGeometry(0.3, 0.46, 0.14, 5, 0.05).translate(0, 0.32, 0.9),
    materials.metal,
  );
  place(
    "back",
    g,
    new TorusGeometry(0.24, 0.055, 14, 40, Math.PI).translate(0, 1.1, 0.25),
    materials.joint,
  );
  for (const l of [-1, 1]) {
    place(
      "back",
      g,
      lathe(
        [
          [0, 0.45],
          [0.16, 0.44],
          [0.2, 0.38],
          [0.2, -0.38],
          [0.16, -0.44],
          [0, -0.45],
        ],
        60,
      ).translate(1.18 * l, -0.42, 0.28),
      materials.metal,
    );
  }
}
function jetpack(bench: Workbench): void {
  const { materials, place, addGroup, torso, shell, bodyShape: f } = bench,
    y = f.seam + 0.05,
    k = Math.min(1, shell.widthAt(y) / 2.3),
    g = addGroup(torso, 0, y, shell.onFront(0, y, -1).p.z - 0.3 * k);
  g.scale.setScalar(k);
  place(
    "back",
    g,
    new RoundedBoxGeometry(1.0, 1.1, 0.62, 6, 0.14).translate(0, 0, 0.06),
    materials.joint,
  );
  place(
    "back",
    g,
    new RoundedBoxGeometry(0.36, 0.6, 0.1, 5, 0.045).translate(0, 0.05, -0.27),
    materials.light,
  );
  for (const l of [-1, 1]) {
    const t = addGroup(g, 0.72 * l, 0);
    place(
      "back",
      t,
      lathe(
        [
          [0.47, 0.62],
          [0.49, 0.4],
          [0.49, -0.45],
          [0.46, -0.66],
          [0.32, -0.78],
          [0, -0.79],
        ],
        80,
      ),
      materials.trim,
    );
    place(
      "back",
      t,
      lathe(
        [
          [0.47, 0.6],
          [0.475, 0.66],
          [0.4, 0.95],
          [0.24, 1.2],
          [0.08, 1.32],
          [0, 1.34],
        ],
        60,
      ),
      materials.antennas,
    );
    place(
      "back",
      t,
      lathe(
        [
          [0.2, -0.74],
          [0.24, -0.86],
          [0.36, -1.06],
          [0.37, -1.1],
          [0.33, -1.1],
          [0.2, -0.9],
          [0, -0.88],
        ],
        70,
      ),
      materials.metal,
    );
    place(
      "back",
      t,
      new TorusGeometry(0.49, 0.03, 12, 64).rotateX(Math.PI / 2).translate(0, 0.38, 0),
      materials.metal,
    );
    const c = createFlame(bench, t, 0.27, 0.8, -1.02);
    bench.animators.push((state) => c(0.15 + 0.95 * state.energy));
  }
}
export const BACKS: Record<string, BackPart> = {
  none: { name: "None", build: () => undefined },
  backpack: { name: "Backpack", build: backpack },
  jetpack: { name: "Jetpack", build: jetpack },
};
