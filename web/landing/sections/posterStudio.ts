/** The poster window: pose the robot, pick face, prop, word and backdrop, then download. */
import { GESTURES } from "../../../robot/animation/gestures";
import { ORIGINAL_COLORS } from "../../../robot/appearance/colors";
import { FACES, paintFace } from "../../../robot/appearance/faces";
import { PROPS } from "../../../robot/parts/props";
import { Robot } from "../../../robot/Robot";
import { $, $$, createButton, download } from "../../shared/dom";
import { name, onLanguage, t } from "../../shared/i18n";
import { createOverlayStudio } from "../../shared/overlayStudio";
import { mixColors, pageColors, PALETTES } from "../data/palettes";
import { cleanName, glyphPath, layoutWord } from "../word/glyphs";
import { mine } from "./builder";

/** Size of the downloaded image; the preview is half of it. */
const WIDTH = 1600;
const HEIGHT = 2000;

const poster = { pose: "wave", face: "happy", prop: "", word: "", page: "#ffc83d", turn: 0 };

/** Labels that change with the language. */
const labels: (() => void)[] = [];

let cache: { render: ReturnType<typeof createOverlayStudio>; robot: Robot } | null = null;

/** The window has its own robot, so posing it never disturbs the page. */
function actor() {
  if (!cache) {
    const render = createOverlayStudio(document.createElement("canvas"));
    const robot = new Robot();
    render.studio.scene.add(robot.group);
    cache = { render, robot };
  }
  return cache;
}

/** Runs the robot until the chosen pose has settled, with its eyes open. */
function strikePose(): void {
  const { robot } = actor();
  const step = () => robot.update(1 / 60);
  robot.wear({ ...mine.build });
  robot.paint(PALETTES[mine.palette].colors);
  robot.hold(poster.prop);
  // Starting from idle restarts the gesture, so the same choice always gives the same picture.
  robot.playGesture("idle", false);
  step();
  robot.playGesture(poster.pose, false);
  robot.setFace(poster.face);
  for (let i = 0; i < 60; i++) step();
  for (let i = 0; i < 30 && robot.blinkOpenness < 1; i++) step();
}

/** Draws the whole poster on `output` at the given width. */
function draw(output: HTMLCanvasElement, width: number): void {
  const { render, robot } = actor();
  const { studio, tint } = render;
  const scale = width / WIDTH;
  const height = HEIGHT * scale;
  const { page, letter } = pageColors(poster.page);
  const letters = layoutWord(poster.word || mine.name, WIDTH - 180, 760, 0);
  const g = output.getContext("2d")!;

  output.width = width;
  output.height = height;
  g.fillStyle = page;
  g.fillRect(0, 0, width, height);
  g.save();
  g.scale(scale, scale);
  g.strokeStyle = letter;
  g.lineWidth = letters.s;
  g.lineCap = g.lineJoin = "round";
  for (const slot of letters.letters) {
    g.save();
    g.translate(90 + slot.x, 120);
    g.stroke(new Path2D(glyphPath(slot.letter, slot.w, 1080, letters.s)));
    g.restore();
  }
  g.restore();

  const camera = studio.camera;
  tint(page);
  robot.group.rotation.y = (poster.turn * Math.PI) / 180;
  studio.resize(width, height, 1);
  camera.zoom = Math.min(0.92, (0.92 * 7) / robot.height) * 1.02;
  camera.position.set(0, 5.0, 34);
  camera.lookAt(0, 4.7, 0);
  camera.updateProjectionMatrix();
  studio.render();
  g.drawImage(studio.renderer.domElement, 0, 0);
}

const preview = () => draw($<HTMLCanvasElement>("#poster-preview"), WIDTH / 2);

type Choice = "pose" | "face" | "prop" | "page";

function select(choice: Choice, value: string): void {
  poster[choice] = value;
  markChoices();
  // Turning and repainting the backdrop keep the pose; the rest needs a new one.
  if (choice !== "page") strikePose();
  preview();
}

function markChoices(): void {
  for (const choice of ["pose", "face", "prop", "page"] as const) {
    for (const button of $$(`#poster-${choice} button`)) {
      button.setAttribute("aria-pressed", String(button.dataset.key === poster[choice]));
    }
  }
}

function addChip(choice: Choice, key: string, label: () => string): HTMLButtonElement {
  const button = createButton("chip");
  button.dataset.key = key;
  labels.push(() => (button.textContent = label()));
  button.onclick = () => select(choice, key);
  $(`#poster-${choice}`).append(button);
  return button;
}

function addFaces(): void {
  for (const [key, face] of Object.entries(FACES)) {
    const button = createButton("thumb");
    const thumb = document.createElement("canvas");
    thumb.width = thumb.height = 96;
    const color = face.color ?? ORIGINAL_COLORS.light;
    const still = { x: 0, y: 0, voice: 0.6 };
    paintFace(thumb.getContext("2d")!, 96, face, 0.9, still, 0, color, 0.8, "#10152f");
    button.append(thumb);
    button.dataset.key = key;
    button.onclick = () => select("face", key);
    labels.push(() => {
      button.title = name(face.name);
      button.setAttribute("aria-label", button.title);
    });
    $("#poster-face").append(button);
  }
}

function addBackdrop(color: string, colorName: string): HTMLButtonElement {
  const button = createButton("swatch");
  labels.push(() => {
    button.title = name(colorName);
    button.setAttribute("aria-label", button.title);
  });
  button.dataset.key = color;
  button.style.background = color;
  button.onclick = () => {
    $<HTMLInputElement>("#poster-color").value = color;
    select("page", color);
  };
  $("#poster-page").append(button);
  return button;
}

/** Drag the preview to turn the robot; the slider does the same from the keyboard. */
function setUpTurning(): void {
  const canvas = $<HTMLCanvasElement>("#poster-preview");
  const slider = $<HTMLInputElement>("#poster-turn");
  let lastX = 0;
  let held = -1;
  const turnTo = (degrees: number) => {
    poster.turn = ((((degrees + 180) % 360) + 360) % 360) - 180;
    slider.value = String(Math.round(poster.turn));
    preview();
  };
  slider.oninput = () => turnTo(Math.min(179, Number(slider.value)));
  canvas.onpointerdown = (event) => {
    held = event.pointerId;
    lastX = event.clientX;
    canvas.setPointerCapture(held);
  };
  canvas.onpointermove = (event) => {
    if (event.pointerId !== held) return;
    turnTo(poster.turn + (event.clientX - lastX) * 0.6);
    lastX = event.clientX;
  };
  canvas.onpointerup = canvas.onpointercancel = () => (held = -1);
}

export function setUpPosterStudio(): void {
  const dialog = $<HTMLDialogElement>("#poster-studio");
  const word = $<HTMLInputElement>("#poster-word");
  const color = $<HTMLInputElement>("#poster-color");

  for (const [key, gesture] of Object.entries(GESTURES)) {
    if (key !== "hold") addChip("pose", key, () => name(gesture.name));
  }
  addFaces();
  addChip("prop", "", () => t("none"));
  for (const [key, prop] of Object.entries(PROPS)) addChip("prop", key, () => name(prop.name));
  const own = addBackdrop(mine.custom.main, "My colours");
  for (const [key, palette] of Object.entries(PALETTES)) {
    if (key !== "custom") addBackdrop(palette.page, palette.name);
  }
  addBackdrop("#05071a", "Night");
  addBackdrop(mixColors("#ffffff", "#000000", 0.04), "White");
  setUpTurning();

  color.oninput = () => select("page", color.value);
  word.oninput = () => {
    const typed = cleanName(word.value).slice(0, 10);
    if (word.value.toUpperCase() !== typed) word.value = typed;
    poster.word = typed;
    preview();
  };

  onLanguage(() => labels.forEach((apply) => apply()));

  $("#poster").onclick = () => {
    const palette = PALETTES[mine.palette];
    Object.assign(poster, { pose: "wave", face: mine.face, prop: "", turn: 0 });
    poster.word = word.value = mine.name;
    poster.page = color.value = palette.page;
    own.dataset.key = PALETTES.custom.page;
    own.style.background = PALETTES.custom.page;
    own.hidden = mine.palette !== "custom";
    // A thumbs up needs fingers.
    $("#poster-pose [data-key=thumbsUp]").hidden = mine.build.hands !== "fingers";
    $<HTMLInputElement>("#poster-turn").value = "0";
    dialog.showModal();
    markChoices();
    strikePose();
    preview();
  };
  $("#poster-close").onclick = () => dialog.close();
  $("#poster-download").onclick = () => {
    const output = document.createElement("canvas");
    draw(output, WIDTH);
    download(output.toDataURL("image/png"), `${(poster.word || mine.name).toLowerCase()}.png`);
  };
}
