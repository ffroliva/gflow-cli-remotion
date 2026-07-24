#!/usr/bin/env tsx
/** Record a real gflow terminal above its headed Flow Chrome window. */

import "dotenv/config";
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

import { assertFreshCapturePreflight } from "../src/orchestrator/capture-preflight";
import {
  type FrameAssessment,
  assessPngFrame,
  assertVisibleFrame,
} from "../src/orchestrator/frame-validation";
import { waitForStableSize } from "../src/orchestrator/obs";
import {
  buildCaptureNames,
  buildEvidenceSplitLayout,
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
    mode: { type: "string", default: "live" },
    profile: { type: "string" },
    "preflight-report": { type: "string" },
    "record-seconds": { type: "string", default: "8" },
  },
});

if (!values.out || !values["terminal-title"] || !values.profile || !values["preflight-report"]) {
  throw new Error("--out, --terminal-title, --profile and --preflight-report are required");
}
if (!process.env.OBS_WS_PASSWORD) {
  throw new Error("OBS_WS_PASSWORD is required");
}
const mode = values.mode;
if (mode !== "rehearsal" && mode !== "live") {
  throw new Error("--mode must be rehearsal or live");
}
const recordSeconds = Number(values["record-seconds"]);
if (!Number.isFinite(recordSeconds) || recordSeconds <= 0) {
  throw new Error("--record-seconds must be positive");
}

const outDir = resolve(values.out);
const terminalTitle = values["terminal-title"];
const terminalExe = values["terminal-exe"] ?? "WindowsTerminal.exe";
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

const preflight = assertFreshCapturePreflight(
  JSON.parse(readFileSync(resolve(values["preflight-report"]), "utf8")),
  values.profile,
);
const preflightPng = readFileSync(preflight.screenshotPath);
const preflightSha256 = createHash("sha256").update(preflightPng).digest("hex").toUpperCase();
if (preflightSha256 !== preflight.screenshotSha256) {
  throw new Error("capture preflight screenshot hash mismatch");
}
assertVisibleFrame(await assessPngFrame(preflightPng), "fresh zero-credit preflight screenshot");
console.log(`[capture] accepted preflight ${preflight.passedAt} for ${preflight.profile}`);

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

async function saveScreenshot(
  sourceName: string,
  fileName: string,
  width = 1080,
  height = 1920,
): Promise<Buffer> {
  const response = await obs.call("GetSourceScreenshot", {
    sourceName,
    imageFormat: "png",
    imageWidth: width,
    imageHeight: height,
    imageCompressionQuality: -1,
  });
  const decoded = decodeScreenshot(response.imageData);
  writeFileSync(join(outDir, fileName), decoded);
  return decoded;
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
    String(
      (item as { itemValue?: unknown; itemName?: unknown }).itemValue ??
        (item as { itemName?: unknown }).itemName ??
        "",
    ),
  );
}

const captureMethodBySource: Record<string, number> = {};

async function bindWindow(
  inputName: string,
  window: string,
): Promise<void> {
  // Prefer WGC (method 2). On this host WGC has produced fully black frames
  // for visible windows (2026-07-24); BitBlt+compatibility (method 0)
  // produced real pixels. Bind with WGC, verify pixels, fall back if black —
  // the non-black pixel gate, not the method, is the invariant.
  await obs.call("SetInputSettings", {
    inputName,
    inputSettings: {
      window,
      method: 2,
      priority: 1,
      cursor: false,
      client_area: false,
    },
    overlay: false,
  });
  captureMethodBySource[inputName] = 2;
  if (await sourceVisible(inputName, 3)) return;
  await obs.call("SetInputSettings", {
    inputName,
    inputSettings: { method: 0, compatibility: true },
    overlay: true,
  });
  captureMethodBySource[inputName] = 0;
  await sleep(750);
  if (await sourceVisible(inputName, 3)) {
    console.log(`[capture] ${inputName}: WGC frames were black; using BitBlt compatibility capture`);
  }
  // Still black? The assertVisibleFrame gates downstream fail the run.
}

async function sourceVisible(inputName: string, attempts: number): Promise<boolean> {
  for (let i = 0; i < attempts; i++) {
    await sleep(700);
    const response = await obs.call("GetSourceScreenshot", {
      sourceName: inputName,
      imageFormat: "png",
      imageWidth: 960,
      imageHeight: 540,
      imageCompressionQuality: -1,
    });
    if ((await assessPngFrame(decodeScreenshot(response.imageData))).visible) return true;
  }
  return false;
}

async function waitForFlowWindow(timeoutMs: number): Promise<string> {
  const started = Date.now();
  let lastValues: string[] = [];
  while (Date.now() - started < timeoutMs) {
    lastValues = await windowValues(browserSource);
    const match = pickWindow(lastValues, {
      exe: "chrome.exe",
      titleIncludes: "Flow",
    });
    if (match) return match;
    await sleep(1000);
  }
  throw new Error(
    `the headed Flow Chrome window did not appear within the preflight timeout; ` +
      `last enumeration: ${JSON.stringify(lastValues.filter((v) => v.toLowerCase().endsWith("chrome.exe")))}`,
  );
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

async function applyTopOnlyBrowserCrop(sourceName: string, topCrop = 210): Promise<void> {
  const filterSettings = {
    relative: true,
    left: 0,
    top: topCrop,
    right: 0,
    bottom: 0,
  };
  await obs.call("CreateSourceFilter", {
    sourceName,
    filterName: "gflow-live-v043-privacy-crop",
    filterKind: "crop_filter",
    filterSettings,
  }).catch(async () => {
    await obs.call("SetSourceFilterSettings", {
      sourceName,
      filterName: "gflow-live-v043-privacy-crop",
      filterSettings,
      overlay: false,
    });
  });
}

let recording = false;
let actualMasterPath = "";
let terminalWindow = "";
let browserWindow = "";

async function bindAndValidateBrowser(): Promise<FrameAssessment> {
  browserWindow = await waitForFlowWindow(60_000);
  await bindWindow(browserSource, browserWindow);
  await applyTopOnlyBrowserCrop(browserSource, 210);
  await sleep(1_500);
  // Assess the browser SOURCE itself — a composed-scene screenshot can pass
  // on terminal pixels alone while the browser band is black.
  const browserPng = await saveScreenshot(browserSource, "02-browser-bound.png", 1920, 870);
  const result = await assessPngFrame(browserPng);
  assertVisibleFrame(result, `${mode} Flow browser source`);
  console.log(`[capture] bound live browser window: ${browserWindow}`);
  return result;
}

try {
  await obs.connect("ws://127.0.0.1:4455", process.env.OBS_WS_PASSWORD, {
    rpcVersion: 1,
  });

  const priorStatus = await obs.call("GetRecordStatus");
  if (priorStatus.outputActive) {
    throw new Error("OBS is already recording; refusing to disturb the active output");
  }

  // Purge stale per-run scenes/inputs from earlier takes. Dozens of retained
  // window_capture inputs keep dead capture sessions alive, slow OBS down,
  // and were implicated in black-frame captures (2026-07-24).
  const staleInputs = (await obs.call("GetInputList")).inputs
    .map((input) => String((input as { inputName?: string }).inputName ?? ""))
    .filter((name) => name.startsWith("gflow-live-") && name !== terminalSource && name !== browserSource);
  for (const name of staleInputs) {
    await obs.call("RemoveInput", { inputName: name }).catch(() => undefined);
  }
  const staleScenes = (await obs.call("GetSceneList")).scenes
    .map((scene) => String((scene as { sceneName?: string }).sceneName ?? ""))
    .filter((name) => name.startsWith("gflow-live-") && name !== sceneName);
  for (const name of staleScenes) {
    await obs.call("RemoveScene", { sceneName: name }).catch(() => undefined);
  }
  if (staleInputs.length > 0 || staleScenes.length > 0) {
    console.log(`[capture] purged ${staleInputs.length} stale inputs and ${staleScenes.length} stale scenes`);
    await sleep(1_000);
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
  async function getOrCreateInput(sourceName: string): Promise<{ sceneItemId: number }> {
    try {
      const got = await obs.call("GetSceneItemId", { sceneName, sourceName });
      return { sceneItemId: got.sceneItemId };
    } catch {
      const created = await obs.call("CreateInput", {
        sceneName,
        inputName: sourceName,
        inputKind: "window_capture",
        inputSettings: { method: 2, cursor: false, client_area: false },
        sceneItemEnabled: true,
      });
      return { sceneItemId: created.sceneItemId };
    }
  }

  const terminalItem = await getOrCreateInput(terminalSource);
  const browserItem = await getOrCreateInput(browserSource);

  const layout = buildEvidenceSplitLayout({
    width: 1080,
    height: 1920,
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
      boundsType: "OBS_BOUNDS_SCALE_INNER",
    },
  });

  // Activate the scene BEFORE binding/validating sources: OBS does not
  // render sources in inactive scenes, so source screenshots taken earlier
  // are black and the method-fallback logic judges in the dark.
  await obs.call("SetCurrentProgramScene", { sceneName });
  await sleep(750);

  terminalWindow =
    pickWindow(await windowValues(terminalSource), {
      exe: terminalExe,
      titleIncludes: terminalTitle,
    }) ??
    pickWindow(await windowValues(terminalSource), {
      exe: "WindowsTerminal.exe",
      titleIncludes: terminalTitle,
    }) ??
    pickWindow(await windowValues(terminalSource), {
      exe: "powershell.exe",
      titleIncludes: terminalTitle,
    }) ?? "";
  if (!terminalWindow) {
    throw new Error(`no terminal window titled '${terminalTitle}' is open`);
  }
  console.log(`[capture] binding terminal window: ${terminalWindow}`);
  await bindWindow(terminalSource, terminalWindow);

  let browserAssessment: FrameAssessment | undefined;
  if (mode === "rehearsal") {
    browserAssessment = await bindAndValidateBrowser();
  }

  // Validate the terminal SOURCE, not just the composed scene: a scene
  // screenshot passes on browser pixels alone while the terminal band is
  // blank (the 110038 rehearsal failure mode).
  const terminalPng = await saveScreenshot(terminalSource, "01-terminal-preflight.png", 1920, 1080);
  assertVisibleFrame(await assessPngFrame(terminalPng), `${mode} terminal source`);

  await obs.call("StartRecord");
  recording = true;
  await waitForRecordingActive(10_000);

  if (mode === "rehearsal") {
    await sleep(recordSeconds * 1_000);
  } else {
    writeFileSync(gatePath, new Date().toISOString(), "utf8");
    console.log(`[capture] recording started; released ${basename(gatePath)}`);
    browserAssessment = await bindAndValidateBrowser();
    await waitForFile(donePath, maxMs);
    await sleep(6_000);
  }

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
    : mode === "rehearsal" ? 0 : 1;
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
        captureMethod: "OBS window_capture; WGC preferred, BitBlt-compat fallback under non-black pixel gate; no display capture",
        captureMethodBySource,
        privacyCrop: { left: 0, top: 210, right: 0, bottom: 0 },
        fitMode: "OBS_BOUNDS_SCALE_INNER",
        bands: { terminal: 0.34, browser: 0.57, provenance: 0.09 },
        preflightReport: resolve(values["preflight-report"]),
        browserAssessment,
        mode,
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
