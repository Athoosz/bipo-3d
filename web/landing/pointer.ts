import { $$ } from "../shared/dom";
import { drag, pointer } from "./state";

/** The mouse to look at, and dragging to spin the robot. */
export function setUpPointer(): void {
  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", () => {
    pointer.x = pointer.y = -999;
  });

  const root = document.documentElement;
  for (const surface of $$(".spinnable")) {
    let lastX = 0;
    let held = -1;
    surface.addEventListener("pointerdown", (event) => {
      if ((event.target as Element).closest("a,button,input,#panel")) return;
      held = event.pointerId;
      lastX = event.clientX;
      surface.setPointerCapture(held);
      root.classList.add("spinning");
    });
    surface.addEventListener("pointermove", (event) => {
      if (event.pointerId !== held) return;
      drag.momentum = (event.clientX - lastX) * 0.011;
      drag.angle += drag.momentum;
      lastX = event.clientX;
    });
    for (const type of ["pointerup", "pointercancel"]) {
      surface.addEventListener(type, () => {
        held = -1;
        root.classList.remove("spinning");
      });
    }
  }
}
