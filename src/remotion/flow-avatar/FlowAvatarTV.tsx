// "gflow TV": broadcast-style overlay on the Avalyn teaser (three gflow r2v takes,
// assembled by `gflow video assemble`). The source audio is played untouched, so the
// lip sync measured on the cut carries over; only graphics are added on top.

import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { F } from "../explainer/theme";
import { CAMS, CUES, CUT_FRAMES, END_FRAMES, FPS, LOWER_THIRD, TICKER, s } from "./timing";

export const TOTAL_FRAMES = CUT_FRAMES + END_FRAMES;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const RED = "#e5243b";
const ACCENT = "#bd85fb";
const INK = "rgba(14,10,22,0.82)";

const fade = (frame: number, from: number, to: number, len = 6) =>
  interpolate(frame, [from, from + len, to - len, to], [0, 1, 1, 0], clamp);

const Bug: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin((frame / FPS) * Math.PI));
  return (
    <div style={{ position: "absolute", top: 44, right: 52, display: "flex", gap: 14, alignItems: "center", opacity: interpolate(frame, [0, 12], [0, 1], clamp) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, background: RED, color: "white", fontFamily: F.sans, fontWeight: 700, fontSize: 22, letterSpacing: 2, padding: "6px 14px", borderRadius: 6 }}>
        <span style={{ width: 12, height: 12, borderRadius: 99, background: "white", opacity: pulse }} />
        LIVE
      </div>
      <div style={{ fontFamily: F.sans, fontWeight: 700, fontSize: 34, color: "white", textShadow: "0 2px 12px rgba(0,0,0,.6)" }}>
        gflow<span style={{ color: ACCENT }}>TV</span>
      </div>
    </div>
  );
};

const Cam: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = CAMS.find((c) => frame >= c.from && frame < c.to);
  if (!cam) return null;
  return (
    <div style={{ position: "absolute", top: 50, left: 56, fontFamily: F.mono, fontSize: 22, color: "white", letterSpacing: 2, opacity: 0.85 * fade(frame, cam.from, cam.to, 4), textShadow: "0 2px 8px rgba(0,0,0,.7)" }}>
      {cam.label}
    </div>
  );
};

const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 18 } });
  const out = interpolate(frame, [s(1.25), s(1.6)], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "flex-start", paddingLeft: 120, opacity: out, background: "linear-gradient(90deg, rgba(10,7,16,.78) 0%, rgba(10,7,16,.45) 40%, transparent 62%)" }}>
      <div style={{ fontFamily: F.mono, fontSize: 26, color: ACCENT, letterSpacing: 6, transform: `translateY(${(1 - pop) * 30}px)`, opacity: pop }}>
        MADE WITH GFLOW-CLI
      </div>
      <div style={{ fontFamily: F.serif, fontSize: 150, color: "white", lineHeight: 1, textShadow: "0 6px 40px rgba(0,0,0,.6)", transform: `translateY(${(1 - pop) * 50}px)`, opacity: pop }}>
        Meet Avalyn
      </div>
    </AbsoluteFill>
  );
};

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const { from, to } = LOWER_THIRD;
  if (frame < from || frame >= to) return null;
  const inP = interpolate(frame, [from, from + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const outP = interpolate(frame, [to - 8, to], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 96, bottom: 250, opacity: outP, transform: `translateX(${(1 - inP) * -60}px)` }}>
      <div style={{ display: "flex", alignItems: "stretch" }}>
        <div style={{ width: 10, background: ACCENT, transform: `scaleY(${inP})` }} />
        <div style={{ background: INK, padding: "14px 28px", clipPath: `inset(0 ${(1 - inP) * 100}% 0 0)` }}>
          <div style={{ fontFamily: F.sans, fontWeight: 700, fontSize: 44, color: "white", letterSpacing: 1 }}>AVALYN</div>
          <div style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 26, color: "#d8ccec" }}>Google Flow avatar · generated with gflow-cli</div>
        </div>
      </div>
    </div>
  );
};

// One caption phrase at a time; words light up across the phrase's measured speech span.
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = CUES.find((c) => frame >= c.from && frame < c.to + s(0.35));
  if (!cue) return null;
  const words = cue.text.split(" ");
  const per = (cue.to - cue.from) / words.length;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 120 }}>
      <div style={{ background: INK, borderRadius: 14, padding: "12px 30px", fontFamily: F.sans, fontWeight: 700, fontSize: 52, display: "flex", gap: 16 }}>
        {words.map((w, i) => (
          <span key={i} style={{ color: frame >= cue.from + i * per ? "white" : "rgba(255,255,255,.38)" }}>{w}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Ticker: React.FC = () => {
  const frame = useCurrentFrame();
  const item = TICKER.join("   •   ") + "   •   ";
  const x = -(frame * 4) % 2400;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 64, display: "flex", background: "rgba(10,7,16,.92)", borderTop: `3px solid ${ACCENT}`, opacity: interpolate(frame, [s(1.4), s(1.9)], [0, 1], clamp) }}>
      <div style={{ zIndex: 1, background: ACCENT, color: "#17111f", fontFamily: F.sans, fontWeight: 700, fontSize: 26, padding: "0 26px", display: "flex", alignItems: "center", letterSpacing: 2 }}>
        GFLOW-CLI
      </div>
      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", whiteSpace: "nowrap", top: 14, transform: `translateX(${x}px)`, fontFamily: F.mono, fontSize: 28, color: "white" }}>
          {item.repeat(4)}
        </div>
      </div>
    </div>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 20 } });
  return (
    <AbsoluteFill style={{ background: `rgba(10,7,16,${0.78 * p})`, justifyContent: "center", alignItems: "center", gap: 26 }}>
      <div style={{ fontFamily: F.sans, fontWeight: 700, fontSize: 120, color: "white", opacity: p, transform: `scale(${0.92 + 0.08 * p})` }}>
        gflow<span style={{ color: ACCENT }}>-cli</span>
      </div>
      <div style={{ fontFamily: F.mono, fontSize: 40, color: "white", background: "rgba(189,133,251,.18)", border: `2px solid ${ACCENT}`, borderRadius: 12, padding: "12px 30px", opacity: interpolate(frame, [8, 18], [0, 1], clamp) }}>
        $ pip install gflow-cli
      </div>
      <div style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 34, color: "#d8ccec", opacity: interpolate(frame, [16, 26], [0, 1], clamp) }}>
        Skip the UI. Talk to your agent.
      </div>
    </AbsoluteFill>
  );
};

export const FlowAvatarTV: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Sequence durationInFrames={CUT_FRAMES}>
      <OffthreadVideo src={staticFile("flow-avatar/cut.mp4")} style={{ width: "100%", height: "100%" }} />
    </Sequence>
    <Sequence from={CUT_FRAMES}>
      {/* the cut's last frame held under the end card; the cut's audio has already ended */}
      <Img src={staticFile("flow-avatar/last.png")} style={{ width: "100%", height: "100%" }} />
    </Sequence>
    <Sequence durationInFrames={CUT_FRAMES} layout="none">
      <Cam />
      <ColdOpen />
      <LowerThird />
      <Captions />
      <Ticker />
    </Sequence>
    <Bug />
    <Sequence from={CUT_FRAMES}>
      <EndCard />
    </Sequence>
  </AbsoluteFill>
);
