import { BufferGeometry, CatmullRomCurve3, Vector3 } from "three";
import { clamp, patch, vec3, roundedRectPoint } from "../geometry/shapes3d";
import { BodyShape, ScreenShape, SEGMENTS } from "./shapes";

type SurfacePoint = { p: Vector3; n: Vector3; t: Vector3 };
const N = 1500;
/** The robot skin, for any body shape: knows where every point is and cuts the screen opening. */
export class Shell {
  readonly profile: CatmullRomCurve3;
  readonly top: number;
  readonly length: number;
  private readonly table: Vector3[];
  private readonly border: Vector3[];
  private readonly center: Vector3;
  private readonly bounds: number[];
  constructor(
    readonly bodyShape: BodyShape,
    readonly screenShape: ScreenShape,
  ) {
    this.profile = new CatmullRomCurve3(
      bodyShape.outline.map(([x, y]) => vec3(x, y)),
      false,
      "centripetal",
    );
    this.profile.arcLengthDivisions = N;
    this.table = this.profile.getSpacedPoints(N);
    this.top = bodyShape.outline[bodyShape.outline.length - 1][1];
    this.length = this.profile.getLength();
    this.center = vec3(0, bodyShape.screen[0]);
    this.border = screenShape.border.map(([x, y]) =>
      vec3(x * bodyShape.screen[1], bodyShape.screen[0] + y * bodyShape.screen[2]),
    );
    const xs = this.border.map((b) => b.x),
      ys = this.border.map((b) => b.y);
    this.bounds = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  }
  private indexAt(h: number): number {
    let a = 0,
      b = N;
    while (b - a > 1) {
      const half = (a + b) >> 1;
      if (this.table[half].y <= h) {
        a = half;
      } else {
        b = half;
      }
    }
    return a + clamp((h - this.table[a].y) / Math.max(1e-6, this.table[b].y - this.table[a].y));
  }
  atHeight(h: number): number {
    return this.indexAt(h) / N;
  }
  widthAt(h: number): number {
    const k = this.indexAt(h),
      a = Math.min(N - 1, Math.floor(k));
    return this.table[a].x + (this.table[a + 1].x - this.table[a].x) * (k - a);
  }
  /** `s` runs from bottom to top, `q` goes around (0 is the side, 90 degrees is the front). */
  point(s: number, q: number): SurfacePoint {
    const a = this.profile.getPointAt(clamp(s)),
      d = this.profile.getTangentAt(clamp(s, 0.0005, 0.9995)),
      F = this.bodyShape.depth,
      k = this.bodyShape.squareness,
      ring = (q: number): [number, number] => {
        const c = Math.cos(q),
          z = Math.sin(q);
        if (k === 2) {
          return [c, z];
        }
        const r = Math.pow(Math.pow(Math.abs(c), k) + Math.pow(Math.abs(z), k), -1 / k);
        return [c * r, z * r];
      };
    const [x, z] = ring(q),
      e = 1e-3,
      [x1, z1] = ring(q + e),
      [x0, z0] = ring(q - e),
      dx = (x1 - x0) / (2 * e),
      dz = (z1 - z0) / (2 * e);
    return {
      p: vec3(a.x * x, a.y, a.x * z * F),
      n: vec3(d.y * F * dz, -d.x * F * (x * dz - z * dx), -d.y * dx).normalize(),
      t: vec3(d.x * x, d.y, d.x * z * F).normalize(),
    };
  }
  /** The shell point seen from the front at (x, height); side -1 is the back. */
  onFront(x: number, h: number, side = 1): SurfacePoint {
    const k = this.bodyShape.squareness,
      u = clamp(x / Math.max(1e-6, this.widthAt(h)), -1, 1);
    return this.point(
      this.atHeight(h),
      Math.atan2(Math.pow(1 - Math.pow(Math.abs(u), k), 1 / k), u) * side,
    );
  }
  /** The shell point seen from the side at (z, height). */
  onSide(z: number, h: number, side: number): SurfacePoint {
    const k = this.bodyShape.squareness,
      u = clamp(z / (Math.max(1e-6, this.widthAt(h)) * this.bodyShape.depth), -1, 1);
    return this.point(
      this.atHeight(h),
      Math.atan2(u, Math.pow(1 - Math.pow(Math.abs(u), k), 1 / k) * side),
    );
  }
  /** The point on the crown at a distance x from the middle. */
  onTop(x: number): SurfacePoint {
    let i = N;
    while (i > 0 && this.table[i].x < Math.abs(x)) {
      i--;
    }
    return this.point(i / N, x < 0 ? Math.PI : 0);
  }
  /** A band of the shell, with its edges rounded inwards. */
  band(from: number, to: number, border: number): BufferGeometry {
    const a = from <= 0 ? 0 : this.atHeight(from),
      b = to >= this.top ? 1 : this.atHeight(to),
      r = border / this.length,
      K = 5,
      J = 96;
    return patch(260, J + K * 2, (i, j) => {
      const q = (i / 260) * Math.PI * 2,
        lower = from > 0 ? r : 0,
        upper = to < this.top ? r : 0,
        k = j < K ? 1 - j / K : j > J + K ? (j - J - K) / K : 0,
        g = (k * Math.PI) / 2,
        side = j < K ? -1 : 1;
      if (k === 0 || (side < 0 ? lower : upper) === 0) {
        return this.point(a + lower + (b - a - lower - upper) * clamp((j - K) / J), q);
      }
      const c = this.point((side < 0 ? a + lower : b - upper) + side * r * Math.sin(g), q);
      return {
        p: c.p.addScaledVector(c.n, -border * (1 - Math.cos(g))),
        n: c.n
          .clone()
          .multiplyScalar(Math.cos(g))
          .addScaledVector(c.t, side * Math.sin(g))
          .normalize(),
      };
    });
  }
  /** Positive outside the screen outline, negative inside. Only the sign matters for clipping. */
  outsideScreen = (p: Vector3): number => {
    const B = this.border,
      [x0, x1, y0, y1] = this.bounds;
    if (p.z < 0 || p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) {
      return 1;
    }
    let inward = false;
    for (let i = 0, j = SEGMENTS - 1; i < SEGMENTS; j = i++) {
      const a = B[j],
        b = B[i];
      if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) {
        inward = !inward;
      }
    }
    return inward ? -1 : 1;
  };
  /** The lip that turns from the shell into the screen. */
  lip(): BufferGeometry {
    const R = 0.085,
      K = 8,
      B = this.border,
      C = this.center;
    return patch(SEGMENTS, K + 3, (i, row) => {
      const j = row - 1; // the first row goes under the shell so that no gap is left
      const a = B[i % SEGMENTS],
        b = B[(i + 1) % SEGMENTS],
        z = B[(i + SEGMENTS - 1) % SEGMENTS],
        s = this.onFront(a.x, a.y),
        t = this.onFront(b.x, b.y).p.sub(this.onFront(z.x, z.y).p).normalize(),
        inward = s.n.clone().cross(t).normalize();
      if (inward.dot(vec3(C.x - a.x, C.y - a.y)) < 0) {
        inward.negate();
      }
      if (j < 0) {
        return { p: s.p.addScaledVector(inward, -0.02).addScaledVector(s.n, -0.003), n: s.n };
      }
      const g = (Math.min(1, j / K) * Math.PI) / 2,
        extra = j > K ? (j - K) * 0.09 : 0;
      return {
        p: s.p
          .addScaledVector(inward, R * Math.sin(g))
          .addScaledVector(s.n, -R * (1 - Math.cos(g)) - extra),
        n: s.n.clone().multiplyScalar(Math.cos(g)).addScaledVector(inward, Math.sin(g)).normalize(),
      };
    });
  }
  /** The screen: a curved glass fitted into the opening. Its drawing is seen from the front. */
  glass(): BufferGeometry {
    const K = 48,
      C = this.center,
      side =
        3.6 *
        this.screenShape.faceScale *
        Math.min(this.bodyShape.screen[1], this.bodyShape.screen[2]);
    return patch(SEGMENTS, K, (i, j) => {
      const k = Math.sqrt(j / K),
        a = this.border[i % SEGMENTS],
        x = C.x + (a.x - C.x) * k,
        y = C.y + (a.y - C.y) * k,
        s = this.onFront(x, y);
      return {
        p: s.p.addScaledVector(s.n, -0.115 + 0.075 * (1 - Math.pow(k, 8))),
        n: s.n,
        u: (x - C.x) / side + 0.5,
        v: (y - C.y) / side + 0.5,
      };
    });
  }
  /** The white plate that hugs the top and runs down the back. */
  plate(): BufferGeometry {
    const W = 0.57,
      C = 1.08,
      R = 0.2,
      TURNS = 176;
    // Outside in: how far it pulls back from the edge and how high it is. Then the lid closes to the middle.
    const border: [number, number][] = [
      [0, -0.05],
      [0, 0.0],
      [0, 0.04],
    ];
    for (let k = 1; k <= 8; k++) {
      const q = ((k / 8) * Math.PI) / 2;
      border.push([0.06 * (1 - Math.cos(q)), 0.04 + 0.06 * Math.sin(q)]);
    }
    const lines = border.length - 1 + 12,
      point = (u: number, v: number): Vector3 => {
        const j = Math.min(v, border.length - 1),
          a = border[Math.floor(j)],
          b = border[Math.min(border.length - 1, Math.floor(j) + 1)],
          blend = j - Math.floor(j),
          d = a[0] + (b[0] - a[0]) * blend,
          height = a[1] + (b[1] - a[1]) * blend,
          inward = 1 - Math.max(0, v - border.length + 1) / 12;
        const [x, y] = roundedRectPoint(u, W - d, C - d, R - d),
          c = this.onBack(x * inward, 0.575 + y * inward);
        return c.p.addScaledVector(c.n, height);
      };
    const normal = (u: number, j: number): Vector3 => {
      const J = Math.min(j, lines - 0.5);
      return point(u + 0.002, J)
        .sub(point(u - 0.002, J))
        .cross(point(u, J + 0.4).sub(point(u, Math.max(0, J - 0.4))))
        .normalize();
    };
    // The outer side is decided on the lid, which faces up, and applies to the whole piece.
    const outward = Math.sign(normal(0, lines - 1).y);
    return patch(TURNS, lines, (i, j) => ({
      p: point(i / TURNS, j),
      n: normal(i / TURNS, j).multiplyScalar(outward),
    }));
  }
  /** Walking `arcLength` from the crown towards the back, and x sideways. */
  onBack(x: number, arcLength: number): SurfacePoint {
    return this.point(1 - Math.hypot(arcLength, x) / this.length, Math.atan2(-arcLength, x));
  }
}
