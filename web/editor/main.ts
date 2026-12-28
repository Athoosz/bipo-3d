/** Entry point of the full editor. */
import { DEFAULT_BUILD } from "../../robot/assemble";
import { $, download } from "../shared/dom";
import { onLanguage, setUpLanguage, t } from "../shared/i18n";
import { frontView, setUpGaze, updateCamera } from "./camera";
import { setUpIdle } from "./idle";
import { markSelection, refreshColors, setUpPanel } from "./panel";
import { Backdrop, canvas, robot, save, saved, settings, studio } from "./state";

function setBackdrop(backdrop: Backdrop): void {
  settings.backdrop = backdrop;
  studio.setBackdrop(backdrop);
  document.body.dataset.backdrop = backdrop;
  $("#backdrop").textContent = t(backdrop === "light" ? "darkBackdrop" : "lightBackdrop");
  save();
}

const toggleLabel = (): void => {
  const closed = document.body.classList.contains("closed");
  $("#toggle").textContent = t(closed ? "showPanel" : "hidePanel");
  $("#toggle").setAttribute("aria-expanded", String(!closed));
};

robot.paint(saved.colors ?? {});
try {
  robot.wear(saved.build ?? {});
} catch {
  // A part saved by an older version no longer exists.
  robot.wear(DEFAULT_BUILD);
}

setUpPanel();
setUpLanguage($<HTMLButtonElement>("#lang"));
refreshColors();
setBackdrop(settings.backdrop);
onLanguage(() => {
  $("#backdrop").textContent = t(settings.backdrop === "light" ? "darkBackdrop" : "lightBackdrop");
  toggleLabel();
});

$("#backdrop").onclick = () => setBackdrop(settings.backdrop === "light" ? "dark" : "light");
$("#front-view").onclick = frontView;
$("#photo").onclick = () => {
  studio.render();
  download(canvas.toDataURL("image/png"), "bipo.png");
};
$("#toggle").onclick = () => {
  document.body.classList.toggle("closed");
  toggleLabel();
};

setUpGaze();
const tickIdle = setUpIdle(markSelection);
const resize = () => studio.resize(innerWidth, innerHeight, Math.min(devicePixelRatio, 2));
addEventListener("resize", resize);
resize();

// A wave to say hello.
robot.playGesture("wave");
settings.face = "happy";
markSelection();
setTimeout(() => {
  if (robot.gesture !== "wave") return;
  robot.playGesture("idle");
  settings.face = "normal";
  markSelection();
}, 2600);

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  requestAnimationFrame(frame);
  // Nothing to draw while the window has no size (minimised or hidden).
  if (!innerWidth || !innerHeight) return;
  tickIdle(dt);
  updateCamera(dt);
  robot.update(dt);
  studio.render();
}
requestAnimationFrame(frame);

/** Handy for debugging: robot.playGesture("listen"), robot.voice = 0.4, robot.hold("magnifier"). */
Object.assign(window, { robot });
