/** Entry point of the landing page: wires the parts together and runs the frame loop. */
import { Build } from "../../robot/assemble";
import { clamp, smoothstep } from "../../robot/geometry/shapes3d";
import { $, $$, calm, ease, isTouch } from "../shared/dom";
import { name, onLanguage, setUpLanguage, t } from "../shared/i18n";
import { changedParts, SCENES } from "./data/scenes";
import { stageArea } from "./layout";
import { setUpPointer } from "./pointer";
import { setUpScrollbar } from "./scrollbar";
import { onScreen, trackScroll } from "./scrolling";
import { SceneSwitcher } from "./SceneSwitcher";
import { setUpBuilder } from "./sections/builder";
import { setUpFaceWall, updateFaceWall } from "./sections/faceWall";
import { setUpFilm } from "./sections/filmPlayer";
import { drawPose, isPoseLive, setUpLivePoses } from "./sections/livePose";
import { setUpPosterStudio } from "./sections/posterStudio";
import { frameRobot, has3d, resizeStage, robot, studio } from "./stage";
import { drag, hasPointer, pointer, scroll, view } from "./state";
import { GiantWord } from "./word/GiantWord";

const root = document.documentElement;
const word = new GiantWord();
const switcher = new SceneSwitcher(word);

/** Names and part lists of the model sections, in the current language. */
function describeScenes(): void {
  for (const section of $$("[data-scene]")) {
    const list = section.querySelector("[data-scene-parts]");
    if (!list) continue;
    const scene = SCENES[section.dataset.scene!];
    const title = name(scene.word);
    section.querySelector("[data-scene-name]")!.textContent = title;
    list.setAttribute("aria-label", `${t("partsOf")} ${title}`);
    list.replaceChildren(
      ...changedParts(scene.build).map((part) => {
        const item = document.createElement("li");
        item.textContent = name(part);
        return item;
      }),
    );
  }
}

function resize(): void {
  resizeStage();
  word.arrange();
}

let last = performance.now();

function frame(now: number): void {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (document.hidden || !innerWidth || !innerHeight) return;
  // The poster window covers the page and has its own robot.
  if ($<HTMLDialogElement>("#poster-studio").open) return;
  if (root.classList.contains("inside") && onScreen($("#faces").getBoundingClientRect())) {
    updateFaceWall(dt);
    return;
  }
  if (isPoseLive()) {
    drawPose(dt);
    return;
  }
  if (!scroll.stageVisible) return;

  const area = stageArea();
  const follow = calm ? 1 : ease(dt, 7);
  view.x += (area.x + word.layout.robotSlot - view.x) * follow;
  view.feet += (area.feet - view.feet) * follow;
  const wanted = area.pixelsPerUnit * Math.min(1, 7.0 / robot.height);
  view.pixelsPerUnit += (wanted - view.pixelsPerUnit) * follow;
  switcher.update(dt);
  word.draw(dt, robot.blinkOpenness);
  turnRobot(dt);
  lookAtPointer();
  robot.update(dt);
  frameRobot();
  studio.render();
}

/** Spin from the swap, from dragging (which springs back) and a sway while scrolling. */
function turnRobot(dt: number): void {
  if (!root.classList.contains("spinning")) {
    drag.angle += drag.momentum;
    drag.momentum *= Math.exp(-dt * 9);
    const fullTurn = Math.round(drag.angle / (Math.PI * 2)) * Math.PI * 2;
    if (scroll.place !== "build" || scroll.dive > 0)
      drag.angle += (fullTurn - drag.angle) * ease(dt, 2.5);
  }
  const sway =
    scroll.place === "models" && !calm ? Math.sin((scrollY / innerHeight) * 1.6) * 0.16 : 0;
  robot.group.rotation.y = view.spin + (drag.angle + sway) * (1 - smoothstep(0, 0.35, scroll.dive));
}

function lookAtPointer(): void {
  const follow = hasPointer() && !calm && scroll.dive < 0.2;
  const eyeY = view.feet - 4.3 * view.pixelsPerUnit;
  robot.aim.x = follow ? clamp((pointer.x - view.x) / (innerWidth * 0.4), -1, 1) : 0;
  robot.aim.y = follow ? clamp((pointer.y - eyeY) / (innerHeight * 0.45), -1, 1) : 0;
}

/** Builds the other models ahead of time, one by one, so swapping does not stutter. */
function warmUp(): void {
  const pending: Build[] = Object.values(SCENES).map((scene) => scene.build);
  const whenIdle = window.requestIdleCallback ?? ((task: () => void) => setTimeout(task, 120));
  const next = () => {
    const build = pending[0];
    if (!build) return;
    // Never in the middle of a swap, and never over the poses on the character sheet.
    if (switcher.idle && !isPoseLive()) {
      robot.prepare(build, () => studio.render());
      pending.shift();
    }
    setTimeout(() => whenIdle(next), 90);
  };
  setTimeout(() => whenIdle(next), 1400);
}

setUpLanguage($<HTMLButtonElement>("#lang"));
if (has3d) {
  resizeStage();
  setUpFaceWall();
  setUpPointer();
  setUpLivePoses(switcher);
  setUpBuilder(switcher);
  setUpPosterStudio();
}
setUpFilm();
trackScroll(switcher, word, true);
onLanguage(() => {
  describeScenes();
  trackScroll(switcher, word, true);
});
if (has3d) start3d();
addEventListener("scroll", () => trackScroll(switcher, word), { passive: true });
setUpScrollbar();

/** Places the robot and starts the frame loop. */
function start3d(): void {
  const area = stageArea();
  view.x = area.x + word.layout.robotSlot;
  view.feet = area.feet;
  view.pixelsPerUnit = area.pixelsPerUnit;
  if (!calm && scroll.place === "models") switcher.playEntrance();

  // A phone resizes on every move of its address bar: redraw once it settles.
  let resizing = 0;
  addEventListener("resize", () => {
    clearTimeout(resizing);
    resizing = setTimeout(
      () => {
        resize();
        trackScroll(switcher, word);
      },
      isTouch ? 200 : 0,
    );
  });
  requestAnimationFrame((now) => {
    last = now;
    frame(now);
    root.classList.add("ready");
    warmUp();
  });

  /** Handy for debugging from the browser console. */
  Object.assign(window, { bipo: { robot, view, scroll, word, switcher } });
}
