/**
 * gflow-cli intro Short — 9:16, 1080×1920, 30 fps, 30.0 s (900 frames).
 *
 * Split screen: the top half is an animated explainer, the bottom half is the
 * presenter. A caption band on the seam carries every line, so the video reads
 * with the sound off.
 *
 * Six scenes:
 *   1  0.0– 4.0  hook — "Pay for Google AI Pro or Ultra and use Flow?"
 *   2  4.0– 9.0  the browser: every image is a round of clicks
 *   3  9.0–15.0  the agent: one sentence in a terminal
 *   4 15.0–21.0  gflow is a CLI and an MCP server; works with …
 *   5 21.0–26.0  your own Flow session in Chrome → file on disk
 *   6 26.0–30.0  CTA — install command, repo, not-affiliated line
 *
 * The presenter is passed in as `avatarSrc` (a still or a clip under the
 * render's public dir). It is never committed: presenter media lives outside
 * this repository and is staged into `public/private/` (git-excluded) before a
 * render. Without it, a neutral placeholder renders instead.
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
const sans = `${interFace}, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
const mono = `${monoFace}, ui-monospace, "Cascadia Code", Consolas, monospace`;

const c = {
  bg: "#0d1117",
  panel: "#161b22",
  border: "#30363d",
  fg: "#e6edf3",
  dim: "#7d8590",
  accent: "#00e5a0",
  warn: "#f0b429",
} as const;

export const GFLOW_INTRO_SHORT_SIZE = { width: 1080, height: 1920 } as const;
const HALF = GFLOW_INTRO_SHORT_SIZE.height / 2;

/** Scene lengths in frames at 30 fps. */
export const SCENES = [
  { id: "hook", frames: 120, caption: "Pay for Google AI Pro or Ultra and use Flow?" },
  { id: "browser", frames: 150, caption: "You're still clicking. One image at a time." },
  { id: "agent", frames: 180, caption: "gflow-cli lets your AI agent drive Flow for you." },
  {
    id: "lanes",
    frames: 180,
    caption: "A CLI and an MCP server. Works with your agent.",
  },
  { id: "run", frames: 150, caption: "Your own Flow, in Chrome. The file lands on disk." },
  { id: "cta", frames: 120, caption: "Open source. Install it in one line." },
] as const;

export const GFLOW_INTRO_SHORT_DURATION = SCENES.reduce((n, s) => n + s.frames, 0); // 900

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
});
type Props = z.infer<typeof gflowIntroShortSchema>;

// ---------------------------------------------------------------------------
// Small building blocks
// ---------------------------------------------------------------------------

const fadeIn = (frame: number, start = 0, len = 10) =>
  interpolate(frame, [start, start + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Characters of `text` visible after `frame` frames at `cps` characters per second. */
export function typed(text: string, frame: number, fps: number, cps = 28): string {
  const n = Math.max(0, Math.floor((frame / fps) * cps));
  return text.slice(0, n);
}

const Window: React.FC<{ title: string; children: React.ReactNode; width?: number }> = ({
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

const Centered: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>{children}</AbsoluteFill>
);

// ---------------------------------------------------------------------------
// Scenes (each renders inside the top half: 1080 × 960)
// ---------------------------------------------------------------------------

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14 } });
  return (
    <Centered>
      <div style={{ textAlign: "center", transform: `scale(${0.9 + 0.1 * pop})`, opacity: pop }}>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 84, color: c.fg, lineHeight: 1.1 }}>
          Google AI <span style={{ color: c.accent }}>Pro</span> or{" "}
          <span style={{ color: c.accent }}>Ultra</span>?
        </div>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 56, color: c.dim, marginTop: 24, opacity: fadeIn(frame, 30) }}>
          Using Google Flow?
        </div>
      </div>
    </Centered>
  );
};

const Browser: React.FC = () => {
  const frame = useCurrentFrame();
  const clicks = Math.min(5, Math.floor(frame / 24));
  const cursorX = interpolate(frame % 24, [0, 12, 24], [520, 700, 520]);
  const cursorY = interpolate(frame % 24, [0, 12, 24], [300, 420, 300]);
  return (
    <Centered>
      <div style={{ position: "relative" }}>
        <Window title="flow.google.com">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                style={{
                  height: 150,
                  borderRadius: 12,
                  background: i < clicks ? "#22303c" : "#1c2128",
                  border: `2px solid ${i < clicks ? c.accent : c.border}`,
                }}
              />
            ))}
          </div>
          <div style={{ marginTop: 22, fontFamily: sans, fontSize: 34, color: c.dim }}>
            prompt · settings · generate · download …
          </div>
        </Window>
        <div
          style={{
            position: "absolute",
            left: cursorX,
            top: cursorY,
            width: 0,
            height: 0,
            borderLeft: "22px solid transparent",
            borderRight: "22px solid transparent",
            borderBottom: `40px solid ${c.fg}`,
            transform: "rotate(-30deg)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -10,
            top: -40,
            fontFamily: sans,
            fontWeight: 800,
            fontSize: 64,
            color: c.warn,
          }}
        >
          × {clicks * 4} clicks
        </div>
      </div>
    </Centered>
  );
};

const AGENT_LINES = [
  { text: "$ claude", color: c.dim },
  { text: "> make a lighthouse image, 9:16", color: c.fg },
  { text: "  ⏺ gflow · image t2i --aspect 9:16", color: c.accent },
];

const Agent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let budget = frame;
  return (
    <Centered>
      <Window title="terminal">
        <div style={{ fontFamily: mono, fontSize: 36, lineHeight: 1.7, minHeight: 230 }}>
          {AGENT_LINES.map((line) => {
            const shown = typed(line.text, budget, fps, 34);
            budget = Math.max(0, budget - Math.ceil((line.text.length / 34) * fps) - 8);
            return (
              <div key={line.text} style={{ color: line.color, whiteSpace: "pre" }}>
                {shown}
              </div>
            );
          })}
        </div>
      </Window>
    </Centered>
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

const RUN_STEPS = ["Chrome opens your Flow", "Flow generates", "lighthouse.png saved"];

const Run: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Centered>
      <div style={{ display: "flex", flexDirection: "column", gap: 28, width: 900 }}>
        {RUN_STEPS.map((step, i) => {
          const o = fadeIn(frame, i * 40);
          const done = frame > i * 40 + 30;
          return (
            <div
              key={step}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                opacity: o,
                fontFamily: sans,
                fontWeight: 600,
                fontSize: 50,
                color: c.fg,
                background: c.panel,
                border: `2px solid ${done ? c.accent : c.border}`,
                borderRadius: 18,
                padding: "24px 32px",
              }}
            >
              <span style={{ color: done ? c.accent : c.dim, fontFamily: mono }}>{done ? "✓" : "…"}</span>
              {step}
            </div>
          );
        })}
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

const SCENE_COMPONENTS: Record<(typeof SCENES)[number]["id"], React.FC> = {
  hook: Hook,
  browser: Browser,
  agent: Agent,
  lanes: Lanes,
  run: Run,
  cta: Cta,
};

// ---------------------------------------------------------------------------
// Presenter half and caption band
// ---------------------------------------------------------------------------

const isVideo = (src: string) => /\.(mp4|webm|mov)$/i.test(src);

const Presenter: React.FC<{ src?: string }> = ({ src }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, GFLOW_INTRO_SHORT_DURATION], [1.0, 1.06]);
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

const CaptionBand: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: HALF - 70,
        textAlign: "center",
        fontFamily: sans,
        fontWeight: 800,
        fontSize: 46,
        lineHeight: 1.2,
        color: "#ffffff",
        background: "rgba(13,17,23,0.88)",
        border: `2px solid ${c.border}`,
        borderRadius: 18,
        padding: "22px 28px",
      }}
    >
      {captionAt(frame)}
    </div>
  );
};

export const GflowIntroShort: React.FC<Props> = ({ avatarSrc }) => {
  const starts = sceneStarts();
  return (
    <AbsoluteFill style={{ background: c.bg }}>
      <AbsoluteFill style={{ height: HALF, overflow: "hidden" }}>
        {SCENES.map((s, i) => {
          const Scene = SCENE_COMPONENTS[s.id];
          return (
            <Sequence key={s.id} from={starts[i]} durationInFrames={s.frames} layout="none">
              <AbsoluteFill style={{ height: HALF }}>
                <Scene />
              </AbsoluteFill>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Presenter src={avatarSrc} />
      <CaptionBand />
    </AbsoluteFill>
  );
};
