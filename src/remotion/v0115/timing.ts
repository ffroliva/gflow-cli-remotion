// Frame cues for the v0.115.0 announcement, from the measured narration
// lengths in timing.json. The title card runs until the problem beat starts,
// the end card from the call to action to the end, and everything between
// them is the diagram.

import measured from "./timing.json";
import { FPS, buildCues, captions, lookup } from "../explainer/timing";
import { LINES } from "./script";

export { FPS, captions };

const TAIL_S = 2.5; // the end card holds after the last line

export const CUES = buildCues(LINES, measured.lines);
export const { at, beatStart } = lookup(CUES);

const last = CUES[CUES.length - 1]!;
export const TOTAL_FRAMES = last.from + last.frames + Math.round(TAIL_S * FPS);
export const TITLE_END = beatStart("problem");
export const END_START = beatStart("cta");
