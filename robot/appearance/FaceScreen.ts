import { CanvasTexture, Color, MeshPhysicalMaterial, SRGBColorSpace } from "three";
import { clamp } from "../geometry/shapes3d";
import { FACES, Gaze, paintFace } from "./faces";

export type FaceFrame = {
  /** Where the eyes look, -1 to 1. */
  aim: { x: number; y: number };
  /** Voice volume 0 to 1, or null to move the mouth on its own. */
  voice: number | null;
  powered: boolean;
  lightColor: string;
  singleEye?: boolean;
};

/** The face on the screen: which one is showing, blinking, talking and switching. */
export class FaceScreen {
  readonly texture: CanvasTexture;
  current = "normal";
  /** 1 lit, 0 off. Eases when the robot is switched on or off. */
  power = 1;
  readonly gaze: Gaze = { x: 0, y: 0, voice: 0 };
  private next = "normal";
  private swap = 1;
  private blinkTimer = 2;
  private faceTime = 0;
  private time = 0;
  private readonly pen: CanvasRenderingContext2D;
  private readonly color = new Color();
  private readonly targetColor = new Color();

  /** `size` is the width of the screen texture in pixels. It is repainted every frame. */
  constructor(
    lightColor: string,
    private readonly size = 1024,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    this.pen = canvas.getContext("2d")!;
    this.texture = new CanvasTexture(canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.color.set(lightColor);
  }

  /** How open the eyes are during a blink: 1 open, near 0 shut. */
  get blinkOpenness(): number {
    return this.blinkTimer < 0 ? 1 - Math.sin((-this.blinkTimer / 0.16) * Math.PI) * 0.97 : 1;
  }

  set(name: string, instant = false): void {
    if (name === this.next) return;
    this.next = name;
    if (instant) {
      this.current = name;
      this.faceTime = 0;
      this.swap = 1;
    } else {
      this.swap = 0;
    }
  }

  update(dt: number, frame: FaceFrame, screen: MeshPhysicalMaterial): void {
    const ease = (speed: number) => 1 - Math.exp(-dt * speed);
    this.time += dt;
    this.faceTime += dt;
    const gazeX = frame.aim.x * 0.17;
    const gazeY = frame.aim.y * 0.13;
    this.gaze.x += (gazeX - this.gaze.x) * ease(14);
    this.gaze.y += (gazeY - this.gaze.y) * ease(14);

    // The face shuts, changes and opens again.
    if (this.swap < 1) {
      this.swap = Math.min(1, this.swap + dt * 5.5);
      if (this.swap >= 0.5 && this.current !== this.next) {
        this.current = this.next;
        this.faceTime = 0;
      }
    }
    const face = FACES[this.current];
    this.blinkTimer -= dt;
    if (this.blinkTimer < -0.16) {
      this.blinkTimer = 2.2 + 2.6 * Math.abs(Math.sin(this.time * 7.3));
    }
    const lids = Math.max(
      1 - Math.abs(this.swap * 2 - 1),
      face.blinks && this.blinkTimer < 0 ? Math.sin((-this.blinkTimer / 0.16) * Math.PI) : 0,
    );
    const speech =
      frame.voice ??
      clamp(
        0.15 +
          0.85 *
            Math.abs(
              Math.sin(this.time * 9.1) * Math.sin(this.time * 3.7 + 1) +
                0.25 * Math.sin(this.time * 17),
            ),
        -1,
        1,
      );
    this.gaze.voice += (speech - this.gaze.voice) * ease(26);
    this.power += ((frame.powered ? 1 : 0) - this.power) * ease(6);
    const closed = Math.max(lids, 1 - this.power);
    paintFace(
      this.pen,
      this.size,
      face,
      this.faceTime,
      this.gaze,
      closed,
      "#fff",
      1,
      "#000",
      frame.singleEye,
    );
    screen.emissiveIntensity = 1.12 * Math.min(1, this.power * 3);
    this.texture.needsUpdate = true;
    this.color.lerp(this.targetColor.set(face.color ?? frame.lightColor), ease(12));
    screen.emissive.copy(this.color);
  }
}
