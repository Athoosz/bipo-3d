import { Group, SphereGeometry, TorusGeometry } from "three";
import { lathe } from "../geometry/shapes3d";
import type { Workbench } from "../types";

/** Every arm hangs from the shoulder at (0, 0, 0) and ends in a cuff of radius 0.468 at height -1.27, where any hand fits. */
type Arm = {
  name: string;
  /** how far the shoulder sits out from the body */ offset: number;
  build: (bench: Workbench, shoulderGroup: Group, side: number) => void;
};
const cuff = ({ materials, place }: Workbench, parent: Group): void => {
  place(
    "arms",
    parent,
    lathe(
      [
        [0, -1.02],
        [0.36, -1.03],
        [0.45, -1.07],
        [0.475, -1.14],
        [0.475, -1.22],
        [0.468, -1.27],
      ],
      40,
    ),
    materials.body,
  );
};
const ballJoint = ({ materials, place }: Workbench, parent: Group): void => {
  place("arms", parent, new SphereGeometry(0.4, 48, 32), materials.metal);
};

function smooth({ materials, place }: Workbench, shoulderGroup: Group): void {
  //# The arms
  place(
    "arms",
    shoulderGroup,
    lathe([
      [0.468, -1.27],
      [0.46, -1.24],
      [0.43, -0.8],
      [0.395, -0.3],
      [0.36, 0.05],
      [0.29, 0.27],
      [0.15, 0.39],
      [0, 0.42],
    ]),
    materials.body,
  );
  //#
}
function bellows(bench: Workbench, parent: Group): void {
  const p: number[][] = [],
    G = 8;
  for (let i = 0; i <= G * 6; i++) {
    const u = i / (G * 6);
    p.push([0.285 + 0.055 * Math.cos(u * G * Math.PI * 2) + 0.05 * u, 0.02 - 1.1 * u]);
  }
  ballJoint(bench, parent);
  bench.place("arms", parent, lathe(p, 260), bench.materials.joint);
  cuff(bench, parent);
}
function jointed(bench: Workbench, parent: Group): void {
  const { materials, place } = bench;
  ballJoint(bench, parent);
  place(
    "arms",
    parent,
    lathe(
      [
        [0, -0.28],
        [0.22, -0.3],
        [0.25, -0.36],
        [0.22, -0.56],
        [0, -0.58],
      ],
      50,
    ),
    materials.body,
  );
  place("arms", parent, new SphereGeometry(0.235, 40, 28).translate(0, -0.68, 0), materials.metal);
  for (const l of [-1, 1]) {
    place(
      "arms",
      parent,
      lathe(
        [
          [0, 0.05],
          [0.1, 0.05],
          [0.13, 0.02],
          [0.13, -0.05],
        ],
        24,
      )
        .rotateX((Math.PI / 2) * l)
        .translate(0, -0.68, 0.225 * l),
      materials.joint,
    );
  }
  place(
    "arms",
    parent,
    lathe(
      [
        [0, -0.8],
        [0.25, -0.82],
        [0.3, -0.88],
        [0.4, -1.04],
        [0.468, -1.18],
        [0.468, -1.27],
      ],
      50,
    ),
    materials.body,
  );
  place(
    "arms",
    parent,
    new TorusGeometry(0.305, 0.03, 12, 56).rotateX(Math.PI / 2).translate(0, -0.89, 0),
    materials.antennas,
  );
}
export const ARMS: Record<string, Arm> = {
  smooth: { name: "Smooth", offset: 0, build: smooth },
  bellows: { name: "Bellows", offset: 0.26, build: bellows },
  jointed: { name: "Jointed", offset: 0.26, build: jointed },
};
