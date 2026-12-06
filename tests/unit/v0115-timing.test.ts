import { describe, it, expect } from "vitest";
import {
  CUES,
  END_START,
  FPS,
  TITLE_END,
  TOTAL_FRAMES,
  at,
  beatStart,
  captions,
} from "../../src/remotion/v0115/timing";
import { LINES } from "../../src/remotion/v0115/script";
import measured from "../../src/remotion/v0115/timing.json";
import { ARROWS, ELEMENTS, STOPS } from "../../src/remotion/v0115/scene";

describe("v0115 timing", () => {
  it("has a measured length for every narrated line", () => {
    for (const l of LINES) expect(measured.lines).toHaveProperty(l.id);
  });

  it("runs between 55 and 70 seconds", () => {
    expect(TOTAL_FRAMES / FPS).toBeGreaterThan(55);
    expect(TOTAL_FRAMES / FPS).toBeLessThan(70);
  });

  it("speaks only the opening line over the title card and only the call to action over the end card", () => {
    const first = CUES[0]!;
    expect(first.beat).toBe("title");
    expect(first.from + first.frames).toBeLessThanOrEqual(TITLE_END);
    for (const c of CUES.filter((x) => x.beat === "cta")) expect(c.from).toBeGreaterThanOrEqual(END_START);
    for (const c of CUES.filter((x) => x.beat !== "cta")) expect(c.from + c.frames).toBeLessThanOrEqual(END_START);
  });

  it("finds a spoken word in its line and rejects one that is not there", () => {
    expect(at("a02", "LibreChat")).toBeGreaterThan(at("a02"));
    expect(() => at("a02", "nowhere")).toThrow(/nowhere/);
    expect(beatStart("new")).toBe(at("a05"));
  });

  it("never flashes a caption for under 20 frames, in either cut", () => {
    for (const width of [38, 66]) {
      for (const c of captions(CUES, width)) expect(c.to - c.from).toBeGreaterThanOrEqual(20);
    }
  });

  it("captions the version and the domains as written, not as spoken", () => {
    const text = captions(CUES, 66).map((c) => c.text).join(" ");
    expect(text).toContain("0.115");
    expect(text).toContain("flow.google.com");
    expect(text).toContain("gflow serve");
    expect(text).not.toContain("<|");
    expect(text).not.toMatch(/G-flow|dot google/);
  });
});

describe("v0115 scene", () => {
  const byId = new Map(ELEMENTS.map((e) => [e.id, e]));

  it("draws every arrow between elements that are already on screen", () => {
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
    for (let i = 1; i < STOPS.length; i++) expect(STOPS[i]!.at).toBeGreaterThan(STOPS[i - 1]!.at);
  });

  it("shows every element during the diagram, between the two cards", () => {
    for (const e of ELEMENTS) {
      expect(e.in, e.id).toBeGreaterThanOrEqual(TITLE_END);
      expect(e.in, e.id).toBeLessThan(END_START);
    }
  });

  it("scopes the flow.google.com highlight on screen as soon as it is narrated", () => {
    const e = byId.get("c_h2");
    expect(e && e.kind === "chip" ? e.label : "").toMatch(/^on flow\.google\.com/);
    expect(e!.in).toBeLessThanOrEqual(at("a07", "data"));
  });
});
