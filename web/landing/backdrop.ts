import { $, calm, isTouch } from "../shared/dom";
import type { Palette } from "./data/palettes";
import { tint } from "./stage";
import { view } from "./state";

const backdrop = $("#backdrop");
let painted = "";

export const isPainted = (palette: Palette): boolean => painted === palette.page;

/** Changes the page colour. The new one spreads from behind the robot. */
export function paintPage(palette: Palette, instant = false): void {
  const root = document.documentElement;
  root.style.setProperty("--ink", palette.ink);
  root.style.setProperty("--letter", palette.letter);
  root.style.setProperty("--page", palette.page);
  if (painted === palette.page) return;
  painted = palette.page;
  $('meta[name="theme-color"]').setAttribute("content", palette.page);

  tint(palette.page);

  const layer = document.createElement("div");
  layer.style.background = palette.page;
  backdrop.append(layer);
  const removeOld = () => {
    while (backdrop.firstChild !== layer && backdrop.firstChild) backdrop.firstChild.remove();
  };
  if (instant) {
    removeOld();
  } else if (calm || isTouch) {
    // Phones fade: a growing circle repaints the whole screen on every frame.
    layer.animate({ opacity: [0, 1] }, { duration: calm ? 300 : 600 }).onfinish = removeOld;
  } else {
    const origin = `${view.x}px ${view.feet - 3.6 * view.pixelsPerUnit}px`;
    const full = Math.hypot(innerWidth, innerHeight);
    layer.animate(
      { clipPath: [`circle(0 at ${origin})`, `circle(${full}px at ${origin})`] },
      { duration: 1050, easing: "cubic-bezier(.5,0,.15,1)" },
    ).onfinish = removeOld;
  }
}
