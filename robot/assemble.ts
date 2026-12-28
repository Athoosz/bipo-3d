import { BufferGeometry, CapsuleGeometry, Group, Mesh, SphereGeometry, TorusGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { patch, clip } from "./geometry/shapes3d";
import { Shell } from "./shape/Shell";
import { BODY_SHAPES, SCREEN_SHAPES } from "./shape/shapes";
import { ARMS } from "./parts/arms";
import { BACKS } from "./parts/back";
import { HANDS } from "./parts/hands";
import { LEGS } from "./parts/legs";
import { TOPS } from "./parts/tops";
import type { Workbench, Materials, Animator } from "./types";

/** Which part the robot uses in each slot. */
export type Build = {
  body: string;
  screen: string;
  top: string;
  arms: string;
  hands: string;
  legs: string;
  back: string;
  /** "round" light, or the "plate" on top with a square light. */
  chest: string;
};
export const DEFAULT_BUILD: Build = {
  body: "egg",
  screen: "original",
  top: "twin",
  arms: "smooth",
  hands: "round",
  legs: "walking",
  back: "none",
  chest: "round",
};
export const SLOTS: [keyof Build, string, Record<string, { name: string }>][] = [
  ["body", "Body", BODY_SHAPES],
  ["screen", "Screen", SCREEN_SHAPES],
  ["top", "Head", TOPS],
  ["hands", "Hands", HANDS],
  ["arms", "Arms", ARMS],
  ["legs", "Legs", LEGS],
  ["back", "Back", BACKS],
];
export type Assembly = {
  root: Group;
  torso: Group;
  armLeft: Group;
  armRight: Group;
  handLeft: Group;
  handRight: Group;
  antennaLeft: Group;
  antennaRight: Group;
  meshes: Record<string, Mesh[]>;
  animators: Animator[];
  shell: Shell;
  lift: number;
  dispose: () => void;
};

/** Cutting the shell is slow, so it is kept for the next part swap. */
const shellCache = new Map<string, { shell: Shell; geometry: Record<string, BufferGeometry> }>();
function shellFor(
  body: string,
  screen: string,
): { shell: Shell; geometry: Record<string, BufferGeometry> } {
  const key = `${body} ${screen}`,
    cached = shellCache.get(key);
  if (cached) {
    return cached;
  }
  const shell = new Shell(BODY_SHAPES[body], SCREEN_SHAPES[screen]),
    entry = { shell, geometry: {} };
  shellCache.set(key, entry);
  return entry;
}

export function assemble(materials: Materials, build: Build): Assembly {
  const { shell, geometry: cache } = shellFor(build.body, build.screen),
    bodyShape = shell.bodyShape,
    SEAM = bodyShape.seam,
    WAIST = bodyShape.waist,
    TOP = shell.top,
    root = new Group(),
    torso = new Group(),
    meshes: Assembly["meshes"] = {},
    animators: Animator[] = [];
  root.add(torso);
  const place: Workbench["place"] = (name, parent, geometry, mat) => {
    const mesh = new Mesh(geometry, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.name = name;
    parent.add(mesh);
    (meshes[name] ??= []).push(mesh);
    return mesh;
  };
  const addGroup: Workbench["addGroup"] = (parent, x, y, z = 0) => {
    const geometry = new Group();
    geometry.position.set(x, y, z);
    parent.add(geometry);
    return geometry;
  };
  const once = (name: string, build: () => BufferGeometry): BufferGeometry =>
    (cache[name] ??= build());
  const band = (a: number, b: number, margin: number): BufferGeometry => shell.band(a, b, margin),
    outsideScreen = shell.outsideScreen;

  //# Helmet, body and belly
  const cutScreen = (geometry: BufferGeometry) => clip(geometry, outsideScreen);
  place(
    "shell",
    torso,
    once("helmet", () => cutScreen(band(SEAM, TOP, 0.012))),
    materials.helmet,
  );
  place(
    "shell",
    torso,
    once("body", () => cutScreen(band(WAIST, SEAM, 0.03))),
    materials.body,
  );
  place(
    "shell",
    torso,
    once("belly", () => band(0, WAIST, 0.03)),
    materials.belly,
  );
  //#
  const core = place(
    "shell",
    torso,
    once("core", () => band(0, TOP, 0)),
    materials.joint,
  );
  core.scale.set(0.972, 0.988, 0.9);
  core.position.y = 0.04;
  core.castShadow = false;

  //# The glass screen
  const rim = once("rim", () => shell.lip());
  place(
    "screen",
    torso,
    once("rim-top", () => clip(rim, (p) => p.y - SEAM)),
    materials.helmet,
  );
  place(
    "screen",
    torso,
    once("rim-bottom", () => clip(rim, (p) => SEAM - p.y)),
    materials.body,
  );
  const glass = once("glass", () => shell.glass());
  place("screen", torso, glass, materials.screen).castShadow = false;
  //#
  for (const side of [1, -1]) {
    place(
      "arms",
      torso,
      once("shoulder" + side, () =>
        patch(48, 10, (i, j) => {
          const q = (i / 48) * Math.PI * 2,
            r = (j / 10) * 0.46,
            c = shell.onSide(r * Math.cos(q), bodyShape.shoulder[1] - 0.02 + r * Math.sin(q), side);
          return { p: c.p.addScaledVector(c.n, 0.003), n: c.n };
        }),
      ),
      materials.joint,
    );
  }

  const antennaRight = addGroup(torso, 0, 0),
    antennaLeft = addGroup(torso, 0, 0),
    b: Workbench = {
      materials,
      shell,
      bodyShape,
      root,
      torso,
      antennaRight,
      antennaLeft,
      animators,
      place,
      addGroup,
    };
  const buildArm = (side: number): [Group, Group] => {
    const shoulder = addGroup(
      torso,
      (bodyShape.shoulder[0] + ARMS[build.arms].offset) * side,
      bodyShape.shoulder[1],
    );
    ARMS[build.arms].build(b, shoulder, side);
    const { holdPoint } = HANDS[build.hands].build(b, shoulder, side);
    return [shoulder, addGroup(shoulder, holdPoint.x, holdPoint.y, holdPoint.z)];
  };
  const [armLeft, handLeft] = buildArm(1),
    [armRight, handRight] = buildArm(-1);
  LEGS[build.legs].build(b);
  BACKS[build.back].build(b);
  TOPS[build.top].build(b);

  if (build.chest === "plate") {
    const plate = once("plate", () => shell.plate());
    place("trim", torso, plate, materials.trim);
    const x = bodyShape.light ?? 0.6 * shell.widthAt(WAIST);
    const light = shell.onFront(x, WAIST);
    const lampMount = addGroup(torso, 0, 0);
    lampMount.position.copy(light.p);
    lampMount.lookAt(light.p.clone().add(light.n));
    place("trim", lampMount, new RoundedBoxGeometry(0.6, 0.42, 0.13, 6, 0.06), materials.legs);
    place(
      "trim",
      lampMount,
      new RoundedBoxGeometry(0.47, 0.29, 0.1, 6, 0.045).translate(0, 0, 0.03),
      materials.light,
    );
    for (const x of [-0.22, 0.22]) {
      const c = shell.onBack(x, 1.45),
        geometry = addGroup(torso, 0, 0);
      geometry.position.copy(c.p).addScaledVector(c.n, 0.1);
      geometry.lookAt(geometry.position.clone().add(c.n));
      place("trim", geometry, new TorusGeometry(0.055, 0.014, 10, 32), materials.soles);
      place("trim", geometry, new CapsuleGeometry(0.01, 0.05, 4, 8), materials.soles).rotation.z =
        0.7;
    }
  } else {
    //# The chest light
    const light = shell.onFront(0, WAIST);
    const lampMount = addGroup(torso, 0, 0);
    lampMount.position.copy(light.p);
    lampMount.lookAt(light.p.clone().add(light.n));
    place("trim", lampMount, new TorusGeometry(0.22, 0.06, 20, 48), materials.metal);
    place("trim", lampMount, new SphereGeometry(0.19, 32, 24).scale(1, 1, 0.35), materials.light);
    //#
  }
  const shared = new Set(Object.values(cache)),
    dispose = (): void => {
      for (const mesh of Object.values(meshes).flat()) {
        if (!shared.has(mesh.geometry)) {
          mesh.geometry.dispose();
        }
      }
    };
  return {
    root,
    torso,
    armLeft,
    armRight,
    handLeft,
    handRight,
    antennaLeft,
    antennaRight,
    meshes,
    animators,
    shell,
    lift: LEGS[build.legs].lift,
    dispose,
  };
}
