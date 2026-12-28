import {
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  Shape,
  TorusGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { lathe } from "../geometry/shapes3d";
import type { Workbench } from "../types";
import { createFlame } from "./flame";

type LegStyle = {
  name: string;
  /** how much the body is raised */ lift: number;
  build: (bench: Workbench) => void;
};
const sides = (bench: Workbench): Group[] =>
  [-1, 1].map((l) => {
    const g = bench.addGroup(bench.root, bench.bodyShape.legSpread * l, 0);
    g.scale.setScalar(bench.bodyShape.legScale);
    return g;
  });
/** Lays down a side-view drawing (z, y) and gives it a width in x. */
const sideExtrude = (s: Shape, width: number, corner = 0.03): BufferGeometry =>
  new ExtrudeGeometry(s, {
    depth: width - corner * 2,
    bevelSize: corner,
    bevelThickness: corner,
    bevelSegments: 4,
    curveSegments: 40,
  })
    .translate(0, 0, -width / 2 + corner)
    .rotateY(-Math.PI / 2);
const hip = (bench: Workbench, g: Group, y: number, k = 1): Mesh =>
  bench.place(
    "legs",
    g,
    lathe([
      [0, y],
      [0.62 * k, y],
      [0.72 * k, y + 0.06],
      [0.76 * k, y + 0.22],
      [0.74 * k, 1.6],
      [0.5 * k, 1.78],
      [0, 1.86],
    ]),
    bench.materials.legs,
  );

function walking({ materials, place, addGroup, root, bodyShape }: Workbench): void {
  const X = bodyShape.legSpread,
    built = root.children.length;
  //# The legs and soles
  for (const x of [-X, X]) {
    const leg = addGroup(root, x, 0);
    place(
      "legs",
      leg,
      lathe([
        [0.8, 0.3],
        [0.835, 0.6],
        [0.875, 0.95],
        [0.89, 1.25],
        [0.84, 1.55],
        [0.55, 1.8],
        [0, 1.88],
      ]),
      materials.legs,
    );
    place(
      "legs",
      leg,
      lathe([
        [0, 0],
        [0.62, 0],
        [0.74, 0.02],
        [0.8, 0.1],
        [0.808, 0.2],
        [0.8, 0.3],
      ]),
      materials.soles,
    );
  }
  //#
  for (const p of root.children.slice(built)) {
    p.scale.setScalar(bodyShape.legScale);
  }
}
function wheels(bench: Workbench): void {
  const R = 0.66,
    { materials, place, addGroup } = bench;
  for (const g of sides(bench)) {
    hip(bench, g, 1.36, 0.6);
    const axle = addGroup(g, 0, R),
      s = new Shape();
    s.absarc(0, 0, 0.9, 0.12, Math.PI - 0.12);
    s.absarc(0, 0, 0.755, Math.PI - 0.12, 0.12, true);
    place("legs", g, sideExtrude(s, 0.74, 0.035).translate(0, R, 0), materials.legs);
    const layDown = (x: BufferGeometry): BufferGeometry => x.rotateZ(Math.PI / 2);
    place(
      "legs",
      axle,
      layDown(
        lathe(
          [
            [0.4, -0.2],
            [0.5, -0.25],
            [0.61, -0.21],
            [0.655, -0.1],
            [0.66, 0],
            [0.655, 0.1],
            [0.61, 0.21],
            [0.5, 0.25],
            [0.4, 0.2],
          ],
          90,
        ),
      ),
      materials.soles,
    );
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2,
        d = place("legs", axle, new RoundedBoxGeometry(0.34, 0.05, 0.1, 2, 0.02), materials.soles);
      d.position.set(0, Math.cos(a) * 0.655, Math.sin(a) * 0.655);
      d.rotation.x = a;
    }
    place(
      "legs",
      axle,
      layDown(
        lathe(
          [
            [0, -0.2],
            [0.34, -0.17],
            [0.42, -0.21],
            [0.42, 0.21],
            [0.34, 0.17],
            [0, 0.2],
          ],
          80,
        ),
      ),
      materials.metal,
    );
    for (const l of [-1, 1]) {
      place(
        "legs",
        axle,
        new TorusGeometry(0.27, 0.028, 12, 48).rotateY(Math.PI / 2).translate(0.195 * l, 0, 0),
        materials.light,
      );
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        place(
          "legs",
          axle,
          new CylinderGeometry(0.035, 0.035, 0.05, 16)
            .rotateZ(Math.PI / 2)
            .translate(0.2 * l, Math.cos(a) * 0.14, Math.sin(a) * 0.14),
          materials.joint,
        );
      }
    }
    bench.animators.push((state) => {
      axle.rotation.x = state.travel / (R * bench.bodyShape.legScale);
    });
  }
}
function tracks(bench: Workbench): void {
  const L = 0.86,
    R = 0.44,
    Y = R + 0.09,
    { materials, place, addGroup } = bench,
    loop = 4 * L + Math.PI * 2 * R,
    N = 30;
  for (const g of sides(bench)) {
    hip(bench, g, 0.8);
    const s = new Shape();
    s.moveTo(-L, -R);
    s.lineTo(L, -R);
    s.absarc(L, 0, R, -Math.PI / 2, Math.PI / 2);
    s.lineTo(-L, R);
    s.absarc(-L, 0, R, Math.PI / 2, Math.PI * 1.5);
    place("legs", g, sideExtrude(s, 0.74, 0.03).translate(0, Y, 0), materials.soles);
    const t = new Shape();
    t.moveTo(-L, -0.3);
    t.lineTo(L, -0.3);
    t.absarc(L, 0, 0.3, -Math.PI / 2, Math.PI / 2);
    t.lineTo(-L, 0.3);
    t.absarc(-L, 0, 0.3, Math.PI / 2, Math.PI * 1.5);
    place("legs", g, sideExtrude(t, 0.86, 0.04).translate(0, Y, 0), materials.legs);
    const spinning: Group[] = [];
    for (const z of [-L, 0, L]) {
      const r = addGroup(g, 0, Y, z);
      spinning.push(r);
      for (const l of [-1, 1]) {
        const radius = z ? 0.22 : 0.15;
        place(
          "legs",
          r,
          lathe(
            [
              [0, 0.1],
              [radius * 0.4, 0.1],
              [radius * 0.55, 0.05],
              [radius * 0.85, 0.06],
              [radius, 0.02],
              [radius, -0.05],
            ],
            40,
          )
            .rotateZ((-Math.PI / 2) * l)
            .translate(0.42 * l, 0, 0),
          materials.metal,
        );
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          place(
            "legs",
            r,
            new CylinderGeometry(0.018, 0.018, 0.04, 12)
              .rotateZ(Math.PI / 2)
              .translate(0.475 * l, Math.cos(a) * radius * 0.7, Math.sin(a) * radius * 0.7),
            materials.joint,
          );
        }
      }
    }
    const treads = Array.from({ length: N }, () =>
      place("legs", g, new RoundedBoxGeometry(0.8, 0.1, 0.15, 2, 0.025), materials.soles),
    );
    bench.animators.push((state) => {
      const d0 = state.travel / bench.bodyShape.legScale;
      for (const r of spinning) {
        r.rotation.x = d0 / R;
      }
      treads.forEach((tread, i) => {
        let d = ((((i / N) * loop - d0) % loop) + loop) % loop,
          y = -1,
          z = 0,
          a = 0;
        if (d < 2 * L) {
          z = d - L;
        } else if ((d -= 2 * L) < Math.PI * R) {
          a = d / R;
          z = L + Math.sin(a) * R;
          y = -Math.cos(a);
        } else if ((d -= Math.PI * R) < 2 * L) {
          z = L - d;
          y = 1;
          a = Math.PI;
        } else {
          a = Math.PI + (d - 2 * L) / R;
          z = -L + Math.sin(a) * R;
          y = -Math.cos(a);
        }
        tread.position.set(0, Y + y * (R + 0.03), z);
        tread.rotation.x = -a;
      });
    });
  }
}
function hover(bench: Workbench): void {
  const { materials, place, root, addGroup } = bench,
    g = addGroup(root, 0, 0),
    k = bench.bodyShape.legSpread / 1.2;
  g.scale.set(k, 1, k);
  place(
    "legs",
    g,
    lathe(
      [
        [1.62, 1.16],
        [1.56, 0.92],
        [1.3, 0.66],
        [0.98, 0.5],
        [0.9, 0.46],
      ],
      60,
    ),
    materials.legs,
  );
  place(
    "legs",
    g,
    lathe(
      [
        [0.9, 0.5],
        [0.97, 0.44],
        [0.99, 0.34],
        [0.93, 0.22],
        [0.86, 0.2],
        [0.8, 0.26],
        [0.74, 0.42],
        [0, 0.44],
      ],
      90,
    ),
    materials.metal,
  );
  place(
    "legs",
    g,
    new TorusGeometry(0.7, 0.05, 14, 72).rotateX(Math.PI / 2).translate(0, 0.33, 0),
    materials.glow,
  );
  const f = createFlame(bench, g, 0.72, 1.05, 0.3);
  bench.animators.push((state) => {
    const lift = 0.28 + 0.42 * Math.min(1, state.energy * 3);
    bench.root.position.y +=
      (lift + 0.07 * Math.sin(state.t * 1.9) - bench.root.position.y) *
      (1 - Math.exp(-state.dt * 3));
    f((0.55 + 0.45 * lift) * (1 + 0.5 * state.voice * (state.energy > 0.5 ? 1 : 0)));
  });
}
export const LEGS: Record<string, LegStyle> = {
  walking: { name: "Legs", lift: 0, build: walking },
  wheels: { name: "Wheels", lift: 0.36, build: wheels },
  tracks: { name: "Tracks", lift: 0.14, build: tracks },
  hover: { name: "Hover", lift: 0, build: hover },
};
