import { describe, expect, it } from "vitest";
import {
  V043_ASSETS,
  V043_BEATS,
  V043_CLAIMS,
  V043_DURATION_FRAMES,
  V043_FPS,
  V043_HEIGHT,
  V043_WIDTH,
} from "../../src/remotion/promo/v043LaunchConfig";

describe("v0.43 launch promo contract", () => {
  it("is a 45-second vertical master", () => {
    expect(V043_FPS).toBe(30);
    expect(V043_WIDTH).toBe(1080);
    expect(V043_HEIGHT).toBe(1920);
    expect(V043_DURATION_FRAMES).toBe(1350);
    expect(V043_BEATS.reduce((sum, beat) => sum + beat.frames, 0)).toBe(
      1350,
    );
  });

  it("uses only approved factual claims", () => {
    expect(V043_CLAIMS).toEqual([
      "MCP-native",
      "Persistent instructions",
      "Private incident diagnostics",
    ]);
  });

  it("keeps the release and disclosure visible in the contract", () => {
    expect(V043_BEATS[0]?.label).toContain("v0.43.0");
    expect(V043_BEATS.at(-1)?.label).toContain("Unofficial alpha");
  });

  it("references the approved screenshots and the genuine v0.43 live run", () => {
    expect(V043_ASSETS).toEqual({
      landing: "promo/v043-launch/landing.png",
      docs: "promo/v043-launch/docs.png",
      liveCapture: "promo/v043-live/gflow-0.43.0-live-master.mp4",
      generatedImage: "promo/v043-live/generated-hummingbird.jpg",
    });
  });
});

import {
  V043_PROOF_DURATION_FRAMES,
  V043_PROOF_PLAYBACK_RATE,
  V043_PROOF_BANDS,
} from "../../src/remotion/promo/v043ProofConfig";

describe("v0.43 proof config contract", () => {
  it("defines the approved 12-second Option A proof", () => {
    expect(V043_PROOF_DURATION_FRAMES).toBe(360);
    expect(V043_PROOF_PLAYBACK_RATE).toBe(2.6);
    expect(V043_PROOF_BANDS).toEqual({ terminal: 0.34, browser: 0.57, provenance: 0.09 });
  });
});
