import { describe, it, expect, afterAll } from "vitest";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { mkdtempSync, statSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TITLE_END } from "../../src/remotion/v0115/timing";

const REPO_ROOT = join(__dirname, "..", "..");
const cleanup: string[] = [];

afterAll(() => {
  for (const dir of cleanup) rmSync(dir, { recursive: true, force: true });
});

describe("v0115 announcement render smoke", () => {
  it(
    "renders both cuts across the title card's hand-over to the diagram, with narration",
    async () => {
      const outDir = mkdtempSync(join(tmpdir(), "v0115-smoke-"));
      cleanup.push(outDir);
      const serveUrl = await bundle({
        entryPoint: join(REPO_ROOT, "src", "remotion", "index.ts"),
      });
      const from = TITLE_END - 12;
      for (const id of ["V0115Announcement", "V0115AnnouncementVertical"]) {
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
