import { Colors, ORIGINAL_COLORS, THEMES } from "../../../robot/appearance/colors";

/** A robot colour theme plus the page, giant letter and text colours that go with it. */
export type Palette = { name: string; colors: Colors; page: string; letter: string; ink: string };

const palette = (
  name: string,
  theme: string,
  page: string,
  letter: string,
  ink: string,
): Palette => ({
  name,
  colors: { ...ORIGINAL_COLORS, ...THEMES.find(([themeName]) => themeName === theme)![1] },
  page,
  letter,
  ink,
});

export const PALETTES: Record<string, Palette> = {
  honey: palette("Honey", "Original", "#ffc83d", "#fff4d1", "#1d1503"),
  cherry: palette("Cherry", "Cherry", "#d2343a", "#ffb9a3", "#ffffff"),
  ember: palette("Ember", "Graphite", "#ff7f36", "#ffdcc2", "#200d02"),
  mint: palette("Mint", "Mint", "#62cfae", "#e2fff5", "#05291e"),
  bubblegum: palette("Bubblegum", "Bubblegum", "#f58fb3", "#ffe6ef", "#33061a"),
  ocean: palette("Ocean", "Ocean", "#2c66d6", "#a9c9ff", "#ffffff"),
};

/** The three colours a visitor picks: the rest of the robot and the page follow from them. */
export type CustomColors = { main: string; body: string; light: string };

const channels = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export const mixColors = (from: string, to: string, amount: number): string => {
  const end = channels(to);
  return `#${channels(from)
    .map((value, i) => Math.round(value + (end[i] - value) * amount))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")}`;
};

/** 0 is black, 1 is white, weighted the way the eye sees it. */
const luminance = (hex: string): number => {
  const [r, g, b] = channels(hex).map((value) => Math.pow(value / 255, 2.2));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Page, giant letter and text colours that stay readable over any chosen page colour. */
export function pageColors(page: string): { page: string; letter: string; ink: string } {
  const light = luminance(page);
  return {
    page,
    letter:
      light > 0.7
        ? mixColors(page, "#000000", 0.1)
        : mixColors(page, "#ffffff", light > 0.12 ? 0.72 : 0.3),
    ink: light > 0.22 ? "#150a05" : "#ffffff",
  };
}

export const customPalette = ({ main, body, light }: CustomColors): Palette => ({
  name: "My colours",
  colors: {
    ...ORIGINAL_COLORS,
    helmet: main,
    hands: main,
    antennas: main,
    body,
    trim: body,
    belly: mixColors(body, "#000000", 0.19),
    legs: mixColors(body, "#000000", 0.21),
    soles: mixColors(body, "#000000", 0.55),
    light,
  },
  ...pageColors(main),
});
