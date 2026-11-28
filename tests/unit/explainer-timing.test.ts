import { describe, it, expect } from "vitest";
import { buildCues, captions, chunk, CUES, TOTAL_FRAMES, FPS } from "../../src/remotion/explainer/timing";
import { LINES } from "../../src/remotion/explainer/script";
import measured from "../../src/remotion/explainer/timing.json";

describe("explainer timing", () => {
  it("has a measured length for every narrated line", () => {
    for (const l of LINES) expect(measured.lines).toHaveProperty(l.id);
  });

  it("orders cues without overlap and leaves a longer gap between beats", () => {
    const cues = buildCues(
      [
        { id: "a", beat: "goal", say: "x" },
        { id: "b", beat: "goal", say: "y" },
        { id: "c", beat: "before", say: "z" },
      ],
      { a: 1, b: 1, c: 1 },
    );
    expect(cues.map((c) => c.from)).toEqual([15, 51, 95]);
    for (const c of cues) expect(c.frames).toBe(30);
  });

  it("throws when a line was never narrated", () => {
    expect(() => buildCues([{ id: "a", beat: "goal", say: "x" }], {})).toThrow(/a/);
  });

  it("keeps the explainer between 55 and 85 seconds", () => {
    expect(TOTAL_FRAMES / FPS).toBeGreaterThan(55);
    expect(TOTAL_FRAMES / FPS).toBeLessThan(85);
  });
});

describe("caption chunks", () => {
  it("never exceeds the limit and loses no words", () => {
    const text =
      "In version 0.108, the settings we have tested go straight to Flow: images from a prompt, short videos from a prompt.";
    const parts = chunk(text, 50);
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(50);
    expect(parts.join(" ")).toBe(text);
  });

  it("covers each line's whole narration, back to back", () => {
    const caps = captions(CUES, 60);
    for (const c of CUES) {
      const mine = caps.filter((k) => k.from >= c.from && k.to <= c.from + c.frames);
      expect(mine[0]!.from).toBe(c.from);
      expect(mine[mine.length - 1]!.to).toBe(c.from + c.frames);
    }
  });
});
