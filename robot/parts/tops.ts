import {
  CapsuleGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { patch, lathe, tube, vec3 } from "../geometry/shapes3d";
import type { Workbench } from "../types";

type TopPart = { name: string; build: (bench: Workbench) => void };
/** Plants both antennas on the head and returns the skin tilt at each one. */
function plantAntennas({ shell, bodyShape, antennaRight, antennaLeft }: Workbench): {
  rightTilt: number;
  leftTilt: number;
} {
  const { antennas } = bodyShape;
  if (antennas) {
    antennaRight.position.set(antennas.right[0], antennas.right[1], 0);
    antennaLeft.position.set(antennas.left[0], antennas.left[1], 0);
    return { rightTilt: -antennas.tilt, leftTilt: antennas.tilt };
  }
  const width = shell.widthAt(below(shell.top)),
    right = shell.onTop(-0.8 * width),
    left = shell.onTop(0.66 * width);
  antennaRight.position.copy(right.p).addScaledVector(right.n, -0.09);
  antennaLeft.position.copy(left.p).addScaledVector(left.n, -0.06);
  return {
    rightTilt: Math.atan2(-right.n.x, right.n.y),
    leftTilt: Math.atan2(-left.n.x, left.n.y),
  };
}
const below = (top: number): number => top - 0.85;
const antennaBase = (
  { materials, place, torso }: Workbench,
  position: Vector3,
  tilt: number,
): void => {
  const base = place(
    "antennas",
    torso,
    lathe([
      [0, -0.14],
      [0.27, -0.14],
      [0.31, -0.08],
      [0.3, 0.02],
      [0.215, 0.13],
      [0.19, 0.2],
      [0.17, 0.225],
      [0, 0.23],
    ]),
    materials.trim,
  );
  base.position.copy(position);
  base.rotation.z = tilt;
};

function twin(bench: Workbench): void {
  const { materials, place, addGroup, torso, shell, bodyShape, antennaRight, antennaLeft } = bench;
  const height = bodyShape.ear - 0.15;
  //# The two antennas
  for (const side of [-1, 1]) {
    const point = shell.onSide(0, height, side);
    const ear = addGroup(torso, 0, 0);
    ear.position.copy(point.p);
    const disc = (radius: number, depth: number): CylinderGeometry =>
      new CylinderGeometry(radius, radius, depth, 48).rotateZ(Math.PI / 2);
    place("antennas", ear, disc(0.5, 0.34), materials.trim);
    place("antennas", ear, disc(0.33, 0.46), materials.antennas);

    const antenna = side < 0 ? antennaRight : antennaLeft;
    antenna.position.set(point.p.x + side * 0.08, height + 0.45, 0);
    place(
      "antennas",
      antenna,
      tube([vec3(0, 0), vec3(side * 0.16, 0.5), vec3(side * 0.34, 1)], (t) => 0.13 - 0.05 * t),
      materials.metal,
    );
    const tip = new CapsuleGeometry(0.16, 0.3, 8, 24)
      .rotateZ(-side * 0.35)
      .translate(side * 0.42, 1.2, 0);
    place("antennas", antenna, tip, materials.glow);
  }
  //#
}
function beacon(bench: Workbench): void {
  const { materials, place, antennaRight: g, shell } = bench;
  g.position.set(0, shell.top + 0.06, 0);
  place(
    "antennas",
    g,
    lathe(
      [
        [0.3, -0.04],
        [0.31, 0.03],
        [0.24, 0.11],
        [0.13, 0.17],
        [0.11, 0.22],
        [0, 0.23],
      ],
      50,
    ),
    materials.antennas,
  );
  place(
    "antennas",
    g,
    tube([vec3(0, 0.1), vec3(0, 0.6), vec3(0, 1.12)], () => 0.062, 30),
    materials.antennas,
  );
  place(
    "antennas",
    g,
    lathe(
      [
        [0, 1.02],
        [0.12, 1.04],
        [0.17, 1.12],
        [0.16, 1.18],
        [0, 1.2],
      ],
      40,
    ),
    materials.antennas,
  );
  const lamp = place(
    "antennas",
    g,
    new SphereGeometry(0.27, 48, 32).translate(0, 0, 0),
    materials.glow,
  );
  lamp.position.y = 1.36;
  bench.animators.push((e) => lamp.scale.setScalar(1 + 0.1 * e.voice + 0.02 * Math.sin(e.t * 2.4)));
}
function dish(bench: Workbench): void {
  const { materials, place, addGroup, antennaRight, antennaLeft } = bench,
    tilt = plantAntennas(bench);
  antennaBase(bench, antennaRight.position, tilt.rightTilt);
  antennaBase(bench, antennaLeft.position, tilt.leftTilt);
  place(
    "antennas",
    antennaRight,
    tube([vec3(0, 0), vec3(-0.05, 0.25), vec3(-0.05, 0.55)], () => 0.085, 30),
    materials.antennas,
  );
  const swivel = addGroup(antennaRight, -0.05, 0.62),
    plate = addGroup(swivel, 0, 0);
  plate.rotation.x = 1.02;
  place("antennas", swivel, new SphereGeometry(0.15, 32, 24), materials.metal);
  place(
    "antennas",
    plate,
    lathe(
      [
        [0, 0.06],
        [0.22, 0.09],
        [0.48, 0.24],
        [0.66, 0.46],
        [0.69, 0.48],
        [0.7, 0.52],
        [0.66, 0.52],
        [0.46, 0.31],
        [0.22, 0.17],
        [0, 0.14],
      ],
      120,
    ),
    materials.trim,
  );
  place(
    "antennas",
    plate,
    tube([vec3(0, 0.1), vec3(0, 0.35), vec3(0, 0.62)], () => 0.03, 20),
    materials.metal,
  );
  place("antennas", plate, new SphereGeometry(0.095, 28, 20).translate(0, 0.66, 0), materials.glow);
  place(
    "antennas",
    plate,
    new TorusGeometry(0.68, 0.035, 14, 90).rotateX(Math.PI / 2).translate(0, 0.505, 0),
    materials.antennas,
  );
  bench.animators.push((e) => {
    swivel.rotation.y = 0.75 * Math.sin(e.t * (0.35 + 0.5 * e.energy));
  });
  const p: Vector3[] = [],
    V = 5.5;
  for (let i = 0; i <= 110; i++) {
    const u = i / 110,
      a = u * V * Math.PI * 2,
      r = 0.155 * Math.min(1, Math.min(u, 1 - u) * 9 + 0.05);
    p.push(vec3(Math.cos(a) * r, 0.16 + 1.12 * u, Math.sin(a) * r));
  }
  place(
    "antennas",
    antennaLeft,
    tube(p, () => 0.036, 420, 12),
    materials.metal,
  );
  const ball = place(
    "antennas",
    antennaLeft,
    new SphereGeometry(0.215, 40, 28),
    materials.antennas,
  );
  ball.position.y = 1.46;
}
function headphones(bench: Workbench): void {
  const { materials, place, addGroup, torso, shell, bodyShape: f } = bench;
  for (const l of [-1, 1]) {
    const c = shell.onSide(0, f.ear, l),
      g = addGroup(torso, 0, 0);
    g.position.copy(c.p);
    g.quaternion.setFromUnitVectors(vec3(0, 1), c.n);
    place(
      "antennas",
      g,
      lathe(
        [
          [0, -0.1],
          [0.6, -0.1],
          [0.67, 0.0],
          [0.66, 0.14],
          [0.58, 0.22],
          [0, 0.23],
        ],
        80,
      ),
      materials.joint,
    );
    place(
      "antennas",
      g,
      lathe(
        [
          [0.5, 0.18],
          [0.57, 0.21],
          [0.58, 0.34],
          [0.5, 0.46],
          [0.3, 0.52],
          [0, 0.53],
        ],
        80,
      ),
      materials.antennas,
    );
    place(
      "antennas",
      g,
      new TorusGeometry(0.33, 0.032, 14, 64).rotateX(Math.PI / 2).translate(0, 0.515, 0),
      materials.glow,
    );
  }
  // The band leaves one earcup, goes over the head and reaches the other.
  const de = shell.atHeight(f.ear + 0.35),
    spine: { p: Vector3; n: Vector3 }[] = [],
    P = 120;
  for (let i = 0; i <= P; i++) {
    const u = (i / P) * 2 - 1,
      s = 1 - Math.abs(u) * (1 - de),
      c = shell.point(Math.min(0.9995, s), u < 0 ? Math.PI : 0),
      gap = 0.13 + 0.1 * Math.sqrt(1 - u * u);
    spine.push({ p: c.p.addScaledVector(c.n, gap), n: c.n });
  }
  const curve = new CatmullRomCurve3(spine.filter((_, i) => i % 6 === 0).map((x) => x.p)),
    N = 160;
  place(
    "antennas",
    torso,
    patch(28, N, (i, j) => {
      const q = (i / 28) * Math.PI * 2,
        t = curve.getTangentAt(j / N),
        n = vec3(-t.y, t.x),
        cz = Math.cos(q),
        sz = Math.sin(q);
      return {
        p: curve
          .getPointAt(j / N)
          .addScaledVector(n, sz * 0.085)
          .add(vec3(0, 0, cz * 0.24)),
        n: n
          .clone()
          .multiplyScalar(sz / 0.085)
          .add(vec3(0, 0, cz / 0.24))
          .normalize(),
      };
    }),
    materials.antennas,
  );
}
function propeller(bench: Workbench): void {
  const { materials, place, addGroup, antennaRight: g, shell } = bench;
  g.position.set(0, shell.top + 0.06, 0);
  place(
    "antennas",
    g,
    lathe(
      [
        [0.36, -0.04],
        [0.37, 0.03],
        [0.28, 0.13],
        [0.12, 0.2],
        [0.075, 0.3],
        [0.07, 0.7],
        [0, 0.71],
      ],
      70,
    ),
    materials.trim,
  );
  const spinner = addGroup(g, 0, 0.66);
  place(
    "antennas",
    spinner,
    lathe(
      [
        [0, -0.1],
        [0.13, -0.1],
        [0.17, -0.03],
        [0.16, 0.08],
        [0.09, 0.17],
        [0, 0.19],
      ],
      50,
    ),
    materials.antennas,
  );
  for (let i = 0; i < 3; i++) {
    const p = addGroup(spinner, 0, 0) as Group;
    p.rotation.y = (i * Math.PI * 2) / 3;
    const a = place(
      "antennas",
      p,
      new SphereGeometry(1, 48, 24).scale(0.5, 0.028, 0.165).translate(0.6, 0, 0),
      materials.antennas,
    );
    a.rotation.x = 0.42;
  }
  let v = 0;
  bench.animators.push((e) => {
    v +=
      ((1.2 + 15 * e.energy * e.energy) * (e.energy > 0.02 ? 1 : 0) - v) *
      (1 - Math.exp(-e.dt * 2));
    spinner.rotation.y -= v * e.dt;
  });
}
export const TOPS: Record<string, TopPart> = {
  twin: { name: "Ear antennas", build: twin },
  beacon: { name: "Light beacon", build: beacon },
  dish: { name: "Satellite dish", build: dish },
  headphones: { name: "Headphones", build: headphones },
  propeller: { name: "Propeller", build: propeller },
};
