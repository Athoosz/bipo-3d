import { Vector3 } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { clamp } from "../../robot/geometry/shapes3d";
import { $ } from "../shared/dom";
import { canvas, robot, studio } from "./state";

/** Orbit camera that keeps the robot centred in the room the panel leaves free. */
const orbit = new OrbitControls(studio.camera, canvas);
orbit.target.set(0, 3.62, 0);
orbit.enableDamping = true;
orbit.enablePan = false;
orbit.minPolarAngle = 0.9;
orbit.maxPolarAngle = 1.6;
orbit.minDistance = 16;
orbit.maxDistance = 52;
studio.camera.position.set(0, 4.4, 34);

let offset = 0;

export const frontView = (): void => {
  studio.camera.position.set(0, 4.4, 34);
};

export function updateCamera(dt: number): void {
  const open = !document.body.classList.contains("closed");
  const narrow = innerWidth < 760;
  offset += ((open && !narrow ? 180 : 0) - offset) * (1 - Math.exp(-dt * 8));
  const free = innerWidth - offset * 2;
  const camera = studio.camera;
  camera.zoom = Math.min(1, (free / innerHeight) * 1.15) * (narrow && open ? 0.72 : 1);
  const up = narrow && open ? innerHeight * 0.24 : 0;
  camera.setViewOffset(innerWidth, innerHeight, offset, up, innerWidth, innerHeight);
  const height = robot.height;
  orbit.target.y += (0.565 * height - orbit.target.y) * (1 - Math.exp(-dt * 4));
  camera.zoom *= Math.min(1, 6.9 / height);
  camera.updateProjectionMatrix();
  orbit.update();
}

/** The robot's eyes follow the mouse while "watch the mouse" is checked. */
export function setUpGaze(): void {
  const follow = $<HTMLInputElement>("#follow");
  const centre = new Vector3();
  const rest = () => {
    robot.aim.x = robot.aim.y = 0;
  };
  addEventListener("pointermove", (event) => {
    if (!follow.checked) return;
    centre.set(0, 4, 0).project(studio.camera);
    const x = ((centre.x + 1) / 2) * innerWidth;
    const y = ((1 - centre.y) / 2) * innerHeight;
    robot.aim.x = clamp((event.clientX - x) / (innerWidth * 0.42), -1, 1);
    robot.aim.y = clamp((event.clientY - y) / (innerHeight * 0.45), -1, 1);
  });
  document.addEventListener("pointerleave", rest);
  follow.onchange = rest;
}
