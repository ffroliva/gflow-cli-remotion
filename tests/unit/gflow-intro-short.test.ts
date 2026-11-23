import { describe, expect, it } from "vitest";
import {
  GFLOW_INTRO_SHORT_DURATION,
  SCENES,
  captionAt,
  sceneStarts,
  typed,
} from "../../src/remotion/promo/GflowIntroShort";

describe("GflowIntroShort timeline", () => {
  it("runs one 8 s presenter clip per scene", () => {
    expect(GFLOW_INTRO_SHORT_DURATION).toBe(952);
  });

  it("starts each scene where the previous one ends", () => {
    const starts = sceneStarts();
    expect(starts[0]).toBe(0);
    for (let i = 1; i < SCENES.length; i++) {
      expect(starts[i]).toBe(starts[i - 1] + SCENES[i - 1].frames);
    }
  });

  it("shows each scene's caption for its whole span", () => {
    const starts = sceneStarts();
    SCENES.forEach((scene, i) => {
      expect(captionAt(starts[i])).toBe(scene.caption);
      expect(captionAt(starts[i] + scene.frames - 1)).toBe(scene.caption);
    });
    expect(captionAt(GFLOW_INTRO_SHORT_DURATION + 50)).toBe(SCENES.at(-1)!.caption);
  });

  it("keeps every caption short enough to read in its scene", () => {
    for (const scene of SCENES) {
      const seconds = scene.frames / 30;
      const words = scene.caption.split(/\s+/).length;
      expect(words / seconds).toBeLessThanOrEqual(3.5); // reading speed for burned-in text
    }
  });
});

describe("typed", () => {
  it("reveals characters at the given rate and never overruns", () => {
    expect(typed("hello", 0, 30, 30)).toBe("");
    expect(typed("hello", 3, 30, 30)).toBe("hel");
    expect(typed("hello", 300, 30, 30)).toBe("hello");
  });
});
