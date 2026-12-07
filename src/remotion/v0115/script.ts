// Narration for the v0.115.0 announcement, one entry per narrated line.
// `say` is what the speech service reads; `caption` is what the viewer reads.
// The voice (scripts/narrate-charon.mts) takes one style for every line; punctuation paces it.
// Every claim is scoped to the v0.115.0 changelog and its live-verification record.

export type BeatId = "title" | "problem" | "better" | "new" | "cta";

export type Line = {
  id: string;
  beat: BeatId;
  say: string;
  caption?: string;
};

export const LINES: Line[] = [
  {
    id: "a01",
    beat: "title",
    say: "G-flow zero point one fifteen is out!",
    caption: "gflow 0.115.0 is out!",
  },
  {
    id: "a02",
    beat: "problem",
    say: "In this release, we upgraded how G-flow serve works with your tools. Open Web U-I, LibreChat, the OpenAI S-D-K: they all expect an OpenAI endpoint.",
    caption: "In this release, we upgraded how gflow serve works with your tools. Open WebUI, LibreChat, the OpenAI SDK: they all expect an OpenAI endpoint.",
  },
  {
    id: "a03",
    beat: "better",
    say: "Now G-flow serve answers like one.",
    caption: "Now gflow serve answers like one.",
  },
  {
    id: "a04",
    beat: "better",
    say: "It lists the Flow image models, and edits an image from a reference, on your own Flow account.",
  },
  {
    id: "a05",
    beat: "new",
    say: "We also added a new feature.",
  },
  {
    id: "a06",
    beat: "new",
    say: "When a command fails, G-flow feedback drafts the bug report for you. It never sends anything.",
    caption: "When a command fails, gflow feedback drafts the bug report for you. It never sends anything.",
  },
  {
    id: "a07",
    beat: "new",
    say: "On flow dot google dot com, data sync now reads every project title without a browser. Two thousand projects, in one run.",
    caption: "On flow.google.com, data sync now reads every project title without a browser. 2,000+ projects, in one run.",
  },
  {
    id: "a08",
    beat: "new",
    say: "Names are checked before anything reaches Flow, so a bad name stops early, and costs nothing.",
  },
  {
    id: "a09",
    beat: "new",
    say: "And this release resolves two bugs: video extend saves its clip even when Flow's reply has no link, and a renamed project reports the title Flow really saved.",
  },
  {
    id: "a10",
    beat: "cta",
    say: "Upgrade with pip install, and try it.",
  },
  {
    id: "a11",
    beat: "cta",
    say: "Made something with it? Tell us in the comments.",
  },
];
