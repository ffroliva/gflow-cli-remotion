// The GitDiagram-style canvas shared by the explainer videos: boxes, chips,
// stamps and arrows that pop in on narrated words, with one camera travelling
// across them. Each video supplies its own elements, arrows and camera stops.

import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import { C, F } from "./theme";
import type { Arrow, El, Orientation, Rect, Side, Stop } from "./scene";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.65, 0, 0.35, 1);

// ---- camera -------------------------------------------------------------

export const camera = (stops: Stop[], frame: number, o: Orientation, W: number, H: number) => {
  const view = (s: Stop) => (o === "landscape" ? s.view.l : s.view.p);
  const toCam = (r: Rect) => ({
    cx: r.x + r.w / 2,
    cy: r.y + r.h / 2,
    z: Math.log(Math.min(W / r.w, H / r.h, 1.35)),
  });
  let cam = toCam(view(stops[0]!));
  for (const s of stops.slice(1)) {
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

const route = (a: { x: number; y: number }, b: { x: number; y: number }, via: Arrow["via"]) => {
  const mx = (a.x + b.x) / 2;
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
  }
};

const Wire: React.FC<{ a: Arrow; rectOf: (id: string) => Rect }> = ({ a, rectOf }) => {
  const frame = useCurrentFrame();
  const gap = 14; // keep the line off the card border
  const fr = rectOf(a.from);
  const tr = rectOf(a.to);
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

export const Backdrop: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 60% 55% at 78% 8%, rgba(189,133,251,0.36), rgba(189,133,251,0) 70%),
          radial-gradient(ellipse 55% 50% at 12% 92%, rgba(255,255,255,0.6), rgba(255,255,255,0) 70%)`,
      }}
    />
  </AbsoluteFill>
);

export const Grain: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "multiply", pointerEvents: "none" }}>
    <svg width="100%" height="100%">
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);

/** The dotted world with its arrows and elements, seen through the camera. */
export const DiagramCanvas: React.FC<{
  elements: El[];
  arrows: Arrow[];
  stops: Stop[];
  o: Orientation;
}> = ({ elements, arrows, stops, o }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const rectOf = (id: string): Rect => {
    const el = elements.find((e) => e.id === id);
    if (!el) throw new Error(`no element ${id}`);
    return o === "landscape" ? el.r.l : el.r.p;
  };
  return (
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: camera(stops, frame, o, W, H) }}>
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
        {arrows
          .filter((a) => !a.only || a.only === o)
          .map((a, i) => (
            <Wire key={i} a={a} rectOf={rectOf} />
          ))}
      </svg>
      {elements.map((el) => (
        <Item key={el.id} el={el} o={o} />
      ))}
    </AbsoluteFill>
  );
};
