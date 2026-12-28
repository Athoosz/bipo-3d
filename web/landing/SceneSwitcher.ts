import { clamp, smoothstep } from "../../robot/geometry/shapes3d";
import { calm } from "../shared/dom";
import { name } from "../shared/i18n";
import { isPainted, paintPage } from "./backdrop";
import { PALETTES } from "./data/palettes";
import type { Scene } from "./data/scenes";
import { robot } from "./stage";
import { scroll, view } from "./state";
import type { GiantWord } from "./word/GiantWord";

type Staged = Scene & { key: string };

const DURATION = 1.05;
const MIDDLE = 0.42;

const stage = (scene: Scene): Staged => {
  const word = name(scene.word);
  return {
    ...scene,
    word,
    key: JSON.stringify([word, PALETTES[scene.palette], scene.build, scene.face]),
  };
};

/**
 * Swaps what is on stage: the letters shut, the robot spins and comes back
 * with other parts, and the letters open with the new word.
 */
export class SceneSwitcher {
  current: Staged | null = null;
  private requested: Staged | null = null;
  time = DURATION;
  private swapped = true;
  /** Seconds left before the robot relaxes after a new scene. */
  private rest = 0;

  constructor(private readonly word: GiantWord) {}

  get idle(): boolean {
    return this.time >= DURATION;
  }

  request(scene: Scene, instant = false): void {
    const next = stage(scene);
    if (next.key === (this.requested ?? this.current)?.key) return;
    if (instant) {
      this.requested = null;
      this.time = DURATION;
      this.swapped = true;
      paintPage(PALETTES[next.palette], true);
      this.dress(next);
      return;
    }
    this.requested = next;
    if (this.idle) this.start();
  }

  /** Makes the page open straight into the second half of a swap, as an entrance. */
  playEntrance(): void {
    this.time = MIDDLE;
    this.swapped = true;
  }

  /** Forgets the current scene, so the next request dresses the robot again. */
  forget(): void {
    this.current = null;
    this.requested = null;
  }

  /** Rewrites the word in place, while the person is typing a name. */
  rewrite(scene: Scene): void {
    if (!this.current || !this.idle) return;
    this.word.write(scene.word);
    this.current = stage(scene);
    this.word.openNow();
  }

  resetShape(): void {
    this.shrinkLimbs(1);
    robot.group.position.y = 0;
    robot.group.scale.setScalar(1);
  }

  update(dt: number): void {
    if (this.time < DURATION) this.animateSwap(dt);
    this.word.opening = this.idle
      ? 1
      : this.swapped
        ? smoothstep(MIDDLE, DURATION * 0.86, this.time)
        : 1 - smoothstep(0, MIDDLE * 0.8, this.time);
    this.relax(dt);
  }

  private dress(next: Staged): void {
    this.current = next;
    robot.wear({ ...next.build });
    robot.paint(PALETTES[next.palette].colors);
    robot.hold(next.prop);
    const thumbsUpWithoutFingers = next.gesture === "thumbsUp" && next.build.hands !== "fingers";
    robot.playGesture(thumbsUpWithoutFingers ? "wave" : next.gesture);
    const smile = !next.keepFace && next.face === "normal" && next.gesture === "wave";
    robot.setFace(smile ? "happy" : next.face);
    if (this.word.text !== next.word) this.word.write(next.word);
    this.rest = 2.9;
  }

  private start(): void {
    if (!this.requested) return;
    this.time = 0;
    this.swapped = false;
    paintPage(PALETTES[this.requested.palette]);
  }

  /** Small parts vanish and pop back in the middle of the spin. */
  private shrinkLimbs(amount: number): void {
    const assembly = robot.assembly;
    const scale = Math.max(0.001, amount);
    const limbs = [
      assembly.antennaRight,
      assembly.antennaLeft,
      assembly.armRight,
      assembly.armLeft,
    ];
    for (const limb of limbs) limb.scale.setScalar(scale);
  }

  private animateSwap(dt: number): void {
    this.time = Math.min(DURATION, this.time + dt);
    if (!this.swapped && this.time >= MIDDLE) {
      this.swapped = true;
      const next = this.requested!;
      this.requested = null;
      this.dress(next);
      if (!isPainted(PALETTES[next.palette])) paintPage(PALETTES[next.palette]);
    }
    const before = smoothstep(0, MIDDLE, this.time);
    const after = clamp((this.time - MIDDLE) / (DURATION - MIDDLE));
    if (calm) {
      this.shrinkLimbs(1);
    } else {
      const p = after - 1;
      this.shrinkLimbs(this.swapped ? 1 + 2.4 * p * p * p + 1.4 * p * p : 1 - before);
      robot.group.position.y = Math.sin((Math.PI * this.time) / DURATION) * 0.75;
      const squash = Math.sin((Math.PI * 2 * this.time) / DURATION) * 0.05;
      robot.group.scale.set(1 - squash, 1 + squash, 1 - squash);
    }
    view.spin = calm ? 0 : Math.PI * 2 * smoothstep(0, 1, this.time / DURATION);
    if (this.idle) {
      view.spin = 0;
      this.resetShape();
      if (this.requested) this.start();
    }
  }

  private relax(dt: number): void {
    if (this.rest <= 0 || !this.idle) return;
    this.rest -= dt;
    if (this.rest <= 0 && this.current && scroll.place !== "faces") {
      robot.playGesture("idle", false);
      const face = this.current.face;
      const passing = !this.current.keepFace && (face === "surprised" || face === "wink");
      robot.setFace(passing ? "normal" : face);
    }
  }
}
