// The v0.115.0 announcement: a title card, the diagram beats and an end card,
// narrated, with captions burned in. The two cards are huashu-motion renders
// in public/v0115/ (scripts/v0115-cards.mts); the diagram reuses the explainer kit.

import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { z } from "zod";
import { C, F } from "../explainer/theme";
import { Backdrop, DiagramCanvas, Grain } from "../explainer/diagram";
import type { Orientation } from "../explainer/scene";
import { CUES, END_START, TITLE_END, TOTAL_FRAMES, at, captions } from "./timing";
import { ARROWS, ELEMENTS, STOPS } from "./scene";

export const v0115Schema = z.object({
  orientation: z.enum(["landscape", "portrait"]),
  audio: z.boolean(),
});
type Props = z.infer<typeof v0115Schema>;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FADE = 8; // frames of cross-fade between a card and the diagram

// the title card already reads "gflow v0.115.0 is out", so its line is not captioned on screen (the .srt keeps it)
const ON_SCREEN = CUES.filter((c) => c.id !== "a01");
const CAPTIONS = { landscape: captions(ON_SCREEN, 66), portrait: captions(ON_SCREEN, 38) };

const Captions: React.FC<{ o: Orientation }> = ({ o }) => {
  const frame = useCurrentFrame();
  const portrait = o === "portrait";
  const cap = CAPTIONS[o].find((c) => frame >= c.from && frame < c.to);
  if (!cap) return null;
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
    gflow-cli · v0.115.0
  </div>
);

/** A huashu-motion card, faded against the diagram at the edge it shares with it. */
const Card: React.FC<{ src: string; fadeIn: boolean; frames: number }> = ({ src, fadeIn, frames }) => {
  const frame = useCurrentFrame(); // local to the card's Sequence
  const opacity = fadeIn
    ? interpolate(frame, [0, FADE], [0, 1], clamp)
    : interpolate(frame, [frames - FADE, frames], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity }}>
      <OffthreadVideo src={staticFile(src)} muted />
    </AbsoluteFill>
  );
};

export const V0115Announcement: React.FC<Props> = ({ orientation: o, audio }) => (
  <AbsoluteFill>
    <Backdrop />
    <DiagramCanvas elements={ELEMENTS} arrows={ARROWS} stops={STOPS} o={o} />
    <Grain />
    {/* the tag gives way when the camera pushes into the highlights */}
    <Sequence from={TITLE_END} durationInFrames={at("a06") - TITLE_END} layout="none">
      <Tag o={o} />
    </Sequence>
    <Sequence durationInFrames={TITLE_END}>
      <Card src={`v0115/title-${o}.mp4`} fadeIn={false} frames={TITLE_END} />
    </Sequence>
    <Sequence from={END_START} durationInFrames={TOTAL_FRAMES - END_START}>
      <Card src={`v0115/end-${o}.mp4`} fadeIn frames={TOTAL_FRAMES - END_START} />
    </Sequence>
    <Captions o={o} />
    {audio
      ? CUES.map((c) => (
          <Sequence key={c.id} from={c.from} durationInFrames={c.frames + 6} layout="none">
            <Audio src={staticFile(`v0115/${c.id}.mp3`)} />
          </Sequence>
        ))
      : null}
  </AbsoluteFill>
);
