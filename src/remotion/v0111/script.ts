// Narration for the v0.111.0 announcement, one entry per narrated line.
// `say` is what the speech service reads; `caption` is what the viewer reads.
// Every claim is scoped to the v0.111.0 changelog; scope the voice leaves out
// (flow.google.com, the classic composer and `video edit`) is on screen.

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
    say: "Making a movie with AI in Google Flow is a lot of clicking.",
  },
  {
    id: "a02",
    beat: "problem",
    say: "Write a prompt. Wait. Download. Upload a frame. Retry when it breaks.",
  },
  {
    id: "a03",
    beat: "better",
    say: "There's a better way: give the job to your AI agent.",
  },
  {
    id: "a04",
    beat: "better",
    say: "It plans the scenes. G-flow C-L-I makes the images and clips in Flow, and saves them to a folder.",
    caption: "It plans the scenes. gflow-cli makes the images and clips in Flow, and saves them to a folder.",
  },
  {
    id: "a05",
    beat: "better",
    say: "You stay in charge: your brief, your credit limit, your approval.",
  },
  {
    id: "a06",
    beat: "new",
    say: "Version zero point one eleven makes that easier.",
    caption: "Version 0.111 makes that easier.",
  },
  {
    id: "a07",
    beat: "new",
    say: "When your agent connects, G-flow gives it a short guide, and every error names the doc to read next.",
    caption: "When your agent connects, gflow gives it a short guide, and every error names the doc to read next.",
  },
  {
    id: "a08",
    beat: "new",
    say: "On flow dot google dot com, a video can start from a saved character alone.",
    caption: "On flow.google.com, a video can start from a saved character alone.",
  },
  {
    id: "a09",
    beat: "new",
    say: "Upload your own images there too, into the project you choose.",
  },
  {
    id: "a10",
    beat: "new",
    say: "If a job fails after Flow accepted it, G-flow names the clip and marks it not retryable.",
    caption: "If a job fails after Flow accepted it, gflow names the clip and marks it not retryable.",
  },
  { id: "a11", beat: "cta", say: "Upgrade with pip install, and try it." },
  { id: "a12", beat: "cta", say: "Made something with it? Tell us in the comments." },
];
