export const $ = <T extends Element = HTMLElement>(selector: string): T =>
  document.querySelector<T>(selector)!;

export const $$ = <T extends Element = HTMLElement>(selector: string): T[] => [
  ...document.querySelectorAll<T>(selector),
];

/** True when the person asked the system for less motion. */
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isNarrow = (): boolean => innerWidth < 860;

/** True on phones and tablets, where the page draws less to stay smooth. */
export const isTouch = matchMedia("(pointer: coarse)").matches;

export const mix = (from: number, to: number, amount: number): number =>
  from + (to - from) * amount;

/** Frame-rate independent easing factor. */
export const ease = (dt: number, speed: number): number => 1 - Math.exp(-dt * speed);

export function createButton(className = ""): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  return button;
}

export function download(dataUrl: string, fileName: string): void {
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = fileName;
  anchor.click();
}
