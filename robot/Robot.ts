import { Color, Group, MeshBasicMaterial, Vector3 } from "three";
import { Assembly, Build, DEFAULT_BUILD, assemble } from "./assemble";
import { AntennaSprings } from "./animation/antennas";
import { GESTURES, Pose } from "./animation/gestures";
import { Holograms } from "./animation/Holograms";
import { Colors, ORIGINAL_COLORS } from "./appearance/colors";
import { FaceScreen } from "./appearance/FaceScreen";
import { FACES } from "./appearance/faces";
import { createMaterials } from "./appearance/materials";
import { PROPS } from "./parts/props";
import { SCREEN_SHAPES } from "./shape/shapes";
import type { Materials, PaintablePart } from "./types";

const CHEERFUL_FACES = ["happy", "love", "surprised", "wink"];
/** Gestures that need the right hand, so a held prop does not move the arm. */
const HANDS_BUSY = ["wave", "think", "thumbsUp"];
/** Models kept ready, so going back to one does not freeze the page to build it again. */
const KEPT = 12;

/**
 * The living robot: colours, face, gesture, prop in hand, gaze and voice.
 * Call `update(dt)` once per frame and add `group` to a three.js scene.
 */
export class Robot {
  readonly group = new Group();
  readonly materials: Materials;
  assembly!: Assembly;
  build: Build = { ...DEFAULT_BUILD };
  colors: Colors = { ...ORIGINAL_COLORS };
  gesture = "idle";
  prop = "";
  /** Where it looks, from -1 to 1. */
  readonly aim = { x: 0, y: 0 };
  /** Voice volume from 0 to 1, or null to move the mouth on its own while talking. */
  voice: number | null = null;
  /** When off, the screen and the chest light go dark. */
  powered = true;

  private time = 0;
  private gestureTime = 0;
  private readonly faceScreen: FaceScreen;
  private readonly holograms = new Holograms();
  private readonly models = new Map<string, Assembly>();
  private readonly antennas = new AntennaSprings();
  private readonly pose: Pose = GESTURES.idle.pose(0);
  private readonly turn = { x: 0, y: 0 };
  private previous = { z: 0, bounce: 0, y: 0 };
  private readonly props: Record<string, Group> = {};
  private energy = 0.4;
  private readonly grip: [number, number] = [0, 0];
  private thumbsUp = 0;
  private travel = 0;
  private propScale = 0;

  /** A smaller `screenSize` makes the face cheaper to draw on phones. */
  constructor(screenSize = 1024) {
    this.faceScreen = new FaceScreen(ORIGINAL_COLORS.light, screenSize);
    this.materials = createMaterials(this.faceScreen.texture);
    this.wear({});
    this.paint({});
  }

  /** The face showing right now. */
  get face(): string {
    return this.faceScreen.current;
  }

  get blinkOpenness(): number {
    return this.faceScreen.blinkOpenness;
  }

  /** Height of the top of the head, without the antennas. */
  get height(): number {
    return this.assembly.shell.top + this.assembly.lift + this.assembly.root.position.y;
  }

  /** Swaps parts: robot.wear({ hands: "hook", legs: "wheels" }). */
  wear(changes: Partial<Build>): void {
    Object.assign(this.build, changes);
    const old = this.assembly as Assembly | undefined;
    const assembly = (this.assembly = this.model(this.build));
    if (old && old !== assembly) {
      this.group.remove(old.root);
      assembly.root.position.copy(old.root.position);
      if (this.build.legs !== "hover") assembly.root.position.y = 0;
    }
    // A model used before may have been put away in the middle of a swap, with shrunken limbs.
    for (const limb of [assembly.armLeft, assembly.armRight]) limb.scale.setScalar(1);
    for (const limb of [assembly.antennaLeft, assembly.antennaRight]) limb.scale.setScalar(1);
    this.group.add(assembly.root);
    assembly.armLeft.rotation.order = assembly.armRight.rotation.order = "XZY";
    this.holograms.attach(assembly);
    for (const prop of Object.values(this.props)) assembly.handRight.add(prop);
    if (this.gesture === "thumbsUp" && this.build.hands !== "fingers") this.playGesture("idle");
    this.update(0);
  }

  /**
   * Builds a model ahead of time. `draw` renders the scene once with it in place, which also
   * sends its shapes to the graphics card, and once more to put things back.
   */
  prepare(build: Build, draw: () => void): void {
    const model = this.model(build);
    if (model === this.assembly) return;
    this.assembly.root.visible = false;
    this.group.add(model.root);
    draw();
    this.group.remove(model.root);
    this.assembly.root.visible = true;
    draw();
  }

  private model(build: Build): Assembly {
    const key = Object.entries(build).sort().join();
    const model = this.models.get(key) ?? assemble(this.materials, build);
    // The most recently used goes to the end; the oldest one is let go.
    this.models.delete(key);
    this.models.set(key, model);
    for (const [oldest, spare] of this.models) {
      if (this.models.size <= KEPT) break;
      if (spare === this.assembly || spare === model) continue;
      spare.dispose();
      this.models.delete(oldest);
    }
    return model;
  }

  paint(changes: Partial<Colors>): void {
    Object.assign(this.colors, changes);
    for (const part of Object.keys(this.colors) as PaintablePart[]) {
      this.materials[part].color.set(this.colors[part]);
    }
    for (const material of [this.materials.light, this.materials.glow]) {
      material.color.set(this.colors.light);
      material.emissive.set(this.colors.light);
    }
    (this.materials.flame as MeshBasicMaterial).color
      .set(this.colors.light)
      .lerp(new Color("#fff"), 0.15);
    this.holograms.setColor(this.colors.light);
  }

  setFace(name: string, instant = false): void {
    this.faceScreen.set(name, instant);
  }

  playGesture(name: string, withFace = true): void {
    if (name !== this.gesture) {
      this.gesture = name;
      this.gestureTime = 0;
    }
    const face = GESTURES[name].face;
    if (withFace && face) this.setFace(face);
  }

  /** Puts a prop in its right hand; an empty string lets go. */
  hold(name: string): void {
    this.prop = name;
    if (name !== "" && !this.props[name]) {
      const prop = PROPS[name].build();
      this.assembly.handRight.add(prop);
      this.props[name] = prop;
    }
    for (const [key, prop] of Object.entries(this.props)) prop.visible = key === name;
    this.propScale = 0;
  }

  update(dt: number): void {
    this.time += dt;
    this.gestureTime += dt;
    const target = GESTURES[this.gesture].pose(this.gestureTime);
    const sleeping = this.gesture === "sleep";
    const face = FACES[this.face];
    // A caller measuring a hidden window can hand in NaN, which would never leave the pose.
    const usable = Number.isFinite(this.aim.x) && Number.isFinite(this.aim.y);
    const aim = sleeping || !usable ? { x: 0, y: 0 } : this.aim;

    this.blendPose(dt, target);
    this.poseBody(dt, aim);
    this.moveAntennas(dt);
    this.popProp(dt);
    this.animateParts(dt, target, sleeping);

    const speech = this.face === "talking" ? this.faceScreen.gaze.voice : 0;
    for (const animate of this.assembly.animators) {
      animate({
        t: this.time,
        dt,
        voice: speech,
        energy: this.energy,
        travel: this.travel,
        grip: this.grip,
        thumbsUp: this.thumbsUp,
      });
    }
    const pulse = face.holo ? 0.3 + 0.3 * Math.sin(this.time * 5) : 0;
    this.materials.glow.emissiveIntensity = this.faceScreen.power * (0.55 + 0.75 * speech + pulse);

    this.faceScreen.update(
      dt,
      {
        aim,
        voice: this.voice,
        powered: this.powered,
        lightColor: this.colors.light,
        singleEye: SCREEN_SHAPES[this.build.screen].singleEye,
      },
      this.materials.screen,
    );
    this.materials.light.emissiveIntensity = 0.62 * this.faceScreen.power;
    this.holograms.update(dt, this.time, Boolean(FACES[this.face].holo) && this.powered);
  }

  private ease(dt: number, speed: number): number {
    return 1 - Math.exp(-dt * speed);
  }

  /** Glides the current pose towards the one the gesture asks for. */
  private blendPose(dt: number, target: Pose): void {
    const amount = this.ease(dt, 9);
    const blend = (from: number[], to: number[]) => {
      for (let i = 0; i < from.length; i++) from[i] += (to[i] - from[i]) * amount;
    };
    const holdingArm =
      this.prop !== "" && !HANDS_BUSY.includes(this.gesture)
        ? GESTURES.hold.pose(this.time).armRight
        : null;
    blend(this.pose.torso, target.torso);
    blend(this.pose.armLeft, target.armLeft);
    blend(this.pose.armRight, holdingArm ?? target.armRight);
    blend(this.pose.antennas, target.antennas);
    this.pose.bounce += (target.bounce - this.pose.bounce) * amount;
  }

  private poseBody(dt: number, aim: { x: number; y: number }): void {
    const { torso, armLeft, armRight, lift } = this.assembly;
    this.turn.x += (aim.x - this.turn.x) * this.ease(dt, 5);
    this.turn.y += (aim.y - this.turn.y) * this.ease(dt, 5);
    const pose = this.pose;
    // The body tilts around the hips; the feet stay on the floor.
    torso.rotation.set(
      pose.torso[0] + this.turn.y * 0.1,
      pose.torso[1] + this.turn.x * 0.34,
      pose.torso[2],
      "YXZ",
    );
    const hips = new Vector3(0, 1.3, 0);
    torso.position.copy(hips).sub(hips.clone().applyEuler(torso.rotation));
    torso.position.y += pose.bounce + lift;
    armLeft.rotation.set(-pose.armLeft[1], pose.armLeft[2], pose.armLeft[0]);
    armRight.rotation.set(-pose.armRight[1], -pose.armRight[2], -pose.armRight[0]);
  }

  private moveAntennas(dt: number): void {
    const { torso, antennaRight, antennaLeft } = this.assembly;
    const { y, z } = torso.rotation;
    const bounce = this.pose.bounce;
    const push =
      dt > 0
        ? ((z - this.previous.z) * 5 +
            (y - this.previous.y) * 1.6 +
            (bounce - this.previous.bounce) * 2) /
          dt
        : 0;
    this.previous = { z, y, bounce };
    const [right, left] = this.antennas.update(dt, this.pose.antennas, push);
    antennaRight.rotation.z = right;
    antennaLeft.rotation.z = left;
  }

  /** A new prop appears with a little overshoot. */
  private popProp(dt: number): void {
    if (this.prop === "") return;
    this.propScale = Math.min(1, this.propScale + dt * 3.5);
    const e = this.propScale - 1;
    const scale = 1 + 2.2 * Math.pow(e, 3) + 1.2 * Math.pow(e, 2);
    const prop = this.props[this.prop];
    prop.scale.setScalar(Math.max(0.001, scale));
    prop.quaternion.copy(this.assembly.armRight.quaternion).invert();
  }

  /** How excited it is, how closed each hand is and how far the wheels have rolled. */
  private animateParts(dt: number, target: Pose, sleeping: boolean): void {
    const amount = this.ease(dt, 9);
    const mood = sleeping
      ? 0
      : CHEERFUL_FACES.includes(this.face)
        ? 1
        : this.gesture === "talk"
          ? 0.7
          : 0.45;
    this.energy += (mood - this.energy) * this.ease(dt, 3);

    const t = this.time;
    const talking = this.gesture === "talk";
    const rightGrip =
      this.prop !== ""
        ? 1
        : this.gesture === "think"
          ? 0.7
          : talking
            ? 0.5 + 0.5 * Math.sin(t * 3.3)
            : sleeping
              ? 0.6
              : 0.12 + 0.12 * Math.sin(t * 0.8);
    const leftGrip = talking
      ? 0.5 + 0.5 * Math.sin(t * 2.7 + 2)
      : sleeping
        ? 0.6
        : 0.12 + 0.12 * Math.sin(t * 0.7 + 1);
    this.grip[0] += (leftGrip - this.grip[0]) * amount;
    this.grip[1] += (rightGrip - this.grip[1]) * amount;
    this.thumbsUp += ((target.thumbsUp ?? 0) - this.thumbsUp) * amount;

    const rolls = ["wheels", "tracks"].includes(this.build.legs);
    const destination = rolls && !sleeping ? 0.13 * Math.sin(t * 0.9) + this.turn.x * 0.1 : 0;
    this.travel += (destination - this.travel) * this.ease(dt, 6);
    this.assembly.root.position.z = this.travel;
  }
}
