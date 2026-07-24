import { describe, expect, it } from "vitest";

import { assertFreshCapturePreflight } from "../../src/orchestrator/capture-preflight";

const report = {
  schemaVersion: 1 as const,
  profile: "promo-denon82",
  passedAt: "2026-07-24T08:00:00.000Z",
  screenshotPath: "C:/capture/browser-preflight.png",
  screenshotSha256: "A".repeat(64),
  assessment: {
    visible: true,
    mean: 25,
    standardDeviation: 30,
    range: 220,
    brightRatio: 0.12,
    reason: "visible application detail",
  },
};

describe("assertFreshCapturePreflight", () => {
  it("accepts a recent passing report for the same profile", () => {
    expect(
      assertFreshCapturePreflight(
        report,
        "promo-denon82",
        Date.parse("2026-07-24T08:10:00.000Z"),
      ),
    ).toEqual(report);
  });

  it("rejects a different profile", () => {
    expect(() =>
      assertFreshCapturePreflight(
        report,
        "promo-ffroliva",
        Date.parse("2026-07-24T08:10:00.000Z"),
      ),
    ).toThrow("profile mismatch");
  });

  it("rejects a report older than fifteen minutes", () => {
    expect(() =>
      assertFreshCapturePreflight(
        report,
        "promo-denon82",
        Date.parse("2026-07-24T08:16:00.000Z"),
      ),
    ).toThrow("older than 15 minutes");
  });
});
