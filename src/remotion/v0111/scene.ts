// The diagram canvas of the v0.111.0 announcement, in three beats: the
// problem (every step by hand), the better way (an agent with gflow-cli), and
// what is new in v0.111.0, where the camera pushes into each highlight.
// Every element has a 16:9 rectangle (`l`) and a 9:16 one (`p`).

import type { Arrow, El, Rect, Stop } from "../explainer/scene";
import { at, beatStart } from "./timing";

const r = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
const region = (lx: number, ly: number, py: number) => ({
  l: r(lx, ly, 1920, 1080),
  p: r(0, py, 1080, 1920),
});

// rectangles of the four highlight boxes, shared by the elements and the camera
const H = {
  h1: { l: r(4860, 250, 880, 300), p: r(90, 4760, 900, 280) },
  h2: { l: r(5800, 250, 880, 300), p: r(90, 5070, 900, 280) },
  h3: { l: r(4860, 610, 880, 300), p: r(90, 5380, 900, 280) },
  h4: { l: r(5800, 610, 880, 300), p: r(90, 5690, 900, 280) },
};
// a scope chip near the bottom of a highlight box
const scope = (b: { l: Rect; p: Rect }, lw: number, pw: number) => ({
  l: r(b.l.x + (b.l.w - lw) / 2, b.l.y + 220, lw, 60),
  p: r(b.p.x + (b.p.w - pw) / 2, b.p.y + 200, pw, 56),
});
// the camera framing one highlight box: 1.35x in 16:9, 1.125x in 9:16
const push = (b: { l: Rect; p: Rect }) => ({
  l: r(b.l.x + b.l.w / 2 - 711, b.l.y + b.l.h / 2 - 400, 1422, 800),
  p: r(60, b.p.y + b.p.h / 2 - 853, 960, 1707),
});

const isNew = beatStart("new");

export const ELEMENTS: El[] = [
  // 1. The problem: every step by hand
  { kind: "heading", id: "h_problem", text: "Every step, by hand.", accent: "by hand", in: at("a02"), r: { l: r(200, 110, 1520, 110), p: r(90, 200, 900, 190) } },
  { kind: "box", id: "b_you", label: "You", sub: "at the keyboard", in: at("a02"), r: { l: r(140, 433, 320, 170), p: r(340, 440, 400, 150) } },
  { kind: "box", id: "b_flow", label: "Google Flow", sub: "in the browser", in: at("a02") + 10, r: { l: r(1440, 433, 340, 170), p: r(340, 1150, 400, 150) } },
  { kind: "chip", id: "c_s1", label: "write a prompt", in: at("a02", "prompt"), r: { l: r(640, 290, 540, 76), p: r(240, 650, 600, 76) } },
  { kind: "chip", id: "c_s2", label: "wait", in: at("a02", "Wait"), r: { l: r(640, 385, 540, 76), p: r(240, 740, 600, 76) } },
  { kind: "chip", id: "c_s3", label: "download", in: at("a02", "Download"), r: { l: r(640, 480, 540, 76), p: r(240, 830, 600, 76) } },
  { kind: "chip", id: "c_s4", label: "upload a frame", in: at("a02", "Upload"), r: { l: r(640, 575, 540, 76), p: r(240, 920, 600, 76) } },
  { kind: "chip", id: "c_s5", label: "retry", in: at("a02", "Retry"), r: { l: r(640, 670, 540, 76), p: r(240, 1010, 600, 76) } },
  { kind: "stamp", id: "s_slow", label: "slow", tone: "bad", in: at("a02", "breaks"), r: { l: r(1460, 670, 300, 96), p: r(390, 1340, 300, 96) } },

  // 2. The better way: an agent with gflow-cli
  { kind: "heading", id: "h_better", text: "Or hand it to your agent.", accent: "agent", in: at("a03"), r: { l: r(2600, 110, 1520, 110), p: r(90, 2330, 900, 190) } },
  { kind: "box", id: "b_you2", label: "You", sub: "the director", in: at("a03"), hot: [at("a05"), isNew], r: { l: r(2440, 470, 240, 160), p: r(90, 2560, 430, 130) } },
  { kind: "box", id: "b_brief", label: "Brief", sub: "what you want", in: at("a03", "job"), r: { l: r(2750, 470, 260, 160), p: r(560, 2560, 430, 130) } },
  { kind: "box", id: "b_agent", label: "AI agent", sub: "plans the scenes", in: at("a03", "agent"), r: { l: r(3080, 470, 360, 160), p: r(190, 2846, 700, 150) } },
  { kind: "box", id: "b_gflow", label: "gflow-cli", sub: "drives Flow", tone: "accent", in: at("a04", "G-flow"), r: { l: r(3510, 470, 330, 160), p: r(290, 3060, 500, 130) } },
  { kind: "box", id: "b_flow2", label: "Google Flow", sub: "makes the clips", in: at("a04", "images"), r: { l: r(3910, 470, 370, 160), p: r(290, 3250, 500, 130) } },
  { kind: "box", id: "b_folder", label: "Your folder", sub: "images · clips", in: at("a04", "folder"), r: { l: r(3910, 720, 370, 150), p: r(290, 3440, 500, 130) } },
  { kind: "chip", id: "c_say", label: "brief · credit limit · approval", tone: "ink", in: at("a05", "brief"), r: { l: r(2945, 330, 630, 80), p: r(140, 2730, 800, 76) } },

  // 3. New in v0.111.0: four highlights
  { kind: "heading", id: "h_new", text: "New in v0.111.0.", accent: "v0.111.0", in: at("a06"), out: at("a07"), r: { l: r(5000, 100, 1520, 110), p: r(90, 4520, 900, 190) } },
  { kind: "box", id: "b_h1", label: "Your agent learns gflow", sub: "a short guide on connect · every error names its doc", in: at("a07"), hot: [at("a07"), at("a08")], r: H.h1 },
  { kind: "box", id: "b_h2", label: "Characters do more", sub: "a video from a saved character alone", in: at("a08"), hot: [at("a08"), at("a09")], r: H.h2 },
  { kind: "chip", id: "c_h2", label: "on flow.google.com", tone: "ok", in: at("a08") + 6, r: scope(H.h2, 400, 420) },
  { kind: "box", id: "b_h3", label: "Bring your own images", sub: "gflow image upload · into the project you choose", in: at("a09"), hot: [at("a09"), at("a10")], r: H.h3 },
  { kind: "chip", id: "c_h3", label: "on flow.google.com", tone: "ok", in: at("a09") + 6, r: scope(H.h3, 400, 420) },
  { kind: "box", id: "b_h4", label: "Clearer failures", sub: "names the clip · marks it not retryable", in: at("a10"), hot: [at("a10"), beatStart("cta")], r: H.h4 },
  { kind: "chip", id: "c_h4", label: "flow.google.com · classic composer · video edit", tone: "ok", in: at("a10") + 6, r: scope(H.h4, 820, 860) },
  { kind: "note", id: "n_h4", text: "upload-rights dialog: stops at once · never accepted for you", in: at("a10", "retryable"), r: { l: r(5800, 930, 880, 40), p: r(90, 5985, 900, 40) } },
];

export const ARROWS: Arrow[] = [
  { from: "b_you", fa: "r", to: "c_s3", ta: "l", via: "h", in: at("a02", "Download") + 4, only: "landscape" },
  { from: "c_s3", fa: "r", to: "b_flow", ta: "l", via: "h", in: at("a02", "Download") + 10, only: "landscape" },
  { from: "b_you", fa: "b", to: "c_s1", ta: "t", via: "v", in: at("a02", "prompt") + 4, only: "portrait" },
  { from: "c_s5", fa: "b", to: "b_flow", ta: "t", via: "v", in: at("a02", "Retry") + 6, only: "portrait" },

  { from: "b_you2", fa: "r", to: "b_brief", ta: "l", via: "h", in: at("a03", "job") },
  { from: "b_brief", fa: "r", to: "b_agent", ta: "l", via: "h", in: at("a03", "agent"), only: "landscape" },
  { from: "b_brief", fa: "b", to: "b_agent", ta: "t", via: "v", in: at("a03", "agent"), only: "portrait" },
  { from: "b_agent", fa: "r", to: "b_gflow", ta: "l", via: "h", in: at("a04", "G-flow"), only: "landscape" },
  { from: "b_agent", fa: "b", to: "b_gflow", ta: "t", via: "v", in: at("a04", "G-flow"), only: "portrait" },
  { from: "b_gflow", fa: "r", to: "b_flow2", ta: "l", via: "h", in: at("a04", "images"), only: "landscape" },
  { from: "b_gflow", fa: "b", to: "b_flow2", ta: "t", via: "v", in: at("a04", "images"), only: "portrait" },
  { from: "b_flow2", fa: "b", to: "b_folder", ta: "t", via: "v", in: at("a04", "folder") },
];

// Camera: each stop is the region to frame from its frame on.
export const STOPS: Stop[] = [
  { at: 0, view: region(0, 0, 0) },
  { at: at("a03") - 4, view: region(2400, 0, 2200) },
  { at: isNew - 4, view: { l: r(4760, 0, 2000, 1125), p: r(0, 4400, 1080, 1920) } },
  { at: at("a07"), view: push(H.h1) },
  { at: at("a08"), view: push(H.h2) },
  { at: at("a09"), view: push(H.h3) },
  { at: at("a10"), view: push(H.h4) },
];
