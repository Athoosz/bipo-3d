import { ORIGINAL_COLORS } from "../../../robot/appearance/colors";
import { FACES, paintFace } from "../../../robot/appearance/faces";
import { clamp } from "../../../robot/geometry/shapes3d";
import { $, $$, calm, createButton, ease, isTouch } from "../../shared/dom";
import { name, onLanguage } from "../../shared/i18n";
import { hasPointer, pointer } from "../state";

/** The robot's screen filling the page, with every face to pick from. */
const SCREEN = "#05071a";
const big = $<HTMLCanvasElement>("#big-face");
const pen = big.getContext("2d")!;
const BIG = isTouch ? 540 : 900;
big.width = big.height = BIG;

const faces = Object.entries(FACES);
const gaze = { x: 0, y: 0, voice: 0 };
let showing = "normal";
let next = "normal";
let closed = 1;
let since = 0;
let picked = false;
let clock = 0;

function select(key: string): void {
  next = key;
  since = 0;
  $("#face-name").textContent = name(FACES[key].name);
  for (const button of $$("#face-list button")) {
    button.setAttribute("aria-pressed", String(button.dataset.key === key));
  }
}

export function setUpFaceWall(): void {
  for (const [key, face] of faces) {
    const button = createButton();
    const thumb = document.createElement("canvas");
    button.dataset.key = key;
    thumb.width = thumb.height = 132;
    const color = face.color ?? ORIGINAL_COLORS.light;
    const still = { x: 0, y: 0, voice: 0.6 };
    paintFace(thumb.getContext("2d")!, 132, face, 0.9, still, 0, color, 0.8, "#10152f");
    button.append(thumb);
    button.onclick = () => {
      picked = true;
      select(key);
    };
    $("#face-list").append(button);
  }
  onLanguage(() => {
    for (const button of $$<HTMLButtonElement>("#face-list button")) {
      button.title = name(FACES[button.dataset.key!].name);
      button.setAttribute("aria-label", button.title);
    }
    $("#face-name").textContent = name(FACES[next].name);
  });
  select("normal");
}

/** Called when the section takes over the screen: the face opens from shut. */
export function wakeFaceWall(): void {
  since = 0;
  closed = 1;
}

export function updateFaceWall(dt: number): void {
  clock += dt;
  since += dt;
  const changing = showing !== next;
  closed = clamp(closed + (changing ? dt : -dt) * 9);
  if (changing && closed >= 1) {
    showing = next;
    clock = 0;
  }
  // Until someone picks a face, they play one after another.
  if (!picked && !calm && since > 2.3) {
    const index = faces.findIndex(([key]) => key === next);
    select(faces[(index + 1) % faces.length][0]);
  }

  const face = FACES[showing];
  const box = big.getBoundingClientRect();
  const beat = clock % 3.4;
  const blink = face.blinks && beat > 3.26 ? Math.sin(((beat - 3.26) / 0.14) * Math.PI) : 0;
  const follow = hasPointer() && !calm;
  const lookX = follow
    ? clamp((pointer.x - box.left - box.width / 2) / (innerWidth / 2), -1, 1) * 0.17
    : 0;
  const lookY = follow
    ? clamp((pointer.y - box.top - box.height / 2) / (innerHeight / 2), -1, 1) * 0.13
    : 0;
  gaze.x += (lookX - gaze.x) * ease(dt, 9);
  gaze.y += (lookY - gaze.y) * ease(dt, 9);
  gaze.voice = clamp(0.15 + 0.85 * Math.abs(Math.sin(clock * 9.1) * Math.sin(clock * 3.7 + 1)));
  const color = face.color ?? ORIGINAL_COLORS.light;
  paintFace(pen, BIG, face, clock, gaze, Math.max(closed, blink), color, 1, SCREEN);
}
