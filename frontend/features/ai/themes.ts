import type { CSSProperties } from "react";

function palette(name: string, accent: string, stops: string) {
  return {
    name,
    style: {
      "--bot-accent": accent,
      "--bot-wallpaper": `linear-gradient(178deg, ${stops})`,
      "--bot-tint": "color-mix(in srgb, var(--bot-accent) 10%, white)",
      "--bot-ink": "color-mix(in srgb, var(--bot-accent) 64%, #101828)",
    } as CSSProperties,
  };
}

export const themes = {
  lagoon: palette("Lagoon", "#007f75", "#abd6ee, #c4d8e7 31%, #78afcc 49%, #99d4c9 68%, #ffc1c6"),
  orchid: palette("Orchid", "#6841b5", "#ded2ff, #c0b2ef 40%, #f3cfef 75%, #ffebdc"),
  sunset: palette("Sunset", "#ab4521", "#ffedb7, #ffc28c 40%, #f6aca2 70%, #ebc9df"),
  forest: palette("Forest", "#246448", "#ebf1cb, #aed6ad 38%, #8ac4ae 68%, #d2ebde"),
  ocean: palette("Ocean", "#245baa", "#d7eaff, #96c5f3 38%, #89b1e0 60%, #b5efef"),
  rose: palette("Rose", "#a12e59", "#ffe2e4, #f6b4c8 42%, #deb6d6 70%, #eee2fc"),
};

export type Theme = keyof typeof themes;
export const themeChanged = "hatbot-theme-changed";
