// The one diagram canvas the camera travels across. Every element has a
// rectangle for the 16:9 cut (`l`) and the 9:16 cut (`p`), and appears on the
// narrated word that names it.

import { at, beatStart } from "./timing";

export type Orientation = "landscape" | "portrait";
export type Rect = { x: number; y: number; w: number; h: number };
type Pair = { l: Rect; p: Rect };
export type Side = "l" | "r" | "t" | "b";
export type Via = "h" | "v" | "hv" | "vh" | "hvh" | "vhv";

type Base = { id: string; r: Pair; in: number; out?: number };
export type El =
  | (Base & {
      kind: "box";
      label: string;
      sub?: string;
      tone?: "plain" | "accent" | "dashed";
      hot?: [number, number]; // highlighted while narrated
    })
  | (Base & { kind: "chip"; label: string; tone?: "soft" | "ok" | "ink" })
  | (Base & { kind: "stamp"; label: string; tone: "ok" | "bad" })
  | (Base & { kind: "heading"; text: string; accent: string })
  | (Base & { kind: "note"; text: string });

export type Arrow = {
  from: string;
  fa: Side;
  to: string;
  ta: Side;
  via: Via;
  in: number;
  out?: number;
  only?: Orientation;
};

const r = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
const now = beatStart("now");

export const ELEMENTS: El[] = [
  // 1. The goal
  { kind: "heading", id: "h_goal", text: "You want the video.", accent: "video", in: at("l01"), r: { l: r(260, 150, 1400, 110), p: r(90, 250, 900, 200) } },
  { kind: "chip", id: "c_prompt", label: "a prompt", in: at("l01", "prompt"), r: { l: r(260, 400, 420, 90), p: r(290, 560, 500, 90) } },
  { kind: "chip", id: "c_refs", label: "reference images", in: at("l01", "reference"), r: { l: r(260, 530, 420, 90), p: r(290, 680, 500, 90) } },
  { kind: "chip", id: "c_clip", label: "a clip", in: at("l01", "clip"), r: { l: r(260, 660, 420, 90), p: r(290, 800, 500, 90) } },
  { kind: "box", id: "b_video", label: "your video", sub: "from your prompt and references", tone: "accent", in: at("l02", "video"), r: { l: r(1180, 440, 520, 200), p: r(200, 1160, 680, 220) } },
  { kind: "stamp", id: "s_noclick", label: "no clicking", tone: "bad", in: at("l02", "clicking"), r: { l: r(1270, 720, 340, 100), p: r(370, 1480, 340, 100) } },

  // 2. Before: a robot hand on a web page
  { kind: "heading", id: "h_before", text: "Before: a robot hand.", accent: "robot hand", in: at("l03"), out: now, r: { l: r(2600, 130, 1520, 110), p: r(90, 2350, 900, 200) } },
  { kind: "box", id: "b_agent", label: "AI agent", sub: "works for you", in: at("l03"), r: { l: r(2500, 420, 340, 180), p: r(120, 2600, 480, 150) } },
  { kind: "box", id: "b_hand", label: "Robot hand", sub: "Playwright clicks", in: at("l03", "robot"), out: now, r: { l: r(2960, 420, 340, 180), p: r(120, 2840, 480, 150) } },
  { kind: "box", id: "b_page", label: "Flow's web page", sub: "buttons and menus", in: at("l03", "web page"), out: now, r: { l: r(3420, 420, 340, 180), p: r(120, 3080, 480, 150) } },
  { kind: "box", id: "b_flow", label: "Google Flow", sub: "makes the video", in: at("l03", "web page") + 10, r: { l: r(3880, 420, 340, 180), p: r(120, 3320, 480, 150) } },
  { kind: "stamp", id: "s_fragile", label: "fragile", tone: "bad", in: at("l04", "broke"), out: now, r: { l: r(3440, 640, 300, 96), p: r(330, 3170, 300, 96) } },

  // 3. Behind the page: Flow's own requests
  { kind: "box", id: "b_requests", label: "Flow's own requests", sub: "behind the scenes", tone: "dashed", in: at("l05", "requests"), r: { l: r(2960, 800, 800, 150), p: r(660, 2800, 330, 500) } },

  // 4. v0.108: a direct line
  { kind: "heading", id: "h_now", text: "v0.108: a direct line.", accent: "direct line", in: now, r: { l: r(2600, 130, 1520, 110), p: r(90, 2350, 900, 200) } },
  { kind: "box", id: "b_direct", label: "Direct line", sub: "batchexecute · flow.google.com", tone: "accent", in: now + 8, r: { l: r(2960, 800, 800, 150), p: r(660, 2800, 330, 500) } },
  { kind: "chip", id: "c_d1", label: "images from a prompt", tone: "ok", in: at("l06", "images"), r: { l: r(2560, 1010, 500, 80), p: r(120, 3540, 860, 76) } },
  { kind: "chip", id: "c_d2", label: "4-second clips from a prompt", tone: "ok", in: at("l06", "short"), r: { l: r(3100, 1010, 520, 80), p: r(120, 3630, 860, 76) } },
  { kind: "chip", id: "c_d3", label: "videos from your own picture", tone: "ok", in: at("l06", "own"), r: { l: r(3660, 1010, 560, 80), p: r(120, 3720, 860, 76) } },
  { kind: "note", id: "n_tested", text: "tested settings only · tested on Windows so far", in: at("l06", "own") + 15, r: { l: r(2560, 1110, 1660, 40), p: r(120, 3810, 860, 40) } },
  { kind: "chip", id: "c_badge", label: "no window · security check", tone: "ink", in: at("l07", "security"), r: { l: r(3220, 470, 560, 80), p: r(120, 2960, 480, 90) } },

  // 5. Less left to break
  { kind: "heading", id: "h_steady", text: "Less left to break.", accent: "break", in: at("l08"), r: { l: r(5000, 120, 1520, 110), p: r(90, 4550, 900, 200) } },
  { kind: "box", id: "b_s1", label: "Picks its path first", sub: "direct or browser · recorded", in: at("l09"), hot: [at("l09"), at("l10")], r: { l: r(4980, 300, 760, 230), p: r(110, 4800, 860, 250) } },
  { kind: "box", id: "b_s2", label: "Never resends when unsure", sub: "if charging is unclear", in: at("l10"), hot: [at("l10"), at("l11")], r: { l: r(5800, 300, 760, 230), p: r(110, 5100, 860, 250) } },
  { kind: "box", id: "b_s3", label: "One retry, then stop", sub: "only when nothing was charged", in: at("l11"), hot: [at("l11"), at("l12")], r: { l: r(4980, 600, 760, 230), p: r(110, 5400, 860, 250) } },
  { kind: "box", id: "b_s4", label: "Zero video credits? Stops", sub: "a direct video, before any browser opens", in: at("l12"), hot: [at("l12"), beatStart("human")], r: { l: r(5800, 600, 760, 230), p: r(110, 5700, 860, 250) } },

  // 6. A human in the loop
  { kind: "heading", id: "h_human", text: "A human in the loop.", accent: "human", in: at("l13"), r: { l: r(5000, 1520, 1520, 110), p: r(90, 6750, 900, 200) } },
  { kind: "box", id: "b_you", label: "You", sub: "the director", tone: "accent", in: at("l13", "You"), r: { l: r(5560, 1700, 400, 150), p: r(340, 6960, 400, 150) } },
  { kind: "chip", id: "c_h1", label: "your prompt", in: at("l13", "prompt"), r: { l: r(4960, 1680, 460, 80), p: r(60, 7150, 440, 80) } },
  { kind: "chip", id: "c_h2", label: "your pictures", in: at("l13", "pictures"), r: { l: r(4960, 1780, 460, 80), p: r(60, 7250, 440, 80) } },
  { kind: "chip", id: "c_h3", label: "your account and credits", in: at("l13", "account"), r: { l: r(4960, 1880, 460, 80), p: r(60, 7350, 440, 80) } },
  { kind: "note", id: "n_human", text: "prompt + pictures", in: at("l13", "agent"), r: { l: r(5790, 1925, 420, 40), p: r(570, 7290, 450, 40) } },
  { kind: "box", id: "b_agent2", label: "AI agent", sub: "does the production work", in: at("l13", "agent"), r: { l: r(5460, 2050, 600, 180), p: r(240, 7480, 600, 190) } },
  { kind: "box", id: "b_flow2", label: "Google Flow", sub: "your account, your credits", in: at("l13", "production"), r: { l: r(6300, 2050, 380, 180), p: r(300, 7790, 480, 160) } },

  // 7. What's next
  { kind: "heading", id: "h_next", text: "What's next.", accent: "next", in: at("l14"), r: { l: r(2600, 1520, 1520, 110), p: r(90, 8950, 900, 200) } },
  { kind: "box", id: "b_n1", label: "Full movies", sub: "visible browser today", tone: "dashed", in: at("l14", "movies"), r: { l: r(2560, 1720, 480, 180), p: r(190, 9200, 700, 170) } },
  { kind: "box", id: "b_n2", label: "Longer clips", sub: "visible browser today", tone: "dashed", in: at("l14", "longer"), r: { l: r(3120, 1720, 480, 180), p: r(190, 9420, 700, 170) } },
  { kind: "box", id: "b_n3", label: "Creating characters", sub: "visible browser today", tone: "dashed", in: at("l14", "characters"), r: { l: r(3680, 1720, 480, 180), p: r(190, 9640, 700, 170) } },
  { kind: "chip", id: "c_dir", label: "onto the direct line", tone: "soft", in: at("l14", "direction"), r: { l: r(3120, 2060, 480, 80), p: r(190, 9930, 700, 90) } },
];

const onto = at("l14", "onto");
export const ARROWS: Arrow[] = [
  { from: "c_prompt", fa: "r", to: "b_video", ta: "l", via: "hvh", in: at("l02", "video"), only: "landscape" },
  { from: "c_refs", fa: "r", to: "b_video", ta: "l", via: "hvh", in: at("l02", "video") + 4, only: "landscape" },
  { from: "c_clip", fa: "r", to: "b_video", ta: "l", via: "hvh", in: at("l02", "video") + 8, only: "landscape" },
  { from: "c_clip", fa: "b", to: "b_video", ta: "t", via: "v", in: at("l02", "video"), only: "portrait" },

  { from: "b_agent", fa: "r", to: "b_hand", ta: "l", via: "h", in: at("l03", "robot") + 6, out: now, only: "landscape" },
  { from: "b_hand", fa: "r", to: "b_page", ta: "l", via: "h", in: at("l03", "web page") + 6, out: now, only: "landscape" },
  { from: "b_page", fa: "r", to: "b_flow", ta: "l", via: "h", in: at("l03", "web page") + 14, out: now, only: "landscape" },
  { from: "b_agent", fa: "b", to: "b_hand", ta: "t", via: "v", in: at("l03", "robot") + 6, out: now, only: "portrait" },
  { from: "b_hand", fa: "b", to: "b_page", ta: "t", via: "v", in: at("l03", "web page") + 6, out: now, only: "portrait" },
  { from: "b_page", fa: "b", to: "b_flow", ta: "t", via: "v", in: at("l03", "web page") + 14, out: now, only: "portrait" },

  { from: "b_agent", fa: "b", to: "b_requests", ta: "l", via: "vh", in: at("l05", "directly"), only: "landscape" },
  { from: "b_requests", fa: "r", to: "b_flow", ta: "b", via: "hv", in: at("l05", "directly") + 8, only: "landscape" },
  { from: "b_agent", fa: "r", to: "b_requests", ta: "t", via: "hv", in: at("l05", "directly"), only: "portrait" },
  { from: "b_requests", fa: "b", to: "b_flow", ta: "r", via: "vh", in: at("l05", "directly") + 8, only: "portrait" },

  { from: "b_you", fa: "b", to: "b_agent2", ta: "t", via: "v", in: at("l13", "agent") },
  { from: "b_agent2", fa: "r", to: "b_flow2", ta: "l", via: "h", in: at("l13", "production"), only: "landscape" },
  { from: "b_agent2", fa: "b", to: "b_flow2", ta: "t", via: "v", in: at("l13", "production"), only: "portrait" },

  { from: "b_n1", fa: "b", to: "c_dir", ta: "l", via: "vh", in: onto, only: "landscape" },
  { from: "b_n2", fa: "b", to: "c_dir", ta: "t", via: "v", in: onto, only: "landscape" },
  { from: "b_n3", fa: "b", to: "c_dir", ta: "r", via: "vh", in: onto, only: "landscape" },
  { from: "b_n3", fa: "b", to: "c_dir", ta: "t", via: "v", in: onto, only: "portrait" },
];

// Camera: each stop is an element to push in on, or a region to frame.
export type Stop = { at: number; view: string | Pair; pad?: number };
const region = (lx: number, ly: number, py: number): Pair => ({
  l: r(lx, ly, 1920, 1080),
  p: r(0, py, 1080, 1920),
});

export const STOPS: Stop[] = [
  { at: 0, view: { l: r(-240, -135, 2400, 1350), p: r(-135, -240, 1350, 2400) } },
  { at: at("l01") + 4, view: region(0, 0, 0) },
  { at: at("l03") - 4, view: region(2400, 0, 2200) },
  // landscape pushes in on the web page (b_page + 120 pad); portrait holds the whole column,
  // since a push-in there cropped the heading and the requests box as it appeared
  { at: at("l05"), view: { l: r(3300, 300, 580, 420), p: r(0, 2240, 1080, 1920) } },
  { at: at("l05", "learned"), view: region(2400, 110, 2240) },
  { at: now, view: { l: r(2400, 60, 1920, 1260), p: r(0, 2250, 1080, 1920) } },
  { at: at("l08") - 4, view: region(4800, 0, 4400) },
  // a slow drift in while the four safeguards are named one by one
  { at: at("l10"), view: { l: r(4880, 40, 1760, 990), p: r(40, 4470, 1000, 1778) } },
  { at: at("l12"), view: { l: r(4950, 80, 1620, 911), p: r(70, 4520, 940, 1671) } },
  { at: at("l13") - 4, view: region(4800, 1400, 6600) },
  { at: at("l14") - 4, view: region(2400, 1400, 8800) },
  { at: beatStart("close"), view: { l: r(-150, -150, 7000, 2550), p: r(-300, -100, 1680, 10300) } },
];
