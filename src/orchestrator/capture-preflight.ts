import { z } from "zod";

import type { FrameAssessment } from "./frame-validation";

export const capturePreflightSchema = z.object({
  schemaVersion: z.literal(1),
  profile: z.string().regex(/^promo-[A-Za-z0-9_-]+$/),
  passedAt: z.string().datetime(),
  screenshotPath: z.string().min(1),
  screenshotSha256: z.string().regex(/^[A-F0-9]{64}$/),
  assessment: z.object({
    visible: z.literal(true),
    mean: z.number(),
    standardDeviation: z.number(),
    range: z.number(),
    brightRatio: z.number(),
    reason: z.string(),
  }),
});

export type CapturePreflight = z.infer<typeof capturePreflightSchema>;

export function assertFreshCapturePreflight(
  input: unknown,
  expectedProfile: string,
  nowMs = Date.now(),
): CapturePreflight {
  const report = capturePreflightSchema.parse(input);
  if (report.profile !== expectedProfile) {
    throw new Error(`capture preflight profile mismatch: ${report.profile} != ${expectedProfile}`);
  }
  const ageMs = nowMs - Date.parse(report.passedAt);
  if (ageMs < 0 || ageMs > 15 * 60 * 1000) {
    throw new Error("capture preflight is older than 15 minutes or has a future timestamp");
  }
  return report;
}

export function passingAssessment(
  assessment: FrameAssessment,
): FrameAssessment & { visible: true } {
  if (!assessment.visible) {
    throw new Error("cannot write a passing report for an invisible frame");
  }
  return { ...assessment, visible: true };
}
