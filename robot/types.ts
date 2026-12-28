import type { BufferGeometry, Group, Material, Mesh, MeshPhysicalMaterial, Vector3 } from "three";
import type { Shell } from "./shape/Shell";
import type { BodyShape } from "./shape/shapes";

export type PaintablePart =
  | "helmet"
  | "body"
  | "belly"
  | "legs"
  | "soles"
  | "hands"
  | "antennas"
  | "trim"
  | "metal"
  | "joint"
  | "screen"
  | "light";
/** The paintable parts plus the pulsing glow and the jet flame, both tinted by the light colour. */
export type Materials = Record<PaintablePart, MeshPhysicalMaterial> & {
  glow: MeshPhysicalMaterial;
  flame: Material;
};
/** What every part knows about the robot on each frame. */
export type FrameState = {
  t: number;
  dt: number;
  voice: number;
  energy: number;
  travel: number;
  grip: [number, number];
  thumbsUp: number;
};
export type Animator = (e: FrameState) => void;
/** The workbench where the parts are put together. */
export type Workbench = {
  materials: Materials;
  shell: Shell;
  bodyShape: BodyShape;
  root: Group;
  torso: Group;
  antennaLeft: Group;
  antennaRight: Group;
  animators: Animator[];
  place: (name: string, parent: Group, geometry: BufferGeometry, material: Material) => Mesh;
  addGroup: (parent: Group, x: number, y: number, z?: number) => Group;
};
/** A finished hand: where it holds things. */
export type Hand = { holdPoint: Vector3 };
