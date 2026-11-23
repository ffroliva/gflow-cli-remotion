/**
 * gflow-cli intro Short — 9:16, 1080×1920, 30 fps, 31.7 s (952 frames).
 *
 * Split screen: the top half is the explainer (the subject), the bottom half is
 * the presenter (ownership). One scene per presenter line; the caption on the
 * seam is the spoken line, so the video also reads with the sound off.
 *
 *   1  hook   — "Pro / Ultra + Flow": a Flow window fills tile by tile; "still clicking"
 *   2  agent  — one sentence to the agent, the gflow tool call, the real image it made
 *   3  lanes  — gflow is a CLI and an MCP server; works with …
 *   4  cta    — install command, repo, not-affiliated line
 *
 * Presenter media (`avatarSrc`) and the result image (`resultSrc`) are passed
 * as paths under the render's public dir. They are never committed: they are
 * staged into `public/private/` (git-excluded) before a render.
 */
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";

const { fontFamily: interFace } = loadInter("normal", {
  weights: ["400", "600", "800"],
  subsets: ["latin"],
});
const { fontFamily: monoFace } = loadJetBrains("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});
export const sans = `${interFace}, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
export const mono = `${monoFace}, ui-monospace, "Cascadia Code", Consolas, monospace`;

export const c = {
  bg: "#0d1117",
  panel: "#161b22",
  border: "#30363d",
  fg: "#e6edf3",
  dim: "#7d8590",
  accent: "#00e5a0",
  warn: "#f0b429",
} as const;

export const GFLOW_INTRO_SHORT_SIZE = { width: 1080, height: 1920 } as const;
export const HALF = GFLOW_INTRO_SHORT_SIZE.height / 2;

/**
 * One scene per presenter line. Each presenter clip is one 8 s Veo shot (7.93 s
 * on disk = 238 frames), so the caption is the spoken line and changes exactly
 * when the speaker does.
 */
export const SCENES = [
  {
    id: "hook",
    frames: 238,
    caption: "If you pay for Google AI Pro or Ultra and you use Flow, you're still clicking.",
  },
  {
    id: "agent",
    frames: 238,
    caption: "gflow-cli drives Flow for you. Your AI agent asks, and gflow makes the images and videos.",
  },
  {
    id: "lanes",
    frames: 238,
    caption: "It's a command-line tool and an MCP server, so Claude Code, Codex or Cursor can use it.",
  },
  {
    id: "cta",
    frames: 238,
    caption: "It's free and open source. The link is below. Just ask your agent to install it.",
  },
] as const;

export const GFLOW_INTRO_SHORT_DURATION = SCENES.reduce((n, s) => n + s.frames, 0); // 952

/** Start frame of every scene, in order. */
export function sceneStarts(): number[] {
  const starts: number[] = [];
  let at = 0;
  for (const s of SCENES) {
    starts.push(at);
    at += s.frames;
  }
  return starts;
}

/** The caption on screen at `frame` (the last scene's caption past the end). */
export function captionAt(frame: number): string {
  const starts = sceneStarts();
  for (let i = SCENES.length - 1; i >= 0; i--) {
    if (frame >= starts[i]) return SCENES[i].caption;
  }
  return SCENES[0].caption;
}

export const gflowIntroShortSchema = z.object({
  /** Path under the public dir; .mp4/.webm plays as video, anything else as a still. */
  avatarSrc: z.string().optional(),
  /** A real image gflow produced, shown as the agent's result (path under the public dir). */
  resultSrc: z.string().optional(),
});
type Props = z.infer<typeof gflowIntroShortSchema>;

// ---------------------------------------------------------------------------
// Small building blocks
// ---------------------------------------------------------------------------

export const fadeIn = (frame: number, start = 0, len = 10) =>
  interpolate(frame, [start, start + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Characters of `text` visible after `frame` frames at `cps` characters per second. */
export function typed(text: string, frame: number, fps: number, cps = 28): string {
  const n = Math.max(0, Math.floor((frame / fps) * cps));
  return text.slice(0, n);
}

export const Window: React.FC<{ title: string; children: React.ReactNode; width?: number }> = ({
  title,
  children,
  width = 920,
}) => (
  <div
    style={{
      width,
      background: c.panel,
      border: `2px solid ${c.border}`,
      borderRadius: 18,
      overflow: "hidden",
      boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "14px 20px",
        borderBottom: `2px solid ${c.border}`,
      }}
    >
      {["#ff5f56", "#ffbd2e", "#27c93f"].map((col) => (
        <div key={col} style={{ width: 16, height: 16, borderRadius: 8, background: col }} />
      ))}
      <div style={{ marginLeft: 16, color: c.dim, fontFamily: mono, fontSize: 24 }}>{title}</div>
    </div>
    <div style={{ padding: 28 }}>{children}</div>
  </div>
);

export const Centered: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>{children}</AbsoluteFill>
);

// ---------------------------------------------------------------------------
// Scenes (each renders inside the top half: 1080 × 960)
// ---------------------------------------------------------------------------

/** Hook: the title lands, then a Flow window slowly fills, one tile per round of clicks. */
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const title = spring({ frame, fps, config: { damping: 18 } });
  const windowIn = spring({ frame: frame - 45, fps, config: { damping: 20 } });
  const filled = Math.max(0, Math.min(6, Math.floor((frame - 70) / 22) + 1));
  const stamp = spring({ frame: frame - 190, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 70 }}>
      <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 70, color: c.fg, opacity: title, transform: `translateY(${(1 - title) * 20}px)` }}>
        Google AI <span style={{ color: c.accent }}>Pro</span> / <span style={{ color: c.accent }}>Ultra</span> + Flow
      </div>
      <div style={{ marginTop: 50, opacity: windowIn, transform: `translateY(${(1 - windowIn) * 40}px) scale(${0.96 + 0.04 * windowIn})` }}>
        <Window title="flow.google.com" width={860}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                style={{
                  height: 140,
                  borderRadius: 10,
                  background: i < filled ? "#22303c" : "#1c2128",
                  border: `2px solid ${i < filled ? c.border : "#21262d"}`,
                  opacity: i < filled ? 1 : 0.5,
                }}
              />
            ))}
          </div>
          <div style={{ marginTop: 18, fontFamily: sans, fontSize: 28, color: c.dim }}>
            prompt · model · settings · generate · download · repeat
          </div>
        </Window>
      </div>
      <div
        style={{
          position: "absolute",
          top: 420,
          fontFamily: sans,
          fontWeight: 800,
          fontSize: 76,
          color: c.warn,
          border: `6px solid ${c.warn}`,
          borderRadius: 16,
          padding: "6px 28px",
          background: "rgba(13,17,23,0.85)",
          opacity: stamp,
          transform: `rotate(-6deg) scale(${1.4 - 0.4 * stamp})`,
        }}
      >
        still clicking
      </div>
    </AbsoluteFill>
  );
};

const AGENT_LINES = [
  { text: "> make me a presenter portrait on grey", color: c.fg },
  { text: "  ⏺ gflow · image i2i --model nano-pro", color: c.accent },
  { text: "  ✓ saved portrait.jpg", color: c.accent },
];

/** Agent: one sentence in, a tool call, and the real image gflow produced lands beside it. */
const Agent: React.FC<{ resultSrc?: string }> = ({ resultSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let budget = frame;
  const result = spring({ frame: frame - 140, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 60 }}>
      <Window title="claude code" width={960}>
        <div style={{ fontFamily: mono, fontSize: 32, lineHeight: 1.7, minHeight: 170 }}>
          {AGENT_LINES.map((line) => {
            const shown = typed(line.text, budget, fps, 40);
            budget = Math.max(0, budget - Math.ceil((line.text.length / 40) * fps) - 10);
            return (
              <div key={line.text} style={{ color: line.color, whiteSpace: "pre" }}>
                {shown}
              </div>
            );
          })}
        </div>
      </Window>
      {resultSrc ? (
        <div
          style={{
            marginTop: 30,
            width: 640,
            borderRadius: 16,
            overflow: "hidden",
            border: `3px solid ${c.accent}`,
            boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
            opacity: result,
            transform: `translateY(${(1 - result) * 60}px) scale(${0.9 + 0.1 * result})`,
          }}
        >
          <Img src={staticFile(resultSrc)} style={{ width: "100%", display: "block" }} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const HARNESSES = ["Claude Code", "Codex", "Cursor", "VS Code", "any MCP client"];

const Lanes: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Centered>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 110, color: c.accent, opacity: fadeIn(frame) }}>
          gflow
        </div>
        <div style={{ display: "flex", gap: 40, justifyContent: "center", marginTop: 26 }}>
          {["CLI", "MCP server"].map((label, i) => (
            <div
              key={label}
              style={{
                fontFamily: sans,
                fontWeight: 800,
                fontSize: 46,
                color: c.fg,
                padding: "16px 34px",
                border: `3px solid ${c.accent}`,
                borderRadius: 999,
                opacity: fadeIn(frame, 15 + i * 12),
              }}
            >
              {label}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center", marginTop: 56, maxWidth: 940 }}>
          {HARNESSES.map((h, i) => {
            const s = spring({ frame: frame - 60 - i * 10, fps, config: { damping: 16 } });
            return (
              <div
                key={h}
                style={{
                  fontFamily: sans,
                  fontWeight: 600,
                  fontSize: 36,
                  color: c.fg,
                  background: c.panel,
                  border: `2px solid ${c.border}`,
                  borderRadius: 14,
                  padding: "12px 24px",
                  opacity: s,
                  transform: `translateY(${(1 - s) * 30}px)`,
                }}
              >
                {h}
              </div>
            );
          })}
        </div>
      </div>
    </Centered>
  );
};

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Centered>
      <div style={{ textAlign: "center", opacity: fadeIn(frame) }}>
        <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 52, color: c.accent, background: c.panel, border: `2px solid ${c.border}`, borderRadius: 16, padding: "22px 36px" }}>
          uv tool install gflow-cli
        </div>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 40, color: c.fg, marginTop: 34 }}>
          github.com/ffroliva/gflow-cli
        </div>
        <div style={{ fontFamily: sans, fontSize: 28, color: c.dim, marginTop: 30 }}>
          Independent open-source project · not affiliated with Google
        </div>
      </div>
    </Centered>
  );
};

const SCENE_COMPONENTS: Record<(typeof SCENES)[number]["id"], React.FC<{ resultSrc?: string }>> = {
  hook: Hook,
  agent: Agent,
  lanes: Lanes,
  cta: Cta,
};

// ---------------------------------------------------------------------------
// Presenter half and caption band
// ---------------------------------------------------------------------------

const isVideo = (src: string) => /\.(mp4|webm|mov)$/i.test(src);

export const Presenter: React.FC<{ src?: string; duration?: number }> = ({
  src,
  duration = GFLOW_INTRO_SHORT_DURATION,
}) => {
  const frame = useCurrentFrame();
  // A still gets a slow push-in so it is not dead; a talking clip already moves.
  const scale = src && isVideo(src) ? 1 : interpolate(frame, [0, duration], [1.0, 1.06]);
  const media: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "50% 30%",
    transform: `scale(${scale})`,
  };
  return (
    <AbsoluteFill style={{ top: HALF, height: HALF, overflow: "hidden", background: "#1c2128" }}>
      {src ? (
        isVideo(src) ? (
          <OffthreadVideo src={staticFile(src)} style={media} />
        ) : (
          <Img src={staticFile(src)} style={media} />
        )
      ) : (
        <Centered>
          <div style={{ fontFamily: sans, fontSize: 40, color: c.dim }}>presenter</div>
        </Centered>
      )}
      <div
        style={{
          position: "absolute",
          left: 28,
          bottom: 28,
          fontFamily: sans,
          fontSize: 24,
          color: "#ffffffcc",
          background: "#00000066",
          borderRadius: 8,
          padding: "6px 12px",
        }}
      >
        AI avatar
      </div>
    </AbsoluteFill>
  );
};

export const CaptionBand: React.FC<{ text: string }> = ({ text }) => (
  
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: HALF - 110,
        textAlign: "center",
        fontFamily: sans,
        fontWeight: 800,
        fontSize: 38,
        lineHeight: 1.2,
        color: "#ffffff",
        background: "rgba(13,17,23,0.88)",
        border: `2px solid ${c.border}`,
        borderRadius: 18,
        padding: "22px 28px",
      }}
    >
      {text}
    </div>
);

export const GflowIntroShort: React.FC<Props> = ({ avatarSrc, resultSrc }) => {
  const frame = useCurrentFrame();
  const starts = sceneStarts();
  return (
    <AbsoluteFill style={{ background: c.bg }}>
      <AbsoluteFill style={{ height: HALF, overflow: "hidden" }}>
        {SCENES.map((s, i) => {
          const Scene = SCENE_COMPONENTS[s.id];
          return (
            <Sequence key={s.id} from={starts[i]} durationInFrames={s.frames} layout="none">
              <AbsoluteFill style={{ height: HALF }}>
                <Scene resultSrc={resultSrc} />
              </AbsoluteFill>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Presenter src={avatarSrc} />
      <CaptionBand text={captionAt(frame)} />
    </AbsoluteFill>
  );
};
