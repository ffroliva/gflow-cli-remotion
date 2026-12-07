// The diagram canvas of the v0.115.0 announcement, in three beats: the
// problem (OpenAI-speaking tools have no door into Flow), the answer (gflow
// serve speaks OpenAI), and what else is new in v0.115.0, where the camera
// pushes into each highlight. Every element has a 16:9 rectangle (`l`) and a
// 9:16 one (`p`).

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
  // 1. The problem: tools that speak OpenAI have no door into Flow
  { kind: "heading", id: "h_problem", text: "Your tools speak OpenAI.", accent: "OpenAI", in: at("a02"), r: { l: r(200, 110, 1520, 110), p: r(90, 200, 900, 190) } },
  { kind: "chip", id: "c_t1", label: "Open WebUI", in: at("a02", "Open"), r: { l: r(140, 330, 460, 86), p: r(240, 500, 600, 80) } },
  { kind: "chip", id: "c_t2", label: "LibreChat", in: at("a02", "LibreChat"), r: { l: r(140, 450, 460, 86), p: r(240, 600, 600, 80) } },
  { kind: "chip", id: "c_t3", label: "OpenAI SDK", in: at("a02", "S-D-K"), r: { l: r(140, 570, 460, 86), p: r(240, 700, 600, 80) } },
  { kind: "box", id: "b_endpoint", label: "an OpenAI endpoint", sub: "/v1/images/…", tone: "dashed", in: at("a02", "endpoint"), r: { l: r(800, 420, 480, 180), p: r(240, 900, 600, 150) } },
  { kind: "box", id: "b_flow", label: "Google Flow", sub: "speaks its own wire", in: at("a02", "endpoint") + 8, r: { l: r(1400, 420, 380, 180), p: r(290, 1170, 500, 150) } },
  { kind: "stamp", id: "s_nodoor", label: "no door", tone: "bad", in: at("a02", "endpoint") + 16, r: { l: r(1440, 660, 300, 96), p: r(390, 1360, 300, 96) } },

  // 2. The answer: gflow serve speaks OpenAI
  { kind: "heading", id: "h_better", text: "gflow serve answers.", accent: "gflow serve", in: at("a03"), r: { l: r(2600, 110, 1520, 110), p: r(90, 2330, 900, 190) } },
  { kind: "box", id: "b_app", label: "Your app", sub: "OpenAI SDK · Open WebUI", in: at("a03"), r: { l: r(2440, 440, 380, 170), p: r(240, 2560, 600, 130) } },
  { kind: "box", id: "b_serve", label: "gflow serve", sub: "OpenAI-compatible", tone: "accent", in: at("a03", "serve"), r: { l: r(2940, 440, 380, 170), p: r(240, 2770, 600, 130) } },
  { kind: "box", id: "b_flow2", label: "Google Flow", sub: "your own account", in: at("a04", "account"), r: { l: r(3440, 440, 360, 170), p: r(240, 2980, 600, 130) } },
  { kind: "box", id: "b_images", label: "Your images", sub: "back to your app", in: at("a04", "account") + 10, r: { l: r(3920, 440, 340, 170), p: r(240, 3190, 600, 130) } },
  { kind: "chip", id: "c_models", label: "GET /v1/models", tone: "ink", in: at("a04", "lists"), r: { l: r(2810, 700, 640, 80), p: r(140, 3400, 800, 76) } },
  { kind: "chip", id: "c_edits", label: "POST /v1/images/edits", tone: "ink", in: at("a04", "edits"), r: { l: r(2810, 800, 640, 80), p: r(140, 3490, 800, 76) } },
  { kind: "note", id: "n_scope", text: "Flow image models only · nano2 · nano-pro · nano2-lite · image4 · your credits", in: at("a04", "account"), r: { l: r(2440, 920, 1820, 40), p: r(90, 3600, 900, 40) } },

  // 3. New in v0.115.0: four highlights
  { kind: "heading", id: "h_new", text: "Also new in v0.115.0.", accent: "v0.115.0", in: at("a05"), out: at("a06"), r: { l: r(5000, 100, 1520, 110), p: r(90, 4520, 900, 190) } },
  { kind: "box", id: "b_h1", label: "gflow feedback", sub: "a failure becomes a bug-report draft · sends nothing", in: at("a06"), hot: [at("a06"), at("a07")], r: H.h1 },
  { kind: "chip", id: "c_h1", label: "flag names, never values", tone: "ok", in: at("a06", "never") , r: scope(H.h1, 520, 560) },
  { kind: "box", id: "b_h2", label: "Project titles, synced", sub: "gflow data sync --names · no browser", in: at("a07"), hot: [at("a07"), at("a08")], r: H.h2 },
  { kind: "chip", id: "c_h2", label: "on flow.google.com · 2,198 projects live", tone: "ok", in: at("a07") + 6, r: scope(H.h2, 720, 760) },
  { kind: "box", id: "b_h3", label: "Names checked first", sub: "projects · characters · before anything reaches Flow", in: at("a08"), hot: [at("a08"), at("a09")], r: H.h3 },
  { kind: "chip", id: "c_h3", label: "exit 2 · charged: no", tone: "ok", in: at("a08", "costs"), r: scope(H.h3, 460, 500) },
  { kind: "box", id: "b_h4", label: "Two bugs resolved", sub: "video extend saves its clip · renames show Flow's title", in: at("a09"), hot: [at("a09"), beatStart("cta")], r: H.h4 },
  { kind: "chip", id: "c_h4", label: "fixed in v0.115.0", tone: "ok", in: at("a09", "extend"), r: scope(H.h4, 420, 460) },
  { kind: "note", id: "n_h4", text: "also: a daily Flow changelog watch · project create without a browser, opt-in", in: at("a09", "renamed"), r: { l: r(4860, 930, 1820, 40), p: r(90, 5985, 900, 40) } },
];

export const ARROWS: Arrow[] = [
  { from: "c_t2", fa: "r", to: "b_endpoint", ta: "l", via: "h", in: at("a02", "endpoint") + 4, only: "landscape" },
  { from: "b_endpoint", fa: "r", to: "b_flow", ta: "l", via: "h", in: at("a02", "endpoint") + 10, only: "landscape" },
  { from: "c_t3", fa: "b", to: "b_endpoint", ta: "t", via: "v", in: at("a02", "endpoint") + 4, only: "portrait" },
  { from: "b_endpoint", fa: "b", to: "b_flow", ta: "t", via: "v", in: at("a02", "endpoint") + 10, only: "portrait" },

  { from: "b_app", fa: "r", to: "b_serve", ta: "l", via: "h", in: at("a03", "serve"), only: "landscape" },
  { from: "b_app", fa: "b", to: "b_serve", ta: "t", via: "v", in: at("a03", "serve"), only: "portrait" },
  { from: "b_serve", fa: "r", to: "b_flow2", ta: "l", via: "h", in: at("a04", "account"), only: "landscape" },
  { from: "b_serve", fa: "b", to: "b_flow2", ta: "t", via: "v", in: at("a04", "account"), only: "portrait" },
  { from: "b_flow2", fa: "r", to: "b_images", ta: "l", via: "h", in: at("a04", "account") + 10, only: "landscape" },
  { from: "b_flow2", fa: "b", to: "b_images", ta: "t", via: "v", in: at("a04", "account") + 10, only: "portrait" },
];

// Camera: each stop is the region to frame from its frame on.
export const STOPS: Stop[] = [
  { at: 0, view: region(0, 0, 0) },
  { at: at("a03") - 4, view: region(2400, 0, 2200) },
  { at: isNew - 4, view: { l: r(4760, 0, 2000, 1125), p: r(0, 4400, 1080, 1920) } },
  { at: at("a06"), view: push(H.h1) },
  { at: at("a07"), view: push(H.h2) },
  { at: at("a08"), view: push(H.h3) },
  { at: at("a09"), view: push(H.h4) },
];
