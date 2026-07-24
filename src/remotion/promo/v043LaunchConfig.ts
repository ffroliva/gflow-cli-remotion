export const V043_FPS = 30;
export const V043_WIDTH = 1080;
export const V043_HEIGHT = 1920;

export const V043_CLAIMS = [
  "MCP-native",
  "Persistent instructions",
  "Private incident diagnostics",
] as const;

export const V043_ASSETS = {
  landing: "promo/v043-launch/landing.png",
  docs: "promo/v043-launch/docs.png",
  firstFrame: "promo/stacky-002/01-predawn.jpg",
  endFrame: "promo/stacky-002/02-sunrise.jpg",
  video: "promo/stacky-002/03-video.mp4",
} as const;

export const V043_BEATS = [
  { id: "hook", frames: 120, label: "gflow-cli v0.43.0" },
  { id: "proof", frames: 180, label: "Website + docs" },
  { id: "image", frames: 300, label: "Prompt to image" },
  { id: "video", frames: 360, label: "Start + end frame to video" },
  { id: "release", frames: 210, label: "v0.43.0 improvements" },
  { id: "cta", frames: 180, label: "Unofficial alpha · install + review" },
] as const;

export const V043_DURATION_FRAMES = V043_BEATS.reduce(
  (total, beat) => total + beat.frames,
  0,
);

export const V043_BEAT_STARTS = (() => {
  let cursor = 0;
  return V043_BEATS.map((beat) => {
    const start = cursor;
    cursor += beat.frames;
    return start;
  });
})();
