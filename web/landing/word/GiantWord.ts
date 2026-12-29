import { clamp } from "../../../robot/geometry/shapes3d";
import { $, calm, ease } from "../../shared/dom";
import { stageArea } from "../layout";
import { pointer } from "../state";
import { Word, cleanName, glyphPath, layoutWord } from "./glyphs";

type LiveLetter = {
  path: SVGPathElement;
  x: number;
  width: number;
  height: number;
  letter: string;
};

const svg = $<SVGSVGElement>("#letters");
const SVG_NS = "http://www.w3.org/2000/svg";

const set = (element: Element, name: string, value: string): void => {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
};

/** The giant word behind the robot. Its letters open and shut like eyes. */
export class GiantWord {
  text = "";
  layout: Word = { letters: [], s: 1, robotSlot: 0 };
  /** 0 shut, 1 open. */
  opening = 0;
  private letters: LiveLetter[] = [];

  write(text: string): void {
    this.text = text;
    svg.replaceChildren();
    this.letters = [...cleanName(text)].map((letter) => {
      const path = document.createElementNS(SVG_NS, "path");
      svg.append(path);
      return { path, x: 0, width: 0, height: 0, letter };
    });
    this.arrange();
  }

  arrange(): void {
    const area = stageArea();
    this.layout = layoutWord(this.text, area.width, area.height, area.robotGap);
    this.layout.letters.forEach((slot, i) => {
      this.letters[i].x = area.x + slot.x;
      this.letters[i].width = slot.w;
    });
    svg.style.strokeWidth = this.layout.s.toFixed(1);
  }

  /** Puts every letter fully open at once, with no animation. */
  openNow(): void {
    const { height } = stageArea();
    for (const letter of this.letters) letter.height = height;
  }

  /** `blink` is the robot's eye openness: the letter I blinks with it. */
  draw(dt: number, blink: number): void {
    const area = stageArea();
    const stroke = this.layout.s;
    this.letters.forEach((live, i) => {
      const distance = (pointer.x - live.x - live.width / 2) / 170;
      const near = calm ? 0 : Math.exp(-(distance ** 2)) * 0.13;
      const delay = clamp(this.opening * 1.35 - (i / Math.max(1, this.letters.length)) * 0.35);
      const eye = live.letter === "I" ? blink : 1;
      const wanted = Math.max(stroke, area.height * (1 + near) * delay * eye);
      const speed = live.letter === "I" && blink < 1 ? 40 : 22;
      live.height += (wanted - live.height) * (calm ? 1 : ease(dt, speed));
      const height = Math.max(stroke, live.height);
      const y = (area.middle - height / 2).toFixed(1);
      // Touching the drawing only when it changes spares a repaint of the whole page.
      set(live.path, "d", glyphPath(live.letter, live.width, height, stroke));
      set(live.path, "transform", `translate(${live.x.toFixed(1)} ${y})`);
    });
  }
}
