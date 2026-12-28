/** Values several parts of the landing page read and write. */

export type Place = "models" | "faces" | "build";

export const scroll = {
  place: "models" as Place,
  sceneId: "bipo",
  /** 0 to 1: how far the camera has gone into the robot's screen. */
  dive: 0,
  stageVisible: true,
};

/** Where the robot is on the page: centre x, feet y, pixels per unit, and its spin during a swap. */
export const view = { x: innerWidth / 2, feet: innerHeight * 0.84, pixelsPerUnit: 80, spin: 0 };

/** Mouse position (far off screen when absent) and the spin the person gave by dragging. */
export const pointer = { x: -999, y: -999 };
export const drag = { angle: 0, momentum: 0 };

export const hasPointer = (): boolean => pointer.x > -900;
