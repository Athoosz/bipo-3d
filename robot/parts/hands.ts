import {
  CapsuleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Shape,
  SphereGeometry,
} from "three";
import { lathe, tube, vec3 } from "../geometry/shapes3d";
import type { Workbench, Hand, FrameState } from "../types";

/** The hand starts at the wrist, at y = -1.27, and points down. The handle of whatever it holds runs along z. */
type HandStyle = {
  name: string;
  build: (bench: Workbench, shoulderGroup: Group, side: number) => Hand;
};
const wrist = ({ materials, place }: Workbench, parent: Group): void => {
  place(
    "arms",
    parent,
    lathe(
      [
        [0.468, -1.27],
        [0.478, -1.34],
        [0.45, -1.46],
        [0.36, -1.54],
        [0.2, -1.57],
        [0, -1.57],
      ],
      50,
    ),
    materials.hands,
  );
};
const gripOf = (state: FrameState, side: number): number => state.grip[side > 0 ? 0 : 1];
/** A bone hanging from a joint, with rounded ends. */
const phalanx = (r: number, c: number): CapsuleGeometry => {
  const g = new CapsuleGeometry(r, c, 10, 24);
  g.translate(0, -c / 2, 0);
  return g;
};

function round({ materials, place }: Workbench, shoulderGroup: Group): Hand {
  //# The hands
  place(
    "arms",
    shoulderGroup,
    lathe([
      [0, -2.1],
      [0.2, -2.07],
      [0.4, -1.95],
      [0.53, -1.72],
      [0.535, -1.52],
      [0.49, -1.31],
      [0.468, -1.27],
    ]),
    materials.hands,
  );
  //#
  return { holdPoint: vec3(0, -1.68) };
}
function hook(bench: Workbench, parent: Group, l: number): Hand {
  const { materials, place } = bench;
  wrist(bench, parent);
  place(
    "arms",
    parent,
    lathe(
      [
        [0.21, -1.52],
        [0.23, -1.58],
        [0.21, -1.66],
        [0.13, -1.69],
        [0, -1.69],
      ],
      40,
    ),
    materials.metal,
  );
  const p = [
    vec3(0, -1.6),
    vec3(0, -1.78),
    vec3(0.16 * l, -1.9),
    vec3(0.37 * l, -2.06),
    vec3(0.42 * l, -2.31),
    vec3(0.27 * l, -2.55),
    vec3(0, -2.61),
    vec3(-0.26 * l, -2.49),
    vec3(-0.35 * l, -2.24),
  ];
  place(
    "arms",
    parent,
    tube(p, (t) => 0.115 - 0.085 * Math.pow(Math.max(0, t - 0.55) / 0.45, 1.4), 140, 24),
    materials.metal,
  );
  place(
    "arms",
    parent,
    new SphereGeometry(0.031, 16, 12).translate(-0.35 * l, -2.24, 0),
    materials.metal,
  );
  return { holdPoint: vec3(0.02 * l, -2.28) };
}
function claw(bench: Workbench, parent: Group, l: number): Hand {
  const { materials, place, addGroup } = bench;
  wrist(bench, parent);
  place(
    "arms",
    parent,
    lathe(
      [
        [0.34, -1.52],
        [0.36, -1.58],
        [0.32, -1.66],
        [0, -1.67],
      ],
      40,
    ),
    materials.joint,
  );
  for (let i = 0; i < 3; i++) {
    const pivot = addGroup(parent, 0, -1.6),
      finger = addGroup(pivot, 0.27, 0),
      tip = addGroup(finger, 0, -0.42);
    pivot.rotation.y = (i * Math.PI * 2) / 3 + (l < 0 ? Math.PI : 0);
    place(
      "arms",
      finger,
      new CylinderGeometry(0.105, 0.105, 0.25, 28).rotateX(Math.PI / 2),
      materials.metal,
    );
    place("arms", finger, phalanx(0.088, 0.4), materials.hands);
    place(
      "arms",
      tip,
      new CylinderGeometry(0.095, 0.095, 0.22, 28).rotateX(Math.PI / 2),
      materials.metal,
    );
    place(
      "arms",
      tip,
      lathe(
        [
          [0, 0.02],
          [0.082, 0],
          [0.085, -0.15],
          [0.07, -0.3],
          [0.045, -0.4],
          [0, -0.44],
        ],
        40,
      ),
      materials.metal,
    );
    bench.animators.push((state) => {
      const k = gripOf(state, l),
        wiggle = 0.05 * Math.sin(state.t * 1.3 + i);
      finger.rotation.z = 0.98 - 0.36 * k + wiggle * (1 - k);
      tip.rotation.z = -1.12 - 0.16 * k;
    });
  }
  return { holdPoint: vec3(0, -2.03) };
}
function pincer(bench: Workbench, parent: Group, l: number): Hand {
  const { materials, place, addGroup } = bench,
    Y = -2.04;
  wrist(bench, parent);
  place(
    "arms",
    parent,
    new CylinderGeometry(0.15, 0.15, 0.5, 32).rotateX(Math.PI / 2).translate(0, -1.62, 0),
    materials.metal,
  );
  for (const s of [-1, 1]) {
    const g = addGroup(parent, 0, -1.62),
      f = new Shape(),
      end = -1.18;
    f.absarc(0, 0, 0.47, Math.PI / 2 - 0.05, end, true);
    f.absarc(0.385 * Math.cos(end), 0.385 * Math.sin(end), 0.085, end, end - Math.PI, true);
    f.absarc(0, 0, 0.3, end, Math.PI / 2 - 0.05);
    const x = new ExtrudeGeometry(f, {
      depth: 0.26,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      bevelSegments: 5,
      curveSegments: 40,
    }).translate(0, Y + 1.62, -0.13);
    if (s < 0) {
      x.rotateY(Math.PI);
    }
    place("arms", g, x, materials.hands);
    bench.animators.push((state) => {
      const k = gripOf(state, l);
      g.rotation.z = s * (0.3 - 0.25 * k + 0.03 * Math.sin(state.t * 1.5) * (1 - k));
    });
  }
  return { holdPoint: vec3(0, Y) };
}
function fingers(bench: Workbench, parent: Group, l: number): Hand {
  const { materials, place, addGroup } = bench;
  wrist(bench, parent);
  place(
    "arms",
    parent,
    new SphereGeometry(1, 48, 32).scale(0.3, 0.4, 0.43).translate(0, -1.76, 0),
    materials.hands,
  );
  [0.27, 0, -0.27].forEach((z, i) => {
    const d = addGroup(parent, -0.02 * l, -1.97 + 0.05 * Math.abs(i - 1), z),
      p = addGroup(d, 0, -0.23);
    place("arms", d, phalanx(0.135, 0.22), materials.hands);
    place("arms", p, phalanx(0.13, 0.15), materials.hands);
    bench.animators.push((state) => {
      const k = Math.max(gripOf(state, l), l < 0 ? state.thumbsUp : 0),
        relaxed = 0.22 + 0.07 * Math.sin(state.t * 1.4 + i * 0.7);
      d.rotation.z = -l * (relaxed + (1.3 - relaxed) * k);
      p.rotation.z = -l * (relaxed * 1.3 + (1.55 - relaxed) * k);
    });
  });
  const d = addGroup(parent, -0.13 * l, -1.66, 0.27),
    p = addGroup(d, 0, -0.24);
  place("arms", d, phalanx(0.14, 0.23), materials.hands);
  place("arms", p, phalanx(0.132, 0.14), materials.hands);
  bench.animators.push((state) => {
    const k = gripOf(state, l),
      j = l < 0 ? state.thumbsUp : 0;
    d.rotation.set(
      -0.85 - 0.72 * j + 0.15 * k * (1 - j),
      0,
      -l * (0.35 * (1 - j) + 0.35 * k * (1 - j)),
    );
    p.rotation.set(0.25 * (1 - j), 0, -l * 0.5 * k * (1 - j));
  });
  return { holdPoint: vec3(-0.4 * l, -1.93) };
}
export const HANDS: Record<string, HandStyle> = {
  round: { name: "Round", build: round },
  hook: { name: "Hook", build: hook },
  claw: { name: "Claw", build: claw },
  pincer: { name: "Pincer", build: pincer },
  fingers: { name: "Fingers", build: fingers },
};
