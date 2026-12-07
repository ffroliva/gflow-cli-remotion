// Timing for FlowAvatarTV, in frames at the cut's own 24 fps.
// Speech spans come from `ffmpeg -af silencedetect=noise=-32dB:d=0.25` on the cut,
// so captions follow the measured audio, not a guess.

export const FPS = 24;
export const s = (sec: number) => Math.round(sec * FPS);

export const CUT_FRAMES = s(16.02); // flow-avatar-teaser-v2.mp4
export const END_FRAMES = s(3);

// take1 wide 0-5 s, take2 medium 5-10 s, take4 close-up 10-16 s
export const CAMS = [
  { label: "CAM 1 · WIDE", from: 0, to: s(5) },
  { label: "CAM 2 · MEDIUM", from: s(5), to: s(10) },
  { label: "CAM 3 · CLOSE", from: s(10), to: CUT_FRAMES },
];

const cue = (text: string, from: number, to: number) => ({ text, from: s(from), to: s(to) });
export const CUES = [
  cue("Hi.", 1.67, 2.04),
  cue("I'm a Google Flow avatar, made with gflow.", 2.35, 4.81),
  cue("Skip the UI.", 5.89, 6.81),
  cue("Let gflow's MCP drive Flow.", 7.14, 9.33),
  cue("Talk to your agent.", 11.26, 12.22),
  cue("It builds someone like me.", 13.03, 14.38),
];

export const LOWER_THIRD = { from: s(2.3), to: s(4.95) };

export const TICKER = [
  "pip install gflow-cli",
  "Veo + Imagen from your terminal and MCP",
  "consistent characters, no UI clicks",
  "github.com/ffroliva/gflow-cli",
];
