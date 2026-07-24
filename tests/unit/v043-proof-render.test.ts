import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("render-v043-proof", () => {
  const source = readFileSync("scripts/render-v043-proof.mts", "utf8");

  it("renders only the proof composition and four checkpoints", () => {
    expect(source).toContain("V043LiveProofBench");
    for (const frame of [30, 120, 240, 330]) expect(source).toContain(String(frame));
    expect(source).toContain("contact-sheet.png");
  });
});
