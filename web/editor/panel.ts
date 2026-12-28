/** The side panel: parts, colours, faces, gestures and props. */
import { GESTURES } from "../../robot/animation/gestures";
import {
  CLASSIC_COLORS,
  Colors,
  ORIGINAL_COLORS,
  PAINTABLE_PARTS,
  THEMES,
} from "../../robot/appearance/colors";
import { FACES, paintFace } from "../../robot/appearance/faces";
import { Build, DEFAULT_BUILD, SLOTS } from "../../robot/assemble";
import { PROPS } from "../../robot/parts/props";
import { PRESETS } from "../../robot/presets";
import { SCREEN_SHAPES } from "../../robot/shape/shapes";
import { $, $$, createButton } from "../shared/dom";
import { name, onLanguage, t } from "../shared/i18n";
import { robot, save, settings } from "./state";

const TABS = [
  ["parts", "tabParts", "Parts"],
  ["colors", "tabColors", "Colors"],
  ["face", "tabFace", "Face"],
  ["gestures", "tabGestures", "Gestures"],
] as const;

const colorInputs = new Map<string, HTMLInputElement>();
const faceThumbs: [string, CanvasRenderingContext2D][] = [];
/** Re-applied when the language changes. */
const labels: (() => void)[] = [];

const option = (label: () => string, action: () => void, className = "option") => {
  const button = createButton(className);
  const text = document.createElement("span");
  button.append(text);
  labels.push(() => (text.textContent = label()));
  button.onclick = action;
  return button;
};

const press = (buttons: Iterable<Element>, isOn: (key: string) => boolean): void => {
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(isOn((button as HTMLElement).dataset.key!)));
  }
};

function wear(changes: Partial<Build>): void {
  robot.wear(changes);
  refreshColors();
  markSelection();
}

/** Keeps the colour pickers and face thumbnails in step with the robot. */
export function refreshColors(): void {
  for (const [part, input] of colorInputs)
    input.value = robot.colors[part as keyof typeof robot.colors];
  const singleEye = SCREEN_SHAPES[robot.build.screen].singleEye;
  const still = { x: 0, y: 0, voice: 0.6 };
  for (const [key, g] of faceThumbs) {
    const color = FACES[key].color ?? robot.colors.light;
    paintFace(g, 144, FACES[key], 0.9, still, 0, color, 0.8, robot.colors.screen, singleEye);
  }
  save();
}

/** Highlights what the robot is using right now. */
export function markSelection(): void {
  press($$("#faces button"), (key) => key === settings.face);
  press($$("#gestures button"), (key) => key === robot.gesture);
  press($$("#props button"), (key) => key === robot.prop);
  for (const row of $$("#slots [data-slot]")) {
    press(row.children, (key) => key === robot.build[row.dataset.slot as keyof Build]);
  }
  press($$("#presets button"), (key) => {
    const build = PRESETS.find(([preset]) => preset === key)![1];
    return (Object.keys(DEFAULT_BUILD) as (keyof Build)[]).every(
      (s) => build[s] === robot.build[s],
    );
  });
  $("#gestures [data-key=thumbsUp]").hidden = robot.build.hands !== "fingers";
}

function openTab(tab: string): void {
  settings.tab = tab;
  for (const button of $$("#tabs button")) {
    button.setAttribute("aria-selected", String(button.dataset.key === tab));
  }
  for (const page of $$(".tab-page")) page.classList.toggle("active", page.id === `tab-${tab}`);
  $("#panel").scrollTop = 0;
  save();
}

/** Untouched colours follow the model: the original has its own, the others the classic ones. */
function keepLook(preset: string): void {
  const wearing = (colors: Colors): boolean =>
    Object.entries(colors).every(([part, color]) => robot.colors[part as keyof Colors] === color);
  if (wearing(ORIGINAL_COLORS) || wearing(CLASSIC_COLORS)) {
    robot.paint(preset === "Original" ? ORIGINAL_COLORS : CLASSIC_COLORS);
  }
}

function buildParts(): void {
  for (const [preset, build] of PRESETS) {
    const button = option(
      () => name(preset),
      () => {
        keepLook(preset);
        wear(build);
      },
      "",
    );
    button.dataset.key = preset;
    const photo = new Image();
    photo.src = `../photos/models/${preset.toLowerCase()}.webp`;
    photo.alt = "";
    button.prepend(photo);
    $("#presets").append(button);
  }
  for (const [slot, label, options] of SLOTS) {
    const heading = document.createElement("h2");
    const row = document.createElement("div");
    labels.push(() => (heading.textContent = name(label)));
    row.className = "row";
    row.dataset.slot = slot;
    for (const [key, part] of Object.entries(options)) {
      const button = option(
        () => name(part.name),
        () => wear({ [slot]: key }),
      );
      button.dataset.key = key;
      row.append(button);
    }
    $("#slots").append(heading, row);
  }
  $("#shuffle").onclick = () =>
    wear(
      Object.fromEntries(
        SLOTS.map(([slot, , options]) => {
          const keys = Object.keys(options);
          return [slot, keys[Math.floor(Math.random() * keys.length)]];
        }),
      ),
    );
}

function buildColors(): void {
  for (const [part, label] of PAINTABLE_PARTS) {
    const row = document.createElement("label");
    const input = document.createElement("input");
    const text = document.createElement("span");
    input.type = "color";
    labels.push(() => (text.textContent = name(label)));
    row.append(input, text);
    $("#paint-parts").append(row);
    colorInputs.set(part, input);
    input.oninput = () => {
      robot.paint({ [part]: input.value });
      refreshColors();
    };
  }
  for (const [theme, changes] of THEMES) {
    const colors = { ...ORIGINAL_COLORS, ...changes };
    const paint = () => {
      robot.paint(colors);
      refreshColors();
    };
    const button = option(() => name(theme), paint, "theme");
    button.style.setProperty("--a", colors.helmet);
    button.style.setProperty("--b", colors.body);
    button.style.setProperty("--c", colors.belly);
    $("#themes").append(button);
  }
}

function buildFacesAndGestures(): void {
  for (const [key, face] of Object.entries(FACES)) {
    const select = () => {
      settings.face = key;
      robot.setFace(key);
      markSelection();
    };
    const button = option(() => name(face.name), select, "face");
    const thumb = document.createElement("canvas");
    thumb.width = thumb.height = 144;
    button.prepend(thumb);
    button.dataset.key = key;
    $("#faces").append(button);
    faceThumbs.push([key, thumb.getContext("2d")!]);
  }
  for (const [key, gesture] of Object.entries(GESTURES)) {
    if (key === "hold") continue;
    const button = option(
      () => name(gesture.name),
      () => {
        robot.playGesture(key);
        if (gesture.face) settings.face = gesture.face;
        markSelection();
      },
    );
    button.dataset.key = key;
    $("#gestures").append(button);
  }
  const props: [string, () => string][] = [
    ["", () => t("none")],
    ...Object.entries(PROPS).map(([key, prop]): [string, () => string] => [
      key,
      () => name(prop.name),
    ]),
  ];
  for (const [key, label] of props) {
    const button = option(label, () => {
      robot.hold(key);
      markSelection();
    });
    button.dataset.key = key;
    $("#props").append(button);
  }
}

export function setUpPanel(): void {
  for (const [key, label, english] of TABS) {
    const button = createButton();
    button.dataset.key = key;
    button.setAttribute("role", "tab");
    button.dataset.i18n = label;
    button.textContent = english;
    button.onclick = () => openTab(key);
    $("#tabs").append(button);
  }
  buildParts();
  buildColors();
  buildFacesAndGestures();
  openTab(settings.tab);
  onLanguage(() => labels.forEach((apply) => apply()));
}
