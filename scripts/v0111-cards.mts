#!/usr/bin/env tsx
/**
 * Render the V0111Announcement title and end cards with huashu-motion.
 *
 * The card sources are motion/v0111/{title,end}.html. For each card and frame
 * size this builds an om project under out/motion/ (om new, the source at that
 * size, its fonts), sets the card's length from the narration timing so it
 * fills its slot exactly, checks it, renders it silent, and copies the MP4 to
 * public/v0111/<card>-<orientation>.mp4, where the composition reads it.
 * Re-run it after re-narrating (scripts/narrate-explainer.mts --video v0111).
 *
 * Set OM_CMD to run a local huashu-motion, e.g. "node path/to/huashu-motion/cli/om.js".
 * It is split on whitespace, so its path must not contain spaces.
 *
 * Usage: pnpm exec tsx scripts/v0111-cards.mts
 */

import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { END_START, FPS, TITLE_END, TOTAL_FRAMES, at } from "../src/remotion/v0111/timing";

const [bin, ...pre] = (process.env.OM_CMD ?? "npx --yes huashu-motion").trim().split(/\s+/);
const shell = process.platform === "win32" && bin === "npx"; // npx is a .cmd on Windows
const om = (...args: string[]): string => {
  const r = spawnSync(bin!, [...pre, ...args], { encoding: "utf8", shell });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`om ${args.join(" ")} failed (${r.status}): ${r.stderr || r.stdout}`);
  return r.stdout.trim();
};
const seconds = (file: string): number =>
  Number(
    spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], {
      encoding: "utf8",
    }).stdout.trim(),
  );

const SIZES = { landscape: [1920, 1080], portrait: [1080, 1920] } as const;
const CARDS = {
  title: { length: TITLE_END / FPS, vars: {} },
  end: { length: (TOTAL_FRAMES - END_START) / FPS, vars: { askAt: (at("a12") - END_START) / FPS } },
};

mkdirSync("public/v0111", { recursive: true });
for (const [card, spec] of Object.entries(CARDS)) {
  for (const [o, [w, h]] of Object.entries(SIZES)) {
    const dir = resolve("out/motion", `v0111-${card}-${o}`);
    rmSync(dir, { recursive: true, force: true });
    om("new", dir);
    const html = readFileSync(`motion/v0111/${card}.html`, "utf8").replace(
      'data-width="1920" data-height="1080"',
      `data-width="${w}" data-height="${h}"`,
    );
    // Published cards never carry the huashu-motion signature.
    if (!html.includes('data-om-signature="off"')) {
      throw new Error(`motion/v0111/${card}.html must set data-om-signature="off"`);
    }
    writeFileSync(join(dir, "index.html"), html);
    om("fonts", "add", "Inter", dir);
    // a shell would split the family name unquoted
    om("fonts", "add", shell ? '"Playfair Display"' : "Playfair Display", dir);
    for (const [k, v] of Object.entries({ length: spec.length, ...spec.vars })) {
      om("set", `${k}=${v.toFixed(3)}`, dir);
    }
    console.log(om("check", dir).split("\n").slice(-3).join("\n"));
    const file = om("render", dir, "--silent").split("\n").pop()!;
    const target = `public/v0111/${card}-${o}.mp4`;
    copyFileSync(file, target);
    const got = seconds(target);
    // the composition cuts each card to its slot; a card shorter than its slot would leave a gap
    if (!(got >= spec.length - 1 / FPS)) throw new Error(`${target} is ${got}s, needs ${spec.length}s`);
    console.log(`${target} ${got.toFixed(2)}s (slot ${spec.length.toFixed(2)}s)`);
  }
}
