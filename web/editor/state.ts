import { Robot } from "../../robot/Robot";
import type { Build } from "../../robot/assemble";
import type { Colors } from "../../robot/appearance/colors";
import { $ } from "../shared/dom";
import { t } from "../shared/i18n";
import { Studio } from "../shared/Studio";

/** The editor's robot, studio and remembered choices. */
export const canvas = $<HTMLCanvasElement>("#view");
export const studio = createStudio();
export const robot = new Robot();
studio.scene.add(robot.group);

/** Without WebGL there is nothing to edit: the page only says so. */
function createStudio(): Studio {
  try {
    return new Studio(canvas);
  } catch (error) {
    const message = document.createElement("p");
    const back = document.createElement("a");
    message.className = "no-webgl";
    back.href = "../index.html";
    back.textContent = t("backToPage");
    message.append(`${t("noWebGL")} `, back);
    document.body.replaceChildren(message);
    throw error;
  }
}

export type Backdrop = "light" | "dark";
type Saved = {
  build?: Partial<Build>;
  tab?: string;
  colors?: Partial<Colors>;
  backdrop?: Backdrop;
};

const STORAGE_KEY = "bipo-editor-2";

const read = (): Saved => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
};

export const saved = read();
export const settings = {
  backdrop: saved.backdrop ?? ("light" as Backdrop),
  tab: saved.tab ?? "parts",
  /** The face the person asked for, shown as selected while the screen is still switching. */
  face: "normal",
};

export function save(): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        build: robot.build,
        tab: settings.tab,
        colors: robot.colors,
        backdrop: settings.backdrop,
      }),
    );
  } catch {
    // Without storage the choices are simply not remembered.
  }
}
