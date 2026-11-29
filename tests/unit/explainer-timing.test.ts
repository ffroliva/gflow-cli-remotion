import { describe, it, expect } from "vitest";
import { buildCues, captions, chunk, CUES, TOTAL_FRAMES, FPS } from "../../src/remotion/explainer/timing";
import { LINES } from "../../src/remotion/explainer/script";
import measured from "../../src/remotion/explainer/timing.json";
import { ARROWS, ELEMENTS, STOPS } from "../../src/remotion/explainer/scene";

describe("explainer scene", () => {
  it("draws every arrow between elements that are already on screen", () => {
    const byId = new Map(ELEMENTS.map((e) => [e.id, e]));
    for (const a of ARROWS) {
      const from = byId.get(a.from);
      const to = byId.get(a.to);
      expect(from, a.from).toBeDefined();
      expect(to, a.to).toBeDefined();
      expect(from!.in).toBeLessThanOrEqual(a.in);
      expect(to!.in).toBeLessThanOrEqual(a.in);
    }
  });

  it("keeps camera stops in strict time order (the camera walks them in sequence)", () => {
    for (let i = 1; i < STOPS.length; i++) {
      expect(STOPS[i]!.at).toBeGreaterThan(STOPS[i - 1]!.at);
    }
  });
});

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
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(50 + 12); // a folded tail may add < 12
    expect(parts.join(" ")).toBe(text);
  });

  it("folds a short tail into the chunk before it", () => {
    expect(chunk("That leaves less for a page change to break. Done.", 44)).toEqual([
      "That leaves less for a page change to break. Done.",
    ]);
  });

  it("never flashes a caption for under 20 frames, in either cut", () => {
    for (const width of [38, 66]) {
      for (const c of captions(CUES, width)) expect(c.to - c.from).toBeGreaterThanOrEqual(20);
    }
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
