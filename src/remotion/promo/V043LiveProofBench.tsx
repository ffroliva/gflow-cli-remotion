import { Video } from "@remotion/media";
import type { FC } from "react";
import { AbsoluteFill, staticFile } from "remotion";

import type { V043LiveProofProps } from "./v043ProofConfig";

const MONO = '"Cascadia Code", "JetBrains Mono", Consolas, monospace';

export const V043LiveProofBench: FC<V043LiveProofProps> = ({
  liveCapture,
  sourceStartFrame,
  playbackRate,
}) => (
  <AbsoluteFill style={{ backgroundColor: "#050605" }}>
    <Video
      src={staticFile(liveCapture)}
      trimBefore={sourceStartFrame}
      playbackRate={playbackRate}
      muted
      style={{ width: "100%", height: "100%", objectFit: "contain" }}
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: "9%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderTop: "1px solid rgba(244,181,95,.35)",
        background: "rgba(5,6,5,.96)",
        color: "#e8c793",
        fontFamily: MONO,
        fontSize: 24,
        letterSpacing: 1.8,
        textTransform: "uppercase",
      }}
    >
      live e2e · gflow 0.43.0 · obs window capture · {playbackRate.toFixed(1)}×
    </div>
  </AbsoluteFill>
);
