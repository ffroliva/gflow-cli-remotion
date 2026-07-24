import { z } from "zod";

import { V043_ASSETS } from "./v043LaunchConfig";

export const V043_PROOF_DURATION_FRAMES = 360;
export const V043_PROOF_PLAYBACK_RATE = 2.6;
export const V043_PROOF_BANDS = { terminal: 0.34, browser: 0.57, provenance: 0.09 } as const;

export const v043LiveProofSchema = z.object({
  liveCapture: z.string().default(V043_ASSETS.liveCapture),
  sourceStartFrame: z.number().int().nonnegative().default(0),
  playbackRate: z.number().min(1).max(4).default(V043_PROOF_PLAYBACK_RATE),
});

export type V043LiveProofProps = z.infer<typeof v043LiveProofSchema>;
