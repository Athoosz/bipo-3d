import { FACES } from "../../../robot/appearance/faces";
import { Build, DEFAULT_BUILD, SLOTS } from "../../../robot/assemble";
import { PRESETS } from "../../../robot/presets";
import { $, $$, createButton } from "../../shared/dom";
import { language, name, onLanguage, t } from "../../shared/i18n";
import { CustomColors, customPalette, PALETTES } from "../data/palettes";
import { COMBINATIONS, Scene } from "../data/scenes";
import type { SceneSwitcher } from "../SceneSwitcher";
import { scroll } from "../state";
import { cleanName } from "../word/glyphs";

/** "Build yours": the visitor's own Bipo, remembered in the browser. */
const STORAGE_KEY = "bipo-builder";

type Saved = {
  name: string;
  palette: string;
  build: Build;
  face: string;
  custom: CustomColors;
};

const readSaved = (): Partial<Saved> => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
};

// The chest only comes with a ready-made model, but it must be there: wear() keeps what is missing.
const validBuild = (build?: Partial<Build>): Build => ({
  ...DEFAULT_BUILD,
  chest: build?.chest === "plate" ? "plate" : "round",
  ...Object.fromEntries(
    SLOTS.map(([slot, , options]) => {
      const value = build?.[slot];
      return [slot, value !== undefined && options[value] ? value : DEFAULT_BUILD[slot]];
    }),
  ),
});

const isColor = (value: unknown): value is string =>
  typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

const validCustom = (custom?: Partial<CustomColors>): CustomColors => ({
  main: isColor(custom?.main) ? custom.main : "#7c5cff",
  body: isColor(custom?.body) ? custom.body : "#f6f7f9",
  light: isColor(custom?.light) ? custom.light : "#12f0ff",
});

const saved = readSaved();
const custom = validCustom(saved.custom);
PALETTES.custom = customPalette(custom);

export const mine: Saved = {
  name: cleanName(saved.name ?? "").slice(0, 10) || "BIPO",
  palette: saved.palette && PALETTES[saved.palette] ? saved.palette : "honey",
  build: validBuild(saved.build),
  face: saved.face && FACES[saved.face] ? saved.face : "happy",
  custom,
};

export const myScene = (): Scene => ({
  word: mine.name,
  palette: mine.palette,
  build: mine.build,
  gesture: "wave",
  face: mine.face,
  prop: "",
  keepFace: true,
});

const sameBuild = (a: Build, b: Build): boolean =>
  (Object.keys(a) as (keyof Build)[]).every((slot) => a[slot] === b[slot]);

/** The original goes by the robot's own name. */
const presetLabel = (preset: string): string => (preset === "Original" ? "Bipo" : name(preset));

/** A row with arrows to step through a list. */
function addChooser(
  slot: string,
  keys: string[],
  current: () => string,
  pick: (key: string) => void,
) {
  const item = document.createElement("li");
  const turn = (step: number) => () =>
    pick(keys[(keys.indexOf(current()) + step + keys.length) % keys.length]);
  item.dataset.slot = slot;
  item.innerHTML = `<span></span><button type="button" class="prev">${arrow("m15 18-6-6 6-6")}</button><output></output><button type="button" class="next">${arrow("m9 18 6-6-6-6")}</button>`;
  $("#parts").append(item);
  addChip(slot);
  item.querySelector<HTMLElement>(".prev")!.onclick = turn(-1);
  item.querySelector<HTMLElement>(".next")!.onclick = turn(1);
}

/** On phones one part is shown at a time, picked by its chip. */
function addChip(slot: string): void {
  const chip = createButton();
  chip.dataset.slot = slot;
  chip.onclick = () => showPart(slot);
  $("#part-chips").append(chip);
}

function showPart(slot: string): void {
  for (const item of $$("#parts li")) item.classList.toggle("current", item.dataset.slot === slot);
  for (const chip of $$("#part-chips button")) {
    chip.setAttribute("aria-pressed", String(chip.dataset.slot === slot));
  }
}

function setUpTabs(): void {
  const panel = $("#panel");
  for (const tab of $$("#tabs button")) {
    tab.onclick = () => {
      panel.dataset.tab = tab.dataset.tab;
      for (const other of $$("#tabs button")) {
        other.setAttribute("aria-pressed", String(other === tab));
      }
    };
  }
}

const arrow = (path: string): string =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

export function setUpBuilder(switcher: SceneSwitcher): void {
  const field = $<HTMLInputElement>("#name");

  const changed = (spin = true) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mine));
    } catch {
      // Without storage the robot is simply not remembered.
    }
    for (const button of $$("#palettes button")) {
      button.setAttribute("aria-pressed", String(button.dataset.key === mine.palette));
    }
    for (const [slot, , options] of SLOTS) {
      $(`#parts [data-slot=${slot}] output`).textContent = name(options[mine.build[slot]].name);
    }
    $("#parts [data-slot=face] output").textContent = name(FACES[mine.face].name);
    for (const button of $$("#presets button")) {
      const [, build] = PRESETS.find(([preset]) => preset === button.dataset.key)!;
      button.setAttribute("aria-pressed", String(sameBuild(mine.build, build)));
    }
    $("#custom-colors").hidden = mine.palette !== "custom";
    if (scroll.place === "build") switcher.request(myScene(), !spin);
  };

  const colorInputs = [...$$<HTMLInputElement>("#custom-colors input")];
  const showCustom = () => {
    const swatch = $("#palettes [data-key=custom]");
    swatch.style.setProperty("--a", mine.custom.main);
    swatch.style.setProperty("--b", mine.custom.body);
    swatch.style.setProperty("--c", mine.custom.light);
  };

  // Ready-made models change the parts and leave the visitor's colours alone.
  for (const [preset, build] of PRESETS) {
    const button = createButton();
    button.dataset.key = preset;
    button.innerHTML = `<img src="photos/models/${preset.toLowerCase()}.webp" alt="" width="200" height="200" /><span></span>`;
    button.onclick = () => {
      mine.build = { ...build };
      changed();
    };
    $("#presets").append(button);
  }

  for (const key of [...Object.keys(PALETTES).filter((key) => key !== "custom"), "custom"]) {
    const button = createButton();
    const { colors } = PALETTES[key];
    button.dataset.key = key;
    button.style.setProperty("--a", colors.helmet);
    button.style.setProperty("--b", colors.body);
    button.style.setProperty("--c", colors.belly);
    button.onclick = () => {
      mine.palette = key;
      changed();
    };
    $("#palettes").append(button);
  }
  showCustom();

  for (const input of colorInputs) {
    const part = input.name as keyof CustomColors;
    input.value = mine.custom[part];
    input.oninput = () => {
      mine.custom = { ...mine.custom, [part]: input.value };
      PALETTES.custom = customPalette(mine.custom);
      showCustom();
      changed(false);
    };
  }

  for (const [slot, , options] of SLOTS) {
    addChooser(
      slot,
      Object.keys(options),
      () => mine.build[slot],
      (key) => {
        mine.build = { ...mine.build, [slot]: key };
        changed();
      },
    );
  }
  addChooser(
    "face",
    Object.keys(FACES),
    () => mine.face,
    (key) => {
      mine.face = key;
      changed(false);
    },
  );

  setUpTabs();
  showPart(SLOTS[0][0]);

  field.value = mine.name;
  field.oninput = () => {
    const typed = cleanName(field.value).slice(0, 10);
    if (field.value.toUpperCase() !== typed) field.value = typed;
    if (!typed) return;
    mine.name = typed;
    switcher.rewrite(myScene());
    changed(false);
  };
  field.onblur = () => {
    if (!field.value) field.value = mine.name;
  };
  $<HTMLFormElement>("#name-form").onsubmit = (event) => {
    event.preventDefault();
    field.blur();
  };

  $("#shuffle").onclick = () => {
    const any = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
    mine.build = validBuild(
      Object.fromEntries(SLOTS.map(([slot, , options]) => [slot, any(Object.keys(options))])),
    );
    mine.palette = any(
      Object.keys(PALETTES).filter((key) => key !== mine.palette && key !== "custom"),
    );
    changed();
  };

  onLanguage(() => {
    $("#combinations").textContent = COMBINATIONS.toLocaleString(
      language === "pt" ? "pt-BR" : "en-US",
    );
    for (const button of $$("#presets button")) {
      button.querySelector("span")!.textContent = presetLabel(button.dataset.key!);
    }
    for (const button of $$<HTMLButtonElement>("#palettes button")) {
      button.title = name(PALETTES[button.dataset.key!].name);
      button.setAttribute("aria-label", button.title);
    }
    for (const [slot, label] of [...SLOTS, ["face", "Face"] as const]) {
      const item = $(`#parts [data-slot=${slot}]`);
      item.querySelector("span")!.textContent = name(label);
      $(`#part-chips [data-slot=${slot}]`).textContent = name(label);
      item
        .querySelector(".prev")!
        .setAttribute("aria-label", `${name(label)}: ${t("previousPart")}`);
      item.querySelector(".next")!.setAttribute("aria-label", `${name(label)}: ${t("nextPart")}`);
    }
    changed(false);
  });
}
