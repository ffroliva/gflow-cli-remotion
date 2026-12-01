import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { z } from "zod";
import { C, F } from "./theme";
import { CUES, at, beatStart, captions } from "./timing";
import { ARROWS, ELEMENTS, STOPS, type Orientation } from "./scene";
import { Backdrop, DiagramCanvas, Grain } from "./diagram";

export const directLineSchema = z.object({
  orientation: z.enum(["landscape", "portrait"]),
  audio: z.boolean(),
});
type Props = z.infer<typeof directLineSchema>;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const CAPTIONS = { landscape: captions(CUES, 66), portrait: captions(CUES, 38) };

const Captions: React.FC<{ o: Orientation }> = ({ o }) => {
  const frame = useCurrentFrame();
  const portrait = o === "portrait";
  const cap = CAPTIONS[o].find((c) => frame >= c.from && frame < c.to);
  // the end card already shows the closing line in full
  if (!cap || frame >= beatStart("close") + 16) return null;
  return (
    <AbsoluteFill
      style={{
        justifyContent: portrait ? "flex-start" : "flex-end",
        alignItems: "center",
        paddingTop: portrait ? 1660 : 0,
        paddingBottom: portrait ? 0 : 54,
      }}
    >
      <div
        style={{
          maxWidth: portrait ? 940 : 1560,
          background: C.ink,
          color: C.card,
          fontFamily: F.sans,
          fontWeight: 600,
          fontSize: portrait ? 50 : 40,
          lineHeight: 1.25,
          padding: portrait ? "18px 30px" : "14px 30px",
          borderRadius: 16,
          textAlign: "center",
        }}
      >
        {cap.text}
      </div>
    </AbsoluteFill>
  );
};

const Tag: React.FC<{ o: Orientation }> = ({ o }) => (
  <div
    style={{
      position: "absolute",
      left: o === "portrait" ? 60 : 64,
      top: o === "portrait" ? 80 : 52,
      fontFamily: F.mono,
      fontSize: o === "portrait" ? 32 : 26,
      color: C.ink,
      background: C.card,
      border: `4px solid ${C.ink}`,
      borderRadius: 999,
      padding: "8px 22px",
    }}
  >
    gflow-cli · v0.108.0
  </div>
);

const EndCard: React.FC<{ o: Orientation }> = ({ o }) => {
  const frame = useCurrentFrame();
  const start = beatStart("close") + 16;
  const portrait = o === "portrait";
  const fade = interpolate(frame, [start, start + 14], [0, 1], clamp);
  const second = interpolate(frame, [at("l15", "Agents"), at("l15", "Agents") + 12], [0, 1], clamp);
  if (fade <= 0) return null;
  const big = portrait ? 104 : 120;
  return (
    <AbsoluteFill
      style={{
        background: `rgba(242,232,255,${0.92 * fade})`,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: portrait ? 36 : 30,
        textAlign: "center",
        padding: 60,
      }}
    >
      <div style={{ opacity: fade, fontFamily: F.sans, fontWeight: 700, fontSize: big, letterSpacing: -3, color: C.ink, lineHeight: 1.05 }}>
        The browser is for humans.
      </div>
      <div style={{ opacity: second, fontFamily: F.sans, fontWeight: 700, fontSize: big, letterSpacing: -3, color: C.ink, lineHeight: 1.05 }}>
        Agents are getting a{" "}
        <span style={{ fontFamily: F.serif, fontStyle: "italic", fontWeight: 400, color: C.deep }}>
          direct line.
        </span>
      </div>
      <div
        style={{
          opacity: second,
          marginTop: 30,
          display: "flex",
          flexDirection: portrait ? "column" : "row",
          gap: 24,
          alignItems: "center",
        }}
      >
        {["pip install gflow-cli", "github.com/ffroliva/gflow-cli"].map((t) => (
          <div
            key={t}
            style={{
              fontFamily: F.mono,
              fontSize: portrait ? 40 : 36,
              color: C.ink,
              background: C.card,
              border: `5px solid ${C.ink}`,
              boxShadow: `8px 8px 0 ${C.ink}`,
              borderRadius: 18,
              padding: "16px 30px",
            }}
          >
            {t}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---- composition --------------------------------------------------------

export const DirectLineExplainer: React.FC<Props> = ({ orientation: o, audio }) => (
  <AbsoluteFill>
    <Backdrop />
    <DiagramCanvas elements={ELEMENTS} arrows={ARROWS} stops={STOPS} o={o} />
    <Grain />
    <Tag o={o} />
    <EndCard o={o} />
    <Captions o={o} />
    {audio
      ? CUES.map((c) => (
          <Sequence key={c.id} from={c.from} durationInFrames={c.frames + 6} layout="none">
            <Audio src={staticFile(`explainer/${c.id}.mp3`)} />
          </Sequence>
        ))
      : null}
  </AbsoluteFill>
);
