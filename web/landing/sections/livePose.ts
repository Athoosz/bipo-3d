import { ORIGINAL_COLORS } from "../../../robot/appearance/colors";
import { DEFAULT_BUILD } from "../../../robot/assemble";
import { $$, calm, isNarrow } from "../../shared/dom";
import type { SceneSwitcher } from "../SceneSwitcher";
import { robot, studio } from "../stage";
import { scroll } from "../state";

/** Hovering a pose photo on the character sheet brings it to life, drawn right over it. */
let live: HTMLElement | null = null;

const onScreen = (box: DOMRect): boolean => box.bottom > 0 && box.top < innerHeight;

export const isPoseLive = (): boolean => live !== null;

export function dropPose(): void {
  if (!live) return;
  live.classList.remove("live");
  document.documentElement.classList.remove("live-photo");
  live = null;
  studio.renderer.setScissorTest(false);
  studio.renderer.setViewport(0, 0, innerWidth, innerHeight);
  studio.renderer.clear();
}

function animatePose(figure: HTMLElement, switcher: SceneSwitcher): void {
  if (calm || isNarrow() || scroll.stageVisible || live === figure) return;
  dropPose();
  live = figure;
  const { gesture = "idle", face = "", prop = "", hands = "round" } = figure.dataset;
  switcher.time = Infinity;
  switcher.resetShape();
  robot.wear({ ...DEFAULT_BUILD, hands });
  robot.paint(ORIGINAL_COLORS);
  robot.hold(prop);
  robot.playGesture(gesture);
  if (face) robot.setFace(face);
  robot.aim.x = robot.aim.y = 0;
  for (let i = 0; i < 40; i++) robot.update(1 / 60);
  document.documentElement.classList.add("live-photo");
  figure.classList.add("live");
  switcher.forget();
}

export function drawPose(dt: number): void {
  const box = live!.querySelector("img")!.getBoundingClientRect();
  if (!onScreen(box)) {
    dropPose();
    return;
  }
  const renderer = studio.renderer;
  const camera = studio.camera;
  robot.group.rotation.y = 0;
  robot.update(dt);
  camera.clearViewOffset();
  camera.aspect = box.width / box.height;
  camera.zoom = 1;
  camera.position.set(0, 5.4, 34);
  camera.lookAt(0, 3.75, 0);
  camera.updateProjectionMatrix();
  renderer.setScissorTest(false);
  renderer.clear();
  renderer.setScissorTest(true);
  const y = innerHeight - box.bottom;
  renderer.setViewport(box.left, y, box.width, box.height);
  renderer.setScissor(box.left, y, box.width, box.height);
  studio.render();
}

export function setUpLivePoses(switcher: SceneSwitcher): void {
  for (const figure of $$(".pose")) {
    figure.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") animatePose(figure, switcher);
    });
    figure.addEventListener("pointerleave", () => {
      if (live === figure) dropPose();
    });
  }
}
