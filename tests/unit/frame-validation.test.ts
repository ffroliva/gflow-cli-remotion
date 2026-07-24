import { describe, expect, it } from "vitest";

import { assessRgbFrame } from "../../src/orchestrator/frame-validation";

describe("assessRgbFrame", () => {
  it("rejects an all-black OBS frame", () => {
    const pixels = new Uint8Array(64 * 64 * 3);
    const result = assessRgbFrame(pixels, 3);
    expect(result.visible).toBe(false);
    expect(result.reason).toContain("uniform");
  });

  it("rejects a near-uniform dark frame", () => {
    const pixels = new Uint8Array(64 * 64 * 3).fill(4);
    pixels[0] = 7;
    const result = assessRgbFrame(pixels, 3);
    expect(result.visible).toBe(false);
  });

  it("accepts a high-contrast application frame", () => {
    const pixels = new Uint8Array(64 * 64 * 3);
    for (let i = 0; i < pixels.length; i += 3) {
      const bright = (i / 3) % 8 === 0;
      pixels[i] = bright ? 235 : 8;
      pixels[i + 1] = bright ? 180 : 10;
      pixels[i + 2] = bright ? 80 : 12;
    }
    const result = assessRgbFrame(pixels, 3);
    expect(result.visible).toBe(true);
    expect(result.range).toBeGreaterThan(100);
    expect(result.brightRatio).toBeGreaterThan(0.01);
  });
});
