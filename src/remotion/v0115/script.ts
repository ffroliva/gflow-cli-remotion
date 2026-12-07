// Narration for the v0.115.0 announcement, one entry per narrated line.
// `say` is what the speech service reads; `caption` is what the viewer reads;
// `direct` is the Higgs TTS 3.1 delivery tags for the line (scripts/narrate-higgs.mts).
// Every claim is scoped to the v0.115.0 changelog and its live-verification record.

export type BeatId = "title" | "problem" | "better" | "new" | "cta";

export type Line = {
  id: string;
  beat: BeatId;
  say: string;
  caption?: string;
  direct?: string;
};

export const LINES: Line[] = [
  {
    id: "a01",
    beat: "title",
    say: "Change one line of your OpenAI code. <|prosody:long_pause|><|emotion:enthusiasm|><|prosody:expressive_high|>Now it makes images with Google Flow.",
    caption: "Change one line of your OpenAI code. Now it makes images with Google Flow.",
    direct: "<|emotion:contemplation|>",
  },
  {
    id: "a02",
    beat: "problem",
    say: "Open Web U-I, LibreChat, the OpenAI S-D-K: they all expect an OpenAI endpoint.",
    caption: "Open WebUI, LibreChat, the OpenAI SDK: they all expect an OpenAI endpoint.",
    direct: "<|emotion:contemplation|>",
  },
  {
    id: "a03",
    beat: "better",
    say: "So G-flow serve now answers like one.",
    caption: "So gflow serve now answers like one.",
    direct: "<|emotion:pride|>",
  },
  {
    id: "a04",
    beat: "better",
    say: "It lists the Flow image models, and edits an image from a reference, on your own Flow account.",
    direct: "<|emotion:pride|>",
  },
  {
    id: "a05",
    beat: "new",
    say: "There's more in version zero point one fifteen.",
    caption: "There's more in v0.115.",
    direct: "<|emotion:enthusiasm|>",
  },
  {
    id: "a06",
    beat: "new",
    say: "When a command fails, G-flow feedback drafts the bug report for you. <|prosody:pause|> It never sends anything.",
    caption: "When a command fails, gflow feedback drafts the bug report for you. It never sends anything.",
    direct: "<|emotion:contentment|>",
  },
  {
    id: "a07",
    beat: "new",
    say: "On flow dot google dot com, data sync reads every project title without opening a browser. Two thousand projects, in one run.",
    caption: "On flow.google.com, data sync reads every project title without opening a browser. 2,000+ projects, in one run.",
    direct: "<|emotion:enthusiasm|>",
  },
  {
    id: "a08",
    beat: "new",
    say: "Project and character names are checked before anything reaches Flow, so a bad name stops early, and costs nothing.",
    direct: "<|emotion:determination|>",
  },
  {
    id: "a09",
    beat: "new",
    say: "And a daily job watches Flow's own changelog, opening an issue for every new entry.",
    direct: "<|emotion:contentment|>",
  },
  {
    id: "a10",
    beat: "cta",
    say: "Upgrade with pip install, and try it.",
    direct: "<|emotion:enthusiasm|>",
  },
  {
    id: "a11",
    beat: "cta",
    say: "Made something with it? Tell us in the comments.",
    direct: "<|emotion:affection|>",
  },
];
