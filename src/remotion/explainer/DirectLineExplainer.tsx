import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { evolvePath } from "@remotion/paths";
import { z } from "zod";
import { C, F } from "./theme";
import { CUES, at, beatStart, captions } from "./timing";
import {
  ARROWS,
  ELEMENTS,
  STOPS,
  type Arrow,
  type El,
  type Orientation,
  type Rect,
  type Side,
} from "./scene";

export const directLineSchema = z.object({
  orientation: z.enum(["landscape", "portrait"]),
  audio: z.boolean(),
});
type Props = z.infer<typeof directLineSchema>;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.65, 0, 0.35, 1);

const rectOf = (id: string, o: Orientation): Rect => {
  const el = ELEMENTS.find((e) => e.id === id);
  if (!el) throw new Error(`no element ${id}`);
  return o === "landscape" ? el.r.l : el.r.p;
};

// ---- camera -------------------------------------------------------------

const camera = (frame: number, o: Orientation, W: number, H: number) => {
  const view = (s: (typeof STOPS)[number]) => {
    if (typeof s.view === "string") {
      const r = rectOf(s.view, o);
      const p = (s.pad ?? 100) * (o === "portrait" ? 0.4 : 1); // portrait boxes already fill the width
      return { x: r.x - p, y: r.y - p, w: r.w + 2 * p, h: r.h + 2 * p };
    }
    return o === "landscape" ? s.view.l : s.view.p;
  };
  const toCam = (r: Rect) => ({
    cx: r.x + r.w / 2,
    cy: r.y + r.h / 2,
    z: Math.log(Math.min(W / r.w, H / r.h, 1.35)),
  });
  let cam = toCam(view(STOPS[0]!));
  for (const s of STOPS.slice(1)) {
    const t = interpolate(frame, [s.at, s.at + 22], [0, 1], { ...clamp, easing: ease });
    if (t <= 0) break;
    const next = toCam(view(s));
    cam = {
      cx: cam.cx + (next.cx - cam.cx) * t,
      cy: cam.cy + (next.cy - cam.cy) * t,
      z: cam.z + (next.z - cam.z) * t,
    };
  }
  const z = Math.exp(cam.z);
  return `translate(${W / 2}px, ${H / 2}px) scale(${z}) translate(${-cam.cx}px, ${-cam.cy}px)`;
};

// ---- appearance ---------------------------------------------------------

const useLife = (inAt: number, out?: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - inAt, fps, config: { damping: 14, mass: 0.6 } });
  const gone = out === undefined ? 0 : interpolate(frame, [out, out + 12], [0, 1], clamp);
  return {
    visible: frame >= inAt && gone < 1,
    opacity: Math.min(1, pop * 1.4) * (1 - gone),
    scale: (0.86 + 0.14 * pop) * (1 - 0.25 * gone),
    lift: (1 - pop) * 24,
  };
};

const Placed: React.FC<{ r: Rect; el: El; children: React.ReactNode; rotate?: number }> = ({
  r,
  el,
  children,
  rotate = 0,
}) => {
  const life = useLife(el.in, el.out);
  if (!life.visible) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        opacity: life.opacity,
        transform: `translateY(${life.lift}px) scale(${life.scale}) rotate(${rotate}deg)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}
    </div>
  );
};

const Item: React.FC<{ el: El; o: Orientation }> = ({ el, o }) => {
  const frame = useCurrentFrame();
  const r = o === "landscape" ? el.r.l : el.r.p;
  const card = (bg: string, dashed = false): React.CSSProperties => ({
    width: "100%",
    height: "100%",
    background: bg,
    border: `5px ${dashed ? "dashed" : "solid"} ${C.ink}`,
    borderRadius: 22,
    boxShadow: dashed ? "none" : `9px 9px 0 ${C.ink}`,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: "0 24px",
    textAlign: "center",
  });
  switch (el.kind) {
    case "box":
      return (
        <Placed r={r} el={el}>
          <div
            style={{
              ...card(
                el.tone === "accent" || (el.hot && frame >= el.hot[0] && frame < el.hot[1])
                  ? C.soft
                  : C.card,
                el.tone === "dashed",
              ),
            }}
          >
            <div style={{ fontFamily: F.sans, fontWeight: 700, fontSize: 42, lineHeight: 1.1, color: C.ink }}>
              {el.label}
            </div>
            {el.sub ? (
              <div style={{ fontFamily: F.mono, fontSize: 23, color: C.ink2 }}>{el.sub}</div>
            ) : null}
          </div>
        </Placed>
      );
    case "chip": {
      const bg = el.tone === "ok" ? C.okSoft : el.tone === "ink" ? C.ink : C.soft;
      const fg = el.tone === "ink" ? C.paper : el.tone === "ok" ? C.ok : C.ink;
      return (
        <Placed r={r} el={el}>
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 999,
              background: bg,
              border: `4px solid ${el.tone === "ok" ? C.ok : C.ink}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.sans,
              fontWeight: 600,
              fontSize: 31,
              color: fg,
            }}
          >
            {el.label}
          </div>
        </Placed>
      );
    }
    case "stamp": {
      const fg = el.tone === "ok" ? C.ok : C.bad;
      return (
        <Placed r={r} el={el} rotate={-7}>
          <div
            style={{
              padding: "10px 28px",
              border: `6px solid ${fg}`,
              borderRadius: 14,
              background: el.tone === "ok" ? C.okSoft : C.badSoft,
              color: fg,
              fontFamily: F.mono,
              fontSize: 40,
              letterSpacing: 4,
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {el.label}
          </div>
        </Placed>
      );
    }
    case "heading": {
      const [before, after] = el.text.split(el.accent);
      return (
        <Placed r={r} el={el}>
          <div
            style={{
              fontFamily: F.sans,
              fontWeight: 700,
              fontSize: 84,
              letterSpacing: -2,
              lineHeight: 1.05,
              color: C.ink,
              textAlign: "center",
            }}
          >
            {before}
            <span style={{ fontFamily: F.serif, fontStyle: "italic", fontWeight: 400, color: C.deep }}>
              {el.accent}
            </span>
            {after}
          </div>
        </Placed>
      );
    }
    case "note":
      return (
        <Placed r={r} el={el}>
          <div style={{ fontFamily: F.mono, fontSize: 24, color: C.ink2, textAlign: "center" }}>
            {el.text}
          </div>
        </Placed>
      );
  }
};

// ---- arrows -------------------------------------------------------------

const anchor = (r: Rect, s: Side) =>
  s === "l"
    ? { x: r.x, y: r.y + r.h / 2 }
    : s === "r"
      ? { x: r.x + r.w, y: r.y + r.h / 2 }
      : s === "t"
        ? { x: r.x + r.w / 2, y: r.y }
        : { x: r.x + r.w / 2, y: r.y + r.h };

export const route = (a: { x: number; y: number }, b: { x: number; y: number }, via: Arrow["via"]) => {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  switch (via) {
    case "h":
      return `M ${a.x} ${a.y} H ${b.x}`;
    case "v":
      return `M ${a.x} ${a.y} V ${b.y}`;
    case "hv":
      return `M ${a.x} ${a.y} H ${b.x} V ${b.y}`;
    case "vh":
      return `M ${a.x} ${a.y} V ${b.y} H ${b.x}`;
    case "hvh":
      return `M ${a.x} ${a.y} H ${mx} V ${b.y} H ${b.x}`;
    case "vhv":
      return `M ${a.x} ${a.y} V ${my} H ${b.x} V ${b.y}`;
  }
};

const Wire: React.FC<{ a: Arrow; o: Orientation }> = ({ a, o }) => {
  const frame = useCurrentFrame();
  const gap = 14; // keep the line off the card border
  const fr = rectOf(a.from, o);
  const tr = rectOf(a.to, o);
  const p0 = anchor(fr, a.fa);
  const p1 = anchor(tr, a.ta);
  const push = (p: { x: number; y: number }, s: Side, d: number) => ({
    x: p.x + (s === "l" ? -d : s === "r" ? d : 0),
    y: p.y + (s === "t" ? -d : s === "b" ? d : 0),
  });
  const start = push(p0, a.fa, gap);
  const end = push(p1, a.ta, gap + 6);
  const d = route(start, end, a.via);
  const t = interpolate(frame, [a.in, a.in + 18], [0, 1], { ...clamp, easing: ease });
  const gone = a.out === undefined ? 0 : interpolate(frame, [a.out, a.out + 12], [0, 1], clamp);
  if (t <= 0 || gone >= 1) return null;
  const { strokeDasharray, strokeDashoffset } = evolvePath(t, d);
  // arrowhead points into the target side
  const dir = { l: 0, r: 180, t: 90, b: -90 }[a.ta];
  return (
    <g opacity={1 - gone}>
      <path
        d={d}
        fill="none"
        stroke={C.ink}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={strokeDasharray}
        strokeDashoffset={strokeDashoffset}
      />
      <polygon
        points="-22,-14 0,0 -22,14"
        fill={C.ink}
        opacity={t > 0.92 ? 1 : 0}
        transform={`translate(${end.x + (a.ta === "l" ? 4 : a.ta === "r" ? -4 : 0)} ${end.y + (a.ta === "t" ? 4 : a.ta === "b" ? -4 : 0)}) rotate(${dir})`}
      />
    </g>
  );
};

// ---- screen-space layers ------------------------------------------------

const Backdrop: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 60% 55% at 78% 8%, rgba(189,133,251,0.36), rgba(189,133,251,0) 70%),
          radial-gradient(ellipse 55% 50% at 12% 92%, rgba(255,255,255,0.6), rgba(255,255,255,0) 70%)`,
      }}
    />
  </AbsoluteFill>
);

const Grain: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "multiply", pointerEvents: "none" }}>
    <svg width="100%" height="100%">
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);

const Captions: React.FC<{ o: Orientation }> = ({ o }) => {
  const frame = useCurrentFrame();
  const portrait = o === "portrait";
  const cap = captions(CUES, portrait ? 38 : 66).find((c) => frame >= c.from && frame < c.to);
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

export const DirectLineExplainer: React.FC<Props> = ({ orientation: o, audio }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const arrows = ARROWS.filter((a) => !a.only || a.only === o);
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: camera(frame, o, W, H) }}>
        <div
          style={{
            position: "absolute",
            left: -4000,
            top: -4000,
            width: 20000,
            height: 20000,
            backgroundImage: `radial-gradient(circle, rgba(23,17,31,0.2) 2px, transparent 2.6px)`,
            backgroundSize: "40px 40px",
          }}
        />
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
          {arrows.map((a, i) => (
            <Wire key={i} a={a} o={o} />
          ))}
        </svg>
        {ELEMENTS.map((el) => (
          <Item key={el.id} el={el} o={o} />
        ))}
      </AbsoluteFill>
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
};
