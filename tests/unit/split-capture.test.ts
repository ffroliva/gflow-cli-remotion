import { describe, expect, it } from "vitest";
import {
  buildCaptureNames,
  buildEvidenceSplitLayout,
  buildVerticalSplitLayout,
  isRecordingGateReady,
} from "../../src/orchestrator/split-capture";

describe("buildEvidenceSplitLayout()", () => {
  it("partitions 9:16 into the approved 34/57/9 evidence bands", () => {
    const layout = buildEvidenceSplitLayout({ width: 1080, height: 1920 });
    expect(layout).toEqual({
      terminal: { positionX: 0, positionY: 0, boundsWidth: 1080, boundsHeight: 653 },
      browser: { positionX: 0, positionY: 653, boundsWidth: 1080, boundsHeight: 1094 },
      provenance: { positionX: 0, positionY: 1747, boundsWidth: 1080, boundsHeight: 173 },
    });
  });
});

describe("buildVerticalSplitLayout()", () => {
  it("partitions a 9:16 canvas into terminal and browser panels", () => {
    const layout = buildVerticalSplitLayout({
      width: 1080,
      height: 1920,
      terminalRatio: 0.38,
    });

    expect(layout.terminal).toEqual({
      positionX: 0,
      positionY: 0,
      boundsWidth: 1080,
      boundsHeight: 730,
    });
    expect(layout.browser).toEqual({
      positionX: 0,
      positionY: 730,
      boundsWidth: 1080,
      boundsHeight: 1190,
    });
  });

  it("rejects a ratio that would make either proof panel unusable", () => {
    expect(() =>
      buildVerticalSplitLayout({ width: 1080, height: 1920, terminalRatio: 0.1 }),
    ).toThrow("terminalRatio must be between 0.25 and 0.55");
  });
});

describe("buildCaptureNames()", () => {
  it("namespaces OBS scenes and inputs per live run", () => {
    const first = buildCaptureNames("live-run-20260724-001");
    const second = buildCaptureNames("live-run-20260724-002");

    expect(second).toEqual({
      scene: "gflow-live-portrait-live-run-20260724-002",
      terminal: "gflow-live-terminal-live-run-20260724-002",
      browser: "gflow-live-browser-live-run-20260724-002",
    });
    expect(second).not.toEqual(first);
  });
});

describe("isRecordingGateReady()", () => {
  it("keeps a one-shot command gated until OBS reports active recording", () => {
    expect(isRecordingGateReady({ outputActive: false })).toBe(false);
    expect(isRecordingGateReady({ outputActive: true })).toBe(true);
  });
});
