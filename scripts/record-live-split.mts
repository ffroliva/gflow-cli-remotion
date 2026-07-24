#!/usr/bin/env tsx
/** Record a real gflow terminal above its headed Flow Chrome window. */

import OBSWebSocket from "obs-websocket-js";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";

import { waitForStableSize } from "../src/orchestrator/obs";
import {
  buildCaptureNames,
  buildVerticalSplitLayout,
  isRecordingGateReady,
} from "../src/orchestrator/split-capture";
import { pickWindow } from "../src/orchestrator/window-match";

const { values } = parseArgs({
  options: {
    out: { type: "string" },
    "terminal-title": { type: "string" },
    "terminal-exe": { type: "string", default: "powershell.exe" },
    "gflow-version": { type: "string", default: "unknown" },
    "max-ms": { type: "string", default: "300000" },
  },
});

if (!values.out || !values["terminal-title"]) {
  throw new Error("--out and --terminal-title are required");
}
if (!process.env.OBS_WS_PASSWORD) {
  throw new Error("OBS_WS_PASSWORD is required");
}

const outDir = resolve(values.out);
const terminalTitle = values["terminal-title"];
const terminalExe = values["terminal-exe"] ?? "powershell.exe";
const gflowVersion = values["gflow-version"] ?? "unknown";
const maxMs = Number(values["max-ms"]);
const captureNames = buildCaptureNames(basename(outDir));
const sceneName = captureNames.scene;
const terminalSource = captureNames.terminal;
const browserSource = captureNames.browser;
const gatePath = join(outDir, "start.signal");
const donePath = join(outDir, "done.signal");
const exitCodePath = join(outDir, "exit-code.txt");
mkdirSync(outDir, { recursive: true });
const staleSentinel = [gatePath, donePath, exitCodePath].find((path) => existsSync(path));
if (staleSentinel) {
  throw new Error(`--out must be a fresh run directory; found ${basename(staleSentinel)}`);
}

const obs = new OBSWebSocket();
const sleep = (ms: number) => new Promise((resolveSleep) => setTimeout(resolveSleep, ms));

function decodeScreenshot(dataUrl: string): Buffer {
  const encoded = dataUrl.split(",", 2)[1];
  if (!encoded) throw new Error("OBS returned an invalid screenshot data URL");
  return Buffer.from(encoded, "base64");
}

function sha256File(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex").toUpperCase();
}

async function saveScreenshot(sourceName: string, fileName: string): Promise<void> {
  const response = await obs.call("GetSourceScreenshot", {
    sourceName,
    imageFormat: "png",
    imageWidth: 1080,
    imageHeight: 1920,
    imageCompressionQuality: -1,
  });
  writeFileSync(join(outDir, fileName), decodeScreenshot(response.imageData));
}

async function removeInputIfPresent(inputName: string): Promise<void> {
  try {
    await obs.call("RemoveInput", { inputName });
  } catch {
    // A fresh OBS profile has no previous input with this name.
  }
}

async function windowValues(inputName: string): Promise<string[]> {
  const response = await obs.call("GetInputPropertiesListPropertyItems", {
    inputName,
    propertyName: "window",
  });
  return response.propertyItems.map((item) =>
    String((item as { itemValue?: unknown }).itemValue ?? ""),
  );
}

async function bindWindow(
  inputName: string,
  window: string,
): Promise<void> {
  await obs.call("SetInputSettings", {
    inputName,
    inputSettings: {
      window,
      method: 2,
      priority: 1,
      cursor: false,
      client_area: false,
      compatibility: true,
    },
    overlay: false,
  });
}

async function waitForFlowWindow(timeoutMs: number): Promise<string> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const match = pickWindow(await windowValues(browserSource), {
      exe: "chrome.exe",
      titleIncludes: "Flow",
    });
    if (match) return match;
    await sleep(500);
  }
  throw new Error("the headed Flow Chrome window did not appear within the preflight timeout");
}

async function waitForFile(path: string, timeoutMs: number): Promise<void> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (existsSync(path)) return;
    await sleep(500);
  }
  throw new Error(`timed out waiting for ${basename(path)}`);
}

async function waitForRecordingActive(timeoutMs: number): Promise<void> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const status = await obs.call("GetRecordStatus");
    if (isRecordingGateReady(status)) return;
    await sleep(100);
  }
  throw new Error("OBS did not report active recording before the command gate timeout");
}

let recording = false;
let actualMasterPath = "";
let terminalWindow = "";
let browserWindow = "";

try {
  await obs.connect("ws://127.0.0.1:4455", process.env.OBS_WS_PASSWORD, {
    rpcVersion: 1,
  });

  const priorStatus = await obs.call("GetRecordStatus");
  if (priorStatus.outputActive) {
    throw new Error("OBS is already recording; refusing to disturb the active output");
  }

  await obs.call("SetVideoSettings", {
    baseWidth: 1080,
    baseHeight: 1920,
    outputWidth: 1080,
    outputHeight: 1920,
    fpsNumerator: 30,
    fpsDenominator: 1,
  });

  const scenes = await obs.call("GetSceneList");
  if (!scenes.scenes.some((scene) => scene.sceneName === sceneName)) {
    await obs.call("CreateScene", { sceneName });
  }
  await removeInputIfPresent(terminalSource);
  await removeInputIfPresent(browserSource);

  const terminalItem = await obs.call("CreateInput", {
    sceneName,
    inputName: terminalSource,
    inputKind: "window_capture",
    inputSettings: { method: 2, cursor: false, client_area: false },
    sceneItemEnabled: true,
  });
  const browserItem = await obs.call("CreateInput", {
    sceneName,
    inputName: browserSource,
    inputKind: "window_capture",
    inputSettings: { method: 2, cursor: false, client_area: false },
    sceneItemEnabled: true,
  });

  terminalWindow =
    pickWindow(await windowValues(terminalSource), {
      exe: terminalExe,
      titleIncludes: terminalTitle,
    }) ?? "";
  if (!terminalWindow) {
    throw new Error(`no ${terminalExe} window titled '${terminalTitle}' is open`);
  }
  await bindWindow(terminalSource, terminalWindow);

  const layout = buildVerticalSplitLayout({
    width: 1080,
    height: 1920,
    terminalRatio: 0.38,
  });
  await obs.call("SetSceneItemTransform", {
    sceneName,
    sceneItemId: terminalItem.sceneItemId,
    sceneItemTransform: {
      ...layout.terminal,
      alignment: 5,
      boundsAlignment: 0,
      boundsType: "OBS_BOUNDS_SCALE_INNER",
    },
  });
  await obs.call("SetSceneItemTransform", {
    sceneName,
    sceneItemId: browserItem.sceneItemId,
    sceneItemTransform: {
      ...layout.browser,
      alignment: 5,
      boundsAlignment: 0,
      boundsType: "OBS_BOUNDS_SCALE_OUTER",
    },
  });
  await obs.call("SetCurrentProgramScene", { sceneName });
  await sleep(750);
  await saveScreenshot(sceneName, "01-terminal-preflight.png");

  await obs.call("StartRecord");
  recording = true;
  await waitForRecordingActive(10_000);
  writeFileSync(gatePath, new Date().toISOString(), "utf8");
  console.log(`[capture] recording started; released ${basename(gatePath)}`);

  browserWindow = await waitForFlowWindow(60_000);
  await bindWindow(browserSource, browserWindow);
  await obs.call("CreateSourceFilter", {
    sourceName: browserSource,
    filterName: "gflow-live-v043-privacy-crop",
    filterKind: "crop_filter",
    filterSettings: {
      relative: true,
      left: 430,
      top: 80,
      right: 430,
      bottom: 0,
    },
  }).catch(async () => {
    await obs.call("SetSourceFilterSettings", {
      sourceName: browserSource,
      filterName: "gflow-live-v043-privacy-crop",
      filterSettings: {
        relative: true,
        left: 430,
        top: 80,
        right: 430,
        bottom: 0,
      },
      overlay: false,
    });
  });
  await sleep(1_500);
  await saveScreenshot(sceneName, "02-browser-bound.png");
  console.log(`[capture] bound live browser window: ${browserWindow}`);

  await waitForFile(donePath, maxMs);
  await sleep(6_000);
  await saveScreenshot(sceneName, "03-live-run-final.png");

  const stopped = await obs.call("StopRecord");
  recording = false;
  actualMasterPath = stopped.outputPath;
  await waitForStableSize(actualMasterPath, { timeoutMs: 15_000, intervalMs: 500 });
  const masterPath = join(outDir, `gflow-${gflowVersion}-live-master.mp4`);
  if (resolve(actualMasterPath) !== resolve(masterPath)) {
    copyFileSync(actualMasterPath, masterPath);
  }

  const exitCode = existsSync(exitCodePath)
    ? Number(readFileSync(exitCodePath, "utf8").trim())
    : 1;
  const generatedDir = join(outDir, "generated");
  const generatedArtifacts = existsSync(generatedDir)
    ? readdirSync(generatedDir)
        .map((name) => join(generatedDir, name))
        .filter((path) => statSync(path).isFile())
        .map((path) => ({
          path,
          bytes: statSync(path).size,
          sha256: sha256File(path),
        }))
    : [];
  const version = await obs.call("GetVersion");
  writeFileSync(
    join(outDir, "capture-manifest.json"),
    JSON.stringify(
      {
        schemaVersion: 1,
        capturedAt: new Date().toISOString(),
        gflowVersion,
        gflowExitCode: exitCode,
        canvas: { width: 1080, height: 1920, fps: 30 },
        terminalWindow,
        browserWindow,
        captureMethod: "OBS window_capture/WGC only; no display capture",
        privacyCrop: { left: 430, top: 80, right: 430, bottom: 0 },
        obsVersion: version.obsVersion,
        masterPath,
        masterBytes: statSync(masterPath).size,
        masterSha256: sha256File(masterPath),
        generatedArtifacts,
      },
      null,
      2,
    ),
    "utf8",
  );
  console.log(`[capture] saved ${masterPath}`);
  process.exitCode = exitCode;
} finally {
  if (recording) {
    try {
      const stopped = await obs.call("StopRecord");
      actualMasterPath = stopped.outputPath;
      console.error(`[capture] emergency stop saved by OBS at ${actualMasterPath}`);
    } catch (error) {
      console.error(`[capture] emergency stop failed: ${(error as Error).message}`);
    }
  }
  await obs.disconnect().catch(() => undefined);
}
