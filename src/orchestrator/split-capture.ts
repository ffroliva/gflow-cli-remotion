export interface VerticalSplitLayoutOptions {
  width: number;
  height: number;
  terminalRatio: number;
}

export interface CapturePanel {
  positionX: number;
  positionY: number;
  boundsWidth: number;
  boundsHeight: number;
}

export interface VerticalSplitLayout {
  terminal: CapturePanel;
  browser: CapturePanel;
}

export interface EvidenceSplitLayout {
  terminal: CapturePanel;
  browser: CapturePanel;
  provenance: CapturePanel;
}

export interface CaptureNames {
  scene: string;
  terminal: string;
  browser: string;
}

export interface RecordingStatus {
  outputActive: boolean;
}

/** A one-shot runner may leave its gate only after OBS confirms active output. */
export function isRecordingGateReady(status: RecordingStatus): boolean {
  return status.outputActive;
}

/** Keep retained OBS sources from one take from colliding with the next. */
export function buildCaptureNames(runName: string): CaptureNames {
  const safeRunName = runName.replace(/[^a-zA-Z0-9_-]/g, "-");
  return {
    scene: `gflow-live-portrait-${safeRunName}`,
    terminal: `gflow-live-terminal-${safeRunName}`,
    browser: `gflow-live-browser-${safeRunName}`,
  };
}

export function buildEvidenceSplitLayout({
  width,
  height,
}: {
  width: number;
  height: number;
}): EvidenceSplitLayout {
  const terminalHeight = Math.round(height * 0.34);
  const provenanceHeight = Math.round(height * 0.09);
  const browserHeight = height - terminalHeight - provenanceHeight;
  return {
    terminal: {
      positionX: 0,
      positionY: 0,
      boundsWidth: width,
      boundsHeight: terminalHeight,
    },
    browser: {
      positionX: 0,
      positionY: terminalHeight,
      boundsWidth: width,
      boundsHeight: browserHeight,
    },
    provenance: {
      positionX: 0,
      positionY: terminalHeight + browserHeight,
      boundsWidth: width,
      boundsHeight: provenanceHeight,
    },
  };
}

/** Build a gapless terminal-over-browser layout for a portrait OBS canvas. */
export function buildVerticalSplitLayout({
  width,
  height,
  terminalRatio,
}: VerticalSplitLayoutOptions): VerticalSplitLayout {
  if (terminalRatio < 0.25 || terminalRatio > 0.55) {
    throw new Error("terminalRatio must be between 0.25 and 0.55");
  }

  const terminalHeight = Math.round(height * terminalRatio);
  return {
    terminal: {
      positionX: 0,
      positionY: 0,
      boundsWidth: width,
      boundsHeight: terminalHeight,
    },
    browser: {
      positionX: 0,
      positionY: terminalHeight,
      boundsWidth: width,
      boundsHeight: height - terminalHeight,
    },
  };
}
