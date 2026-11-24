import { describe, expect, it } from "vitest";
import { INTRO_LINES, MAINTAINER_INTRO_DURATION, introCaptionAt } from "../../src/remotion/promo/MaintainerIntro";

describe("MaintainerIntro", () => {
  it("is one trimmed segment per line", () => {
    expect(MAINTAINER_INTRO_DURATION).toBe(878);
  });
  it("captions follow the spoken line and clamp at the ends", () => {
    expect(introCaptionAt(-5)).toBe(INTRO_LINES[0]);
    expect(introCaptionAt(224)).toBe(INTRO_LINES[0]);
    expect(introCaptionAt(225)).toBe(INTRO_LINES[1]);
    expect(introCaptionAt(434)).toBe(INTRO_LINES[2]);
    expect(introCaptionAt(9999)).toBe(INTRO_LINES[3]);
  });
});
