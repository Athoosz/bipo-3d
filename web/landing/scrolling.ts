import { clamp } from "../../robot/geometry/shapes3d";
import { $, $$, calm } from "../shared/dom";
import { SCENES } from "./data/scenes";
import { myScene } from "./sections/builder";
import { wakeFaceWall } from "./sections/faceWall";
import { dropPose, isPoseLive } from "./sections/livePose";
import type { SceneSwitcher } from "./SceneSwitcher";
import { has3d } from "./stage";
import { Place, scroll } from "./state";
import type { GiantWord } from "./word/GiantWord";

/** Reads the scroll position and decides what the page is showing. */
const stops = $$("[data-scene]");
const solids = $$(".solid");
const faces = $("#faces");
const build = $("#build");
const topbar = $("#topbar");
const panel = $("#panel");
let lastY = 0;

export const onScreen = (box: DOMRect): boolean => box.bottom > 0 && box.top < innerHeight;

const placeNow = (facesBox: DOMRect, buildBox: DOMRect): Place =>
  buildBox.top < innerHeight * 0.98 ? "build" : facesBox.top < innerHeight / 2 ? "faces" : "models";

export function trackScroll(switcher: SceneSwitcher, word: GiantWord, instant = false): void {
  // Without 3D only the menu follows the scroll.
  if (!has3d) {
    updateTopbar(false);
    return;
  }
  const h = innerHeight;
  const middle = h / 2;
  const facesBox = faces.getBoundingClientRect();
  const before = scroll.place;
  scroll.place = placeNow(facesBox, build.getBoundingClientRect());
  scroll.dive = scroll.place === "faces" ? clamp((middle - facesBox.top) / (h * 1.15)) : 0;
  if (calm && scroll.dive > 0) scroll.dive = scroll.dive > 0.4 ? 1 : 0;

  for (const stop of stops) {
    const box = stop.getBoundingClientRect();
    const active = box.top <= middle && box.bottom > middle;
    stop.classList.toggle("active", active);
    if (active && scroll.place === "models") scroll.sceneId = stop.dataset.scene!;
  }

  if (scroll.place !== before) {
    word.arrange();
    if (scroll.place === "build" || before === "build") instant = true;
  }
  const scene =
    scroll.place === "build"
      ? myScene()
      : SCENES[scroll.place === "faces" ? "bipo" : scroll.sceneId];
  switcher.request(scene, instant);

  const inside = scroll.place === "faces" && scroll.dive >= 0.8;
  const root = document.documentElement;
  if (faces.classList.toggle("inside", inside) !== root.classList.contains("inside")) {
    root.classList.toggle("inside", inside);
    if (inside) wakeFaceWall();
  }

  const anySection = [...stops, faces, build].some((s) => onScreen(s.getBoundingClientRect()));
  const covered = solids.some((s) => {
    const box = s.getBoundingClientRect();
    return box.top <= 0 && box.bottom >= h;
  });
  scroll.stageVisible = anySection && !covered;

  updateTopbar(inside);
}

/**
 * The menu takes the colours of the section under it. It steps out of the way while
 * reading down, and whenever the build panel reaches it, so the two never overlap.
 */
function updateTopbar(inside: boolean): void {
  const under = solids.find((s) => {
    const box = s.getBoundingClientRect();
    return box.top <= 40 && box.bottom > 40;
  });
  const panelBox = panel.getBoundingClientRect();
  const covering = panelBox.top < topbar.offsetHeight - 6 && panelBox.bottom > 0;
  topbar.dataset.tone = under ? under.dataset.tone! : inside ? "light" : "";
  // A solid section gets a solid menu, so its text never shows through the links.
  topbar.style.backgroundColor = under ? getComputedStyle(under).backgroundColor : "";
  if (isPoseLive()) dropPose();
  if (Math.abs(scrollY - lastY) > 6) {
    const goingDown = scrollY > lastY && scrollY - lastY < innerHeight * 0.6;
    if (under) topbar.classList.toggle("tucked", goingDown);
    lastY = scrollY;
  }
  const diving = scroll.dive > 0.28 && scroll.dive < 0.8;
  if (!under) topbar.classList.toggle("tucked", diving || covering);
}
