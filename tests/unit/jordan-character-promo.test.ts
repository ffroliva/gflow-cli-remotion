import { describe, expect, it } from "vitest";
import {
  JORDAN_ASSETS,
  JORDAN_CINEMATIC_BODY_PRESENTATION,
  JORDAN_COMPOSITIONS,
  JORDAN_PROMO_COPY,
  JORDAN_PROMO_DURATIONS,
  JORDAN_PROMO_FPS,
  JORDAN_PROMO_HEIGHT,
  JORDAN_PROMO_MODES,
  JORDAN_PROMO_WIDTH,
} from "../../src/remotion/promo/jordanCharacterConfig";
import { jordanCharacterPromoSchema } from "../../src/remotion/promo/JordanCharacterPromo";

describe("Jordan Character promo contract", () => {
  it("defines the two approved vertical cuts", () => {
    expect(JORDAN_PROMO_MODES).toEqual(["technical", "cinematic"]);
    expect(JORDAN_PROMO_FPS).toBe(30);
    expect(JORDAN_PROMO_WIDTH).toBe(1080);
    expect(JORDAN_PROMO_HEIGHT).toBe(1920);
    expect(JORDAN_PROMO_DURATIONS).toEqual({
      technical: 35 * JORDAN_PROMO_FPS,
      cinematic: 25 * JORDAN_PROMO_FPS,
    });
  });

  it("defines stable Remotion composition descriptors", () => {
    expect(JORDAN_COMPOSITIONS).toEqual([
      {
        id: "JordanCharacter-Technical",
        mode: "technical",
        durationInFrames: 35 * JORDAN_PROMO_FPS,
      },
      {
        id: "JordanCharacter-Cinematic",
        mode: "cinematic",
        durationInFrames: 25 * JORDAN_PROMO_FPS,
      },
    ]);
  });

  it("uses approved Character terminology in all visible copy", () => {
    const visibleCopy = Object.values(JORDAN_PROMO_COPY).join(" ");

    expect(visibleCopy).toContain("Character");
    expect(visibleCopy).not.toMatch(/avatar/i);
    expect(visibleCopy).not.toMatch(/formula\s*1|\bf1\b/i);
  });

  it("references the two real Character assets", () => {
    expect(JORDAN_ASSETS).toEqual({
      face: "promo/jordan-001/face.jpg",
      body: "promo/jordan-001/body-triptych.jpg",
    });

    for (const asset of Object.values(JORDAN_ASSETS)) {
      expect(asset).toMatch(/^promo\/jordan-001\//);
    }
  });

  it("shows the complete cinematic body triptych without cropping", () => {
    expect(JORDAN_CINEMATIC_BODY_PRESENTATION).toEqual({
      layout: "single-triptych",
      objectFit: "contain",
    });
  });

  it("accepts only the two approved composition modes", () => {
    expect(jordanCharacterPromoSchema.parse({ mode: "technical" })).toEqual({
      mode: "technical",
    });
    expect(jordanCharacterPromoSchema.parse({ mode: "cinematic" })).toEqual({
      mode: "cinematic",
    });
    expect(() => jordanCharacterPromoSchema.parse({ mode: "other" })).toThrow();
  });
});
