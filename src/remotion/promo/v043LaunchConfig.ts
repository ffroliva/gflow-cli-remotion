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
  liveCapture: "promo/v043-live/gflow-0.43.0-live-master.mp4",
  generatedImage: "promo/v043-live/generated-hummingbird.jpg",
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

export function typedCharacterCount(
  frame: number,
  startFrame: number,
  framesPerCharacter: number,
  length: number,
): number {
  return Math.max(0, Math.min(length, Math.floor((frame - startFrame) / framesPerCharacter)));
}

export type ScreenshotGeometry = {
  sourceWidth: number;
  sourceHeight: number;
  renderWidth: number;
  viewportHeight: number;
  requestedPan: number;
};

export const V043_SCREENSHOT_GEOMETRY = {
  landing: { sourceWidth: 1440, sourceHeight: 3270, renderWidth: 760, viewportHeight: 1068, requestedPan: 210 },
  docs: { sourceWidth: 1440, sourceHeight: 1894, renderWidth: 760, viewportHeight: 988, requestedPan: 210 },
} satisfies Record<string, ScreenshotGeometry>;

export function clampedImagePan(geometry: ScreenshotGeometry): number {
  const scaledHeight = (geometry.sourceHeight / geometry.sourceWidth) * geometry.renderWidth;
  return Math.min(geometry.requestedPan, Math.max(0, scaledHeight - geometry.viewportHeight));
}
