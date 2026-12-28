import { CanvasTexture, DoubleSide, MeshBasicMaterial, MeshPhysicalMaterial } from "three";
import type { Materials } from "../types";
import { flameTexture, grainTexture } from "./textures";

/** One material per paintable part. `screenTexture` is the canvas where the face is drawn. */
export function createMaterials(screenTexture: CanvasTexture): Materials {
  const make = (params: ConstructorParameters<typeof MeshPhysicalMaterial>[0]) =>
    new MeshPhysicalMaterial(params);
  const glossy = { roughness: 0.46, clearcoat: 0.3, clearcoatRoughness: 0.35 };
  const matte = { roughness: 0.78, bumpMap: grainTexture(), bumpScale: 0.5 };
  return {
    helmet: make(glossy),
    body: make(glossy),
    hands: make(glossy),
    antennas: make(glossy),
    trim: make(glossy),
    belly: make(matte),
    legs: make(matte),
    soles: make({ roughness: 0.7 }),
    joint: make({ roughness: 0.62 }),
    metal: make({ roughness: 0.28, metalness: 0.82 }),
    glow: make({ roughness: 0.25, clearcoat: 0.6 }),
    flame: new MeshBasicMaterial({
      map: flameTexture(),
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      toneMapped: false,
    }),
    light: make({ roughness: 0.25, clearcoat: 0.6, emissiveIntensity: 0.62 }),
    screen: make({
      roughness: 0.5,
      specularIntensity: 0.1,
      envMapIntensity: 0.62,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      emissiveMap: screenTexture,
      emissiveIntensity: 1.12,
    }),
  };
}
