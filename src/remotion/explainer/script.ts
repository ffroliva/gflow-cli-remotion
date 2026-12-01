// Narration for the DirectLineExplainer, one entry per narrated line.
// `say` is what the speech service reads; `caption` is what the viewer reads.
// Each line is narrated to its own file, so its measured length times the scene.

export type BeatId =
  | "goal"
  | "before"
  | "dissect"
  | "now"
  | "steady"
  | "human"
  | "next"
  | "close";

export type Line = {
  id: string;
  beat: BeatId;
  say: string;
  caption?: string;
};

export const LINES: Line[] = [
  {
    id: "l01",
    beat: "goal",
    say: "You give an AI agent a prompt, a few reference images, maybe a clip.",
  },
  {
    id: "l02",
    beat: "goal",
    say: "What you want back is the video. Nobody wants the clicking.",
  },
  {
    id: "l03",
    beat: "before",
    say: "Until now, our tool mostly worked like a robot hand on Google Flow's web page: find the button, press it.",
  },
  { id: "l04", beat: "before", say: "When the page changed, the job broke." },
  {
    id: "l05",
    beat: "dissect",
    say: "So we studied the requests Flow's own app sends behind the scenes, and learned to send some of them directly.",
  },
  {
    id: "l06",
    beat: "now",
    say: "In version zero point one oh eight, tested settings go straight to Flow: images from a prompt, short test clips from a prompt, and videos from your own picture.",
    caption:
      "In version 0.108, tested settings go straight to Flow: images from a prompt, short test clips from a prompt, and videos from your own picture.",
  },
  {
    id: "l07",
    beat: "now",
    say: "For those, the browser only runs Google's security check, with no window.",
  },
  {
    id: "l08",
    beat: "steady",
    say: "That leaves less for a page change to break.",
  },
  {
    id: "l09",
    beat: "steady",
    say: "It picks its path before it starts, and records which one it took.",
  },
  {
    id: "l10",
    beat: "steady",
    say: "On the direct line, it never resends a job when it can't tell whether you were charged.",
  },
  {
    id: "l11",
    beat: "steady",
    say: "If Google's security check refuses a request, which costs nothing, it tries once more, then stops.",
  },
  {
    id: "l12",
    beat: "steady",
    say: "Out of video credits? A direct video stops before any browser opens.",
  },
  {
    id: "l13",
    beat: "human",
    say: "You stay in charge: your prompt, your pictures, your Google account and its credits. The agent does the production work.",
  },
  {
    id: "l14",
    beat: "next",
    say: "Full movies, longer clips and creating characters still use the visible browser. The direction: move more of them onto the direct line.",
  },
  {
    id: "l15",
    beat: "close",
    say: "The browser is for humans. Agents are getting a direct line.",
  },
];

export const captionOf = (line: { say: string; caption?: string }): string =>
  line.caption ?? line.say;
