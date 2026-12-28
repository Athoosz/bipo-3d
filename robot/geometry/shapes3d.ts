import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  LatheGeometry,
  Vector2,
  Vector3,
} from "three";

/** Shape tools that work for any robot. */
export const vec3 = (x: number, y: number, z = 0): Vector3 => new Vector3(x, y, z);
export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const smoothstep = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type SurfacePoint = { p: Vector3; n: Vector3; u?: number; v?: number };
/** A surface made of rows and columns of points. */
export function patch(
  columns: number,
  rows: number,
  at: (i: number, j: number) => SurfacePoint,
): BufferGeometry {
  const pos: number[] = [],
    nor: number[] = [],
    uv: number[] = [],
    idx: number[] = [],
    w = columns + 1;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const q = at(i, j);
      pos.push(q.p.x, q.p.y, q.p.z);
      nor.push(q.n.x, q.n.y, q.n.z);
      uv.push(q.u ?? i / columns, q.v ?? j / rows);
      if (i < columns && j < rows) {
        const k = j * w + i;
        idx.push(k, k + 1, k + w, k + 1, k + w + 1, k + w);
      }
    }
  }
  // Turn every triangle to the side its normals say is the outside.
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    n = new Vector3();
  for (let t = 0; t < idx.length; t += 3) {
    a.fromArray(pos, idx[t] * 3);
    b.fromArray(pos, idx[t + 1] * 3).sub(a);
    c.fromArray(pos, idx[t + 2] * 3).sub(a);
    n.set(0, 0, 0);
    for (let k = 0; k < 3; k++) {
      n.x += nor[idx[t + k] * 3];
      n.y += nor[idx[t + k] * 3 + 1];
      n.z += nor[idx[t + k] * 3 + 2];
    }
    if (b.cross(c).dot(n) < 0) {
      const k = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = k;
    }
  }
  return createGeometry(pos, nor, uv, idx);
}
function createGeometry(pos: number[], nor: number[], uv: number[], idx: number[]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** Cuts a mesh exactly on the line where `keep` is 0 and keeps the positive side. */
export function clip(g: BufferGeometry, keep: (p: Vector3) => number): BufferGeometry {
  const attributes = [
      ["position", 3],
      ["normal", 3],
      ["uv", 2],
    ].map(([n, t]) => ({ t: t as number, d: Array.from(g.getAttribute(n as string).array) })),
    [pos] = attributes;
  const oldIndex = Array.from(g.index!.array),
    newIndex: number[] = [],
    n = pos.d.length / 3,
    p = new Vector3(),
    values: number[] = [],
    made = new Map<number, number>();
  for (let i = 0; i < n; i++) {
    values.push(keep(p.fromArray(pos.d, i * 3)));
  }
  const between = (i: number, j: number): number => {
    const a = Math.min(i, j),
      b = Math.max(i, j),
      key = a * n + b,
      cached = made.get(key);
    if (cached !== undefined) {
      return cached;
    }
    const A = new Vector3().fromArray(pos.d, a * 3),
      B = new Vector3().fromArray(pos.d, b * 3);
    let lo = 0,
      hi = 1;
    for (let k = 0; k < 14; k++) {
      const half = (lo + hi) / 2;
      if (keep(p.lerpVectors(A, B, half)) > 0 === values[a] > 0) {
        lo = half;
      } else {
        hi = half;
      }
    }
    const id = pos.d.length / 3;
    for (const l of attributes) {
      for (let k = 0; k < l.t; k++) {
        l.d.push(l.d[a * l.t + k] + (l.d[b * l.t + k] - l.d[a * l.t + k]) * lo);
      }
    }
    made.set(key, id);
    return id;
  };
  for (let t = 0; t < oldIndex.length; t += 3) {
    const tri = [oldIndex[t], oldIndex[t + 1], oldIndex[t + 2]],
      inside = tri.filter((i) => values[i] > 0).length;
    if (inside === 3) {
      newIndex.push(...tri);
    }
    if (inside === 0 || inside === 3) {
      continue;
    }
    const lone = tri.findIndex((i) => values[i] > 0 === (inside === 1)),
      a = tri[lone],
      b = tri[(lone + 1) % 3],
      c = tri[(lone + 2) % 3],
      ab = between(a, b),
      ac = between(a, c);
    if (inside === 1) {
      newIndex.push(a, ab, ac);
    } else {
      newIndex.push(ab, b, c, ab, c, ac);
    }
  }
  return createGeometry(attributes[0].d, attributes[1].d, attributes[2].d, newIndex);
}

/** Lathe part: [radius, height] pairs joined by a smooth curve. */
export function lathe(points: number[][], steps = 64): BufferGeometry {
  const c = new CatmullRomCurve3(
      points.map(([r, y]) => vec3(r, y)),
      false,
      "centripetal",
    ),
    l: Vector2[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = c.getPointAt(i / steps);
    l.push(new Vector2(Math.max(0, p.x), p.y));
  }
  // The outside shows when the profile goes up on the right; if it came reversed, flip it.
  let area = 0;
  l.forEach((a, i) => {
    const b = l[(i + 1) % l.length];
    area += a.x * b.y - b.x * a.y;
  });
  if (area < 0) {
    l.reverse();
  }
  const g = new LatheGeometry(l, 72);
  return g;
}

/** A tube that tapers along a curve. */
export function tube(
  points: Vector3[],
  radius: (t: number) => number,
  steps = 80,
  sides = 20,
): BufferGeometry {
  const c = new CatmullRomCurve3(points, false, "centripetal"),
    f = c.computeFrenetFrames(steps, false);
  return patch(sides, steps, (i, j) => {
    const q = (i / sides) * Math.PI * 2,
      n = f.normals[j]
        .clone()
        .multiplyScalar(Math.cos(q))
        .addScaledVector(f.binormals[j], Math.sin(q));
    return { p: c.getPointAt(j / steps).addScaledVector(n, radius(j / steps)), n };
  });
}

/** A point around a rounded rectangle; `u` goes from 0 to 1, w and h are half sizes. */
export function roundedRectPoint(u: number, w: number, h: number, r: number): [number, number] {
  const sides = [
    2 * (h - r),
    (Math.PI * r) / 2,
    2 * (w - r),
    (Math.PI * r) / 2,
    2 * (h - r),
    (Math.PI * r) / 2,
    2 * (w - r),
    (Math.PI * r) / 2,
  ];
  let s = (((u % 1) + 1) % 1) * sides.reduce((x, y) => x + y, 0),
    k = 0;
  while (k < 7 && s > sides[k]) {
    s -= sides[k];
    k++;
  }
  const corner = [
      [w - r, h - r],
      [-w + r, h - r],
      [-w + r, -h + r],
      [w - r, -h + r],
    ][k >> 1],
    a = ((k >> 1) * Math.PI) / 2;
  if (k % 2) {
    return [corner[0] + r * Math.cos(a + s / r), corner[1] + r * Math.sin(a + s / r)];
  }
  const rest = sides[k] - s;
  return [
    corner[0] + r * Math.cos(a) + Math.sin(a) * rest,
    corner[1] + r * Math.sin(a) - Math.cos(a) * rest,
  ];
}
