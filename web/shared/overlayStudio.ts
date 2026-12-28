import { Color, HemisphereLight, Mesh, PlaneGeometry, ShadowMaterial } from "three";
import { Studio } from "./Studio";

/** A studio with no backdrop of its own, whose floor shadow takes the colour behind it. */
export function createOverlayStudio(canvas: HTMLCanvasElement) {
  const studio = new Studio(canvas);
  studio.scene.background = null;
  studio.renderer.setClearAlpha(0);

  const hemisphere = studio.scene.children.find(
    (child) => child instanceof HemisphereLight,
  ) as HemisphereLight;
  const floor = (
    studio.scene.children.find(
      (child) => child instanceof Mesh && child.material instanceof ShadowMaterial,
    ) as Mesh<PlaneGeometry, ShadowMaterial>
  ).material;

  const tint = (page: string): void => {
    hemisphere.groundColor.set(page).lerp(new Color("#a4acbf"), 0.45);
    floor.color.set(page).multiplyScalar(0.3);
    studio.blob.color.set(page).multiplyScalar(0.28);
    floor.opacity = 0.42;
    studio.blob.opacity = 0.5;
  };
  return { studio, tint };
}
