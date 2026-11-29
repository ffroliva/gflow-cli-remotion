import { describe, it, expect, afterAll } from "vitest";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { mkdtempSync, statSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beatStart } from "../../src/remotion/explainer/timing";

const REPO_ROOT = join(__dirname, "..", "..");
const cleanup: string[] = [];

afterAll(() => {
  for (const dir of cleanup) rmSync(dir, { recursive: true, force: true });
});

describe("explainer render smoke", () => {
  it(
    "renders both cuts across a camera move, with narration from public/explainer",
    async () => {
      const outDir = mkdtempSync(join(tmpdir(), "explainer-smoke-"));
      cleanup.push(outDir);
      const serveUrl = await bundle({
        entryPoint: join(REPO_ROOT, "src", "remotion", "index.ts"),
      });
      const from = beatStart("now") - 10;
      for (const id of ["DirectLineExplainer", "DirectLineExplainerSocial"]) {
        const composition = await selectComposition({ serveUrl, id });
        const output = join(outDir, `${id}.mp4`);
        await renderMedia({
          composition,
          serveUrl,
          codec: "h264",
          outputLocation: output,
          frameRange: [from, from + 20],
          chromiumOptions: { gl: "swiftshader" },
        });
        expect(statSync(output).size).toBeGreaterThan(0);
      }
    },
    240_000,
  );
});
