import { Robot } from "../../robot/Robot";
import { smoothstep } from "../../robot/geometry/shapes3d";
import { $, isNarrow, isTouch, mix } from "../shared/dom";
import { createOverlayStudio } from "../shared/overlayStudio";
import { scroll, view } from "./state";

/** The robot in 3D, drawn over the page. */
export const canvas = $<HTMLCanvasElement>("#robot");

type Stage = ReturnType<typeof createOverlayStudio> & { robot: Robot };

function createStage(): Stage | null {
  try {
    const overlay = createOverlayStudio(canvas);
    // The soft shadow is most of the work of a frame. Phones keep only the contact shadow.
    if (isTouch) overlay.studio.renderer.shadowMap.enabled = false;
    return { ...overlay, robot: new Robot(isTouch ? 512 : 1024) };
  } catch (error) {
    // No WebGL: the page shows a photo instead.
    document.documentElement.classList.add("no-3d");
    console.warn(error);
    return null;
  }
}

const stage = createStage();

export const has3d = stage !== null;

/** Without WebGL only `tint` may be used; `studio` and `robot` need `has3d`. */
export const { studio, tint, robot } = stage ?? ({ tint: () => {} } as unknown as Stage);
stage?.studio.scene.add(stage.robot.group);

/** Moves the camera so the robot lands where `view` says, zooming into its screen on a dive. */
export function frameRobot(): void {
  const w = innerWidth;
  const h = innerHeight;
  const camera = studio.camera;
  const dive = scroll.dive;
  const z = smoothstep(0.05, 1, dive);
  const fill = Math.max(w / 2.7, h / 1.9);
  const pixelsPerUnit = view.pixelsPerUnit * Math.pow(fill / view.pixelsPerUnit, z);
  const TARGET = 3.6;
  const EYE = 4.32;
  const x = mix(view.x, w / 2, smoothstep(0, 0.5, dive));
  const eyeY = mix(view.feet - EYE * view.pixelsPerUnit, h / 2, smoothstep(0, 0.6, dive));
  const y = eyeY + (EYE - TARGET) * pixelsPerUnit;
  camera.position.set(0, TARGET + 0.8 * (1 - z), 34);
  camera.lookAt(0, TARGET, 0);
  camera.aspect = w / h;
  camera.zoom = (pixelsPerUnit * 2 * 34 * Math.tan((8.5 * Math.PI) / 180)) / h;
  camera.setViewOffset(w, h, w / 2 - x, h / 2 - y, w, h);
  camera.updateProjectionMatrix();
}

export function resizeStage(): void {
  studio.resize(
    innerWidth,
    innerHeight,
    Math.min(devicePixelRatio, isTouch || isNarrow() ? 1.5 : 1.75),
  );
  $<SVGSVGElement>("#letters").setAttribute("viewBox", `0 0 ${innerWidth} ${innerHeight}`);
}
