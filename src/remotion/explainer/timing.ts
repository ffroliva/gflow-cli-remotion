// Turns the measured narration lengths into frame cues. Everything on screen
// (pop-ins, camera moves, captions, the .srt and YouTube chapters) is timed
// from here, so re-narrating a line re-times the whole video.

import measured from "./timing.json";
import { LINES, captionOf, type Line } from "./script";

export const FPS = 30;
const LEAD_S = 0.5; // silence before the first line
const LINE_GAP_S = 0.2;
const BEAT_GAP_S = 0.45;
const TAIL_S = 2.5; // end card holds after the last line

// Any narration script: v0108's lines and later videos' lines share this shape.
export type AnyLine = { id: string; beat: string; say: string; caption?: string };
export type Cue = Line & { from: number; frames: number };
export type CueOf<L extends AnyLine> = L & { from: number; frames: number };

export const buildCues = <L extends AnyLine>(
  lines: L[],
  seconds: Record<string, number>,
  fps = FPS,
): CueOf<L>[] => {
  let t = LEAD_S;
  return lines.map((line, i) => {
    const s = seconds[line.id];
    if (s === undefined) throw new Error(`no narration length for ${line.id}`);
    if (i > 0) t += lines[i - 1]!.beat === line.beat ? LINE_GAP_S : BEAT_GAP_S;
    const cue = { ...line, from: Math.round(t * fps), frames: Math.round(s * fps) };
    t += s;
    return cue;
  });
};

export const CUES = buildCues(LINES, measured.lines);
const last = CUES[CUES.length - 1]!;
export const TOTAL_FRAMES = last.from + last.frames + Math.round(TAIL_S * FPS);

/** `at` and `beatStart` over one video's cues. */
export const lookup = <L extends AnyLine>(cues: CueOf<L>[]) => ({
  /** Frame at which `word` is spoken in line `id` (estimated by text position). */
  at: (id: string, word?: string): number => {
    const c = cues.find((x) => x.id === id);
    if (!c) throw new Error(`unknown line ${id}`);
    if (!word) return c.from;
    const i = c.say.indexOf(word);
    if (i < 0) throw new Error(`"${word}" not in ${id}`);
    return c.from + Math.round((c.frames * i) / c.say.length);
  },
  beatStart: (beat: L["beat"]): number => {
    const c = cues.find((x) => x.beat === beat);
    if (!c) throw new Error(`no line in beat ${beat}`);
    return c.from;
  },
});

export const { at, beatStart } = lookup(CUES);

export type Caption = { text: string; from: number; to: number };

const MIN_TAIL = 12;

/** Split text into chunks of about `max` chars, preferring punctuation; a tail
 * shorter than MIN_TAIL joins the chunk before it. */
export const chunk = (text: string, max: number): string[] => {
  const out: string[] = [];
  let rest = text.trim();
  while (rest.length > max) {
    const window = rest.slice(0, max + 1);
    const punct = Math.max(
      window.lastIndexOf(". "),
      window.lastIndexOf(": "),
      window.lastIndexOf(", "),
    );
    const cut = punct > max * 0.4 ? punct + 1 : window.lastIndexOf(" ");
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) out.push(rest);
  // a short tail ("line.") would flash for a few frames: fold it into the previous chunk
  if (out.length > 1 && out[out.length - 1]!.length < MIN_TAIL) {
    const tail = out.pop()!;
    out[out.length - 1] += " " + tail;
  }
  return out;
};

/** On-screen captions: each line split into chunks timed by their length. */
export const captions = (cues: CueOf<AnyLine>[], max: number): Caption[] =>
  cues.flatMap((c) => {
    const parts = chunk(captionOf(c), max);
    const total = parts.reduce((n, p) => n + p.length, 0);
    let f = c.from;
    return parts.map((text, i) => {
      const len =
        i === parts.length - 1
          ? c.from + c.frames - f
          : Math.round((c.frames * text.length) / total);
      const cap = { text, from: f, to: f + len };
      f += len;
      return cap;
    });
  });
