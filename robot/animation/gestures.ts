/** Each pose says where the body wants to be at time t; the robot eases towards it. Arms: [out to the side, forward, twist], in radians. */
export type Pose = {
  torso: number[];
  bounce: number;
  armLeft: number[];
  armRight: number[];
  antennas: number[];
  /** hand giving a thumbs up */ thumbsUp?: number;
};
export type Gesture = { name: string; face?: string; pose: (t: number) => Pose };
const s = Math.sin,
  idlePose = (t: number): Pose => ({
    torso: [0.01 * s(t * 1.7), 0, 0],
    bounce: 0.03 * s(t * 1.7),
    armLeft: [0.24 + 0.025 * s(t * 1.7), 0, 0],
    armRight: [0.24 + 0.025 * s(t * 1.7), 0, 0],
    antennas: [0, 0],
  });
export const GESTURES: Record<string, Gesture> = {
  idle: { name: "Idle", face: "normal", pose: idlePose },
  wave: {
    name: "Wave",
    face: "happy",
    pose: (t) => ({
      ...idlePose(t),
      torso: [0, 0.1, 0.05 + 0.02 * s(t * 4)],
      armRight: [2.25 + 0.3 * s(t * 8), 0.25, 0],
      antennas: [0.05 * s(t * 8), 0.08 * s(t * 8)],
    }),
  },
  talk: {
    name: "Talk",
    face: "talking",
    pose: (t) => ({
      ...idlePose(t),
      torso: [0.03 * s(t * 3.1), 0.12 * s(t * 0.9), 0.035 * s(t * 1.3)],
      armLeft: [0.45 + 0.18 * s(t * 1.9), 0.75 + 0.4 * s(t * 2.3), 0],
      armRight: [0.42 + 0.16 * s(t * 1.6 + 2), 0.55 + 0.45 * s(t * 1.9 + 1.4), 0],
      antennas: [0.05 * s(t * 3), 0.05 * s(t * 3.4)],
    }),
  },
  listen: {
    name: "Listen",
    face: "listening",
    pose: (t) => ({
      ...idlePose(t),
      torso: [0.07, -0.2, -0.12 + 0.012 * s(t * 2)],
      armLeft: [2.05 + 0.03 * s(t * 2), 0.35, 0],
      antennas: [0.1, 0.14 + 0.03 * s(t * 5)],
    }),
  },
  think: {
    name: "Think",
    face: "thinking",
    pose: (t) => ({
      ...idlePose(t),
      torso: [-0.05, 0.16, 0.07 + 0.02 * s(t * 0.9)],
      armRight: [-0.06, 1.62 + 0.05 * s(t * 2.4), 0],
      antennas: [0.12 * s(t * 2.1), 0.12 * s(t * 2.1 + 1)],
    }),
  },
  thumbsUp: {
    name: "Thumbs up",
    face: "happy",
    pose: (t) => ({
      ...idlePose(t),
      torso: [0, -0.08, 0.04 + 0.015 * s(t * 3)],
      armRight: [0.42, 1.5 + 0.05 * s(t * 5), 0],
      thumbsUp: 1,
    }),
  },
  hold: {
    name: "Hold",
    face: "normal",
    pose: (t) => ({
      ...idlePose(t),
      torso: [0.01 * s(t * 1.7), -0.1, 0.03],
      armRight: [0.5, 1.22 + 0.05 * s(t * 1.7), 0],
    }),
  },
  sleep: {
    name: "Sleep",
    face: "sleeping",
    pose: (t) => ({
      torso: [0.13 + 0.02 * s(t * 1.4), 0, 0.03],
      bounce: -0.1 + 0.045 * s(t * 1.4),
      armLeft: [0.15, 0.1, 0],
      armRight: [0.15, 0.1, 0],
      antennas: [-0.42, -0.34],
    }),
  },
};
