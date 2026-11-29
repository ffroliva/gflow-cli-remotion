// Visual language of the explainer: lavender paper, ink cards with hard
// shadows, one purple accent. Separate from the dark promo theme on purpose.

import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadGeistMono } from "@remotion/google-fonts/GeistMono";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

export const C = {
  paper: "#f2e8ff",
  card: "#fdfaff",
  ink: "#17111f",
  ink2: "#4e4463",
  accent: "#bd85fb",
  soft: "#dcc2ff",
  deep: "#7a2be0",
  ok: "#0f7a48",
  okSoft: "#cff2de",
  bad: "#b3263a",
  badSoft: "#ffd9da",
} as const;

export const F = {
  sans: loadGeist("normal", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily,
  mono: loadGeistMono("normal", { weights: ["500"], subsets: ["latin"] }).fontFamily,
  serif: loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily,
};
