import { robot, settings } from "./state";

/** It falls asleep when left alone and wakes up surprised. */
let still = 0;
let asleep = false;

export function setUpIdle(changed: () => void): (dt: number) => void {
  const wake = () => {
    still = 0;
    if (!asleep) return;
    asleep = false;
    robot.playGesture("idle");
    robot.setFace("surprised");
    settings.face = "surprised";
    setTimeout(() => {
      if (settings.face === "surprised") {
        settings.face = "normal";
        robot.setFace("normal");
        changed();
      }
    }, 900);
    changed();
  };
  for (const type of ["pointermove", "pointerdown", "keydown", "wheel"]) {
    addEventListener(type, wake, { passive: true });
  }

  return (dt) => {
    still += dt;
    if (still > 45 && !asleep && robot.gesture === "idle" && robot.prop === "") {
      asleep = true;
      robot.playGesture("sleep");
      settings.face = "sleeping";
      changed();
    }
  };
}
