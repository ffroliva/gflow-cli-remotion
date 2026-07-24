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
