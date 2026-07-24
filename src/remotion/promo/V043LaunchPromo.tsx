import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  V043_ASSETS,
  V043_BEATS,
  V043_BEAT_STARTS,
  V043_CLAIMS,
  V043_FPS,
} from "./v043LaunchConfig";

const COLORS = {
  ink: "#070807",
  panel: "#11130f",
  panelWarm: "#17130e",
  paper: "#f4ebdc",
  amber: "#f4b55f",
  amberSoft: "#e8c793",
  cyan: "#79d9d2",
  muted: "#999c91",
  line: "rgba(244, 181, 95, 0.22)",
  success: "#9fe3a5",
} as const;

const SANS =
  'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const MONO =
  '"Cascadia Code", "JetBrains Mono", "SFMono-Regular", Consolas, monospace';

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const enter = (frame: number, start = 0, duration = 24) =>
  interpolate(frame, [start, start + duration], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

const sceneOpacity = (frame: number, duration: number) => {
  const fadeIn = enter(frame, 0, 15);
  const fadeOut = interpolate(frame, [duration - 12, duration], [1, 0], clamp);
  return Math.min(fadeIn, fadeOut);
};

const Background: React.FC<{ warm?: boolean }> = ({ warm = false }) => (
  <AbsoluteFill
    style={{
      background: warm
        ? `radial-gradient(circle at 78% 10%, #3a2918 0%, ${COLORS.ink} 42%), ${COLORS.ink}`
        : `radial-gradient(circle at 18% 0%, #172523 0%, ${COLORS.ink} 42%), ${COLORS.ink}`,
      overflow: "hidden",
    }}
  >
    <AbsoluteFill
      style={{
        opacity: 0.16,
        backgroundImage:
          "linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)",
        backgroundSize: "54px 54px",
        maskImage:
          "linear-gradient(to bottom, rgba(0,0,0,.95), rgba(0,0,0,.15) 72%, transparent)",
      }}
    />
  </AbsoluteFill>
);

const BrandBar: React.FC<{ section: string; dark?: boolean }> = ({
  section,
  dark = true,
}) => (
  <div
    style={{
      position: "absolute",
      top: 54,
      left: 58,
      right: 58,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      fontFamily: MONO,
      fontSize: 20,
      letterSpacing: 2.2,
      textTransform: "uppercase",
      color: dark ? COLORS.amberSoft : "#372719",
      zIndex: 20,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div
        style={{
          width: 12,
          height: 12,
          borderRadius: 99,
          background: dark ? COLORS.amber : "#9d552c",
          boxShadow: dark ? `0 0 24px ${COLORS.amber}` : "none",
        }}
      />
      gflow-cli
    </div>
    <div style={{ color: dark ? COLORS.muted : "#6c5b4f" }}>{section}</div>
  </div>
);

const Eyebrow: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = COLORS.cyan,
}) => (
  <div
    style={{
      color,
      fontFamily: MONO,
      fontSize: 22,
      fontWeight: 700,
      letterSpacing: 3,
      textTransform: "uppercase",
      marginBottom: 24,
    }}
  >
    {children}
  </div>
);

const WindowChrome: React.FC<{
  children: React.ReactNode;
  title: string;
  style?: React.CSSProperties;
  light?: boolean;
}> = ({ children, title, style, light = false }) => (
  <div
    style={{
      position: "relative",
      overflow: "hidden",
      borderRadius: 28,
      border: light ? "1px solid rgba(39, 29, 19, .16)" : `1px solid ${COLORS.line}`,
      background: light ? "#f0eadf" : COLORS.panel,
      boxShadow: light
        ? "0 28px 90px rgba(20, 13, 8, .22)"
        : "0 30px 100px rgba(0, 0, 0, .55)",
      ...style,
    }}
  >
    <div
      style={{
        height: 62,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "0 24px",
        borderBottom: light
          ? "1px solid rgba(39, 29, 19, .12)"
          : "1px solid rgba(255,255,255,.08)",
        color: light ? "#64584d" : COLORS.muted,
        fontFamily: MONO,
        fontSize: 16,
      }}
    >
      {["#f26b5f", "#e9b44c", "#65c466"].map((color) => (
        <div key={color} style={{ width: 12, height: 12, borderRadius: 20, background: color }} />
      ))}
      <div style={{ marginLeft: 12, opacity: 0.85 }}>{title}</div>
    </div>
    {children}
  </div>
);

const TerminalPanel: React.FC<{
  command: string;
  lines: readonly string[];
  badge: string;
  typeFrames?: number;
}> = ({ command, lines, badge, typeFrames = 82 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [10, typeFrames], [0, 1], clamp);
  const visible = command.slice(0, Math.floor(command.length * progress));
  const blink = Math.floor(frame / 12) % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        height: 768,
        padding: "122px 54px 42px",
        boxSizing: "border-box",
        background: "linear-gradient(150deg, #11140f, #080908)",
        borderBottom: `1px solid ${COLORS.line}`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 32,
          fontFamily: MONO,
          fontSize: 17,
          color: COLORS.muted,
        }}
      >
        <span>~/gflow/demo</span>
        <span
          style={{
            padding: "8px 13px",
            borderRadius: 99,
            color: COLORS.cyan,
            border: "1px solid rgba(121,217,210,.32)",
            background: "rgba(121,217,210,.08)",
          }}
        >
          {badge}
        </span>
      </div>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 27,
          lineHeight: 1.5,
          color: COLORS.paper,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          minHeight: 170,
        }}
      >
        <span style={{ color: COLORS.amber }}>$ </span>
        {visible}
        <span style={{ color: COLORS.amber, opacity: blink ? 1 : 0 }}>▌</span>
      </div>
      <div style={{ marginTop: 18, display: "grid", gap: 10 }}>
        {lines.map((line, index) => {
          const lineIn = enter(frame, typeFrames + 10 + index * 14, 12);
          return (
            <div
              key={line}
              style={{
                opacity: lineIn,
                transform: `translateY(${(1 - lineIn) * 8}px)`,
                color: line.startsWith("✓") ? COLORS.success : COLORS.muted,
                fontFamily: MONO,
                fontSize: 20,
                lineHeight: 1.35,
              }}
            >
              {line}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const ArtifactTag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      left: 42,
      bottom: 42,
      zIndex: 8,
      padding: "13px 18px",
      borderRadius: 99,
      color: COLORS.paper,
      background: "rgba(6,7,6,.72)",
      border: "1px solid rgba(255,255,255,.17)",
      backdropFilter: "blur(12px)",
      fontFamily: MONO,
      fontSize: 17,
      letterSpacing: 1.1,
      textTransform: "uppercase",
    }}
  >
    {children}
  </div>
);

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = V043_BEATS[0].frames;
  const titleIn = enter(frame, 5, 28);
  const cardIn = enter(frame, 28, 42);
  const typed = "gflow".slice(0, Math.floor(enter(frame, 52, 38) * 5));

  return (
    <AbsoluteFill style={{ opacity: sceneOpacity(frame, duration) }}>
      <Background warm />
      <BrandBar section="v0.43.0" />
      <div
        style={{
          position: "absolute",
          top: 260,
          left: 64,
          right: 64,
          zIndex: 4,
          opacity: titleIn,
          transform: `translateY(${(1 - titleIn) * 44}px)`,
        }}
      >
        <Eyebrow>Unofficial alpha · open source</Eyebrow>
        <div
          style={{
            color: COLORS.paper,
            fontFamily: SANS,
            fontSize: 102,
            fontWeight: 760,
            letterSpacing: -5.5,
            lineHeight: 0.99,
          }}
        >
          Google Flow.
          <br />
          <span style={{ color: COLORS.amber }}>From your terminal.</span>
        </div>
      </div>
      <WindowChrome
        title="powershell · headed browser session"
        style={{
          position: "absolute",
          left: 64,
          right: 64,
          bottom: 170,
          height: 440,
          opacity: cardIn,
          transform: `translateY(${(1 - cardIn) * 70}px) rotate(${(1 - cardIn) * 1.2}deg)`,
        }}
      >
        <div style={{ padding: "48px 42px", fontFamily: MONO }}>
          <div style={{ color: COLORS.muted, fontSize: 19, marginBottom: 28 }}>
            C:\projects\visual-story&gt;
          </div>
          <div style={{ color: COLORS.paper, fontSize: 40 }}>
            <span style={{ color: COLORS.amber }}>❯ </span>
            {typed}
            <span style={{ color: COLORS.amber }}>▌</span>
          </div>
          <div style={{ color: COLORS.cyan, fontSize: 20, marginTop: 34, opacity: enter(frame, 91, 14) }}>
            agent-friendly · MCP-native · headed by design
          </div>
        </div>
      </WindowChrome>
      <div
        style={{
          position: "absolute",
          bottom: 76,
          left: 64,
          right: 64,
          color: COLORS.muted,
          fontFamily: MONO,
          fontSize: 18,
          textAlign: "center",
        }}
      >
        github.com/ffroliva/gflow-cli
      </div>
    </AbsoluteFill>
  );
};

const BrowserCard: React.FC<{
  src: string;
  title: string;
  frame: number;
  delay: number;
  rotate: number;
  left: number;
  top: number;
  width: number;
  height: number;
}> = ({ src, title, frame, delay, rotate, left, top, width, height }) => {
  const cardIn = enter(frame, delay, 34);
  const scroll = interpolate(frame, [delay + 30, 168], [0, -210], clamp);
  return (
    <WindowChrome
      title={title}
      light
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        zIndex: rotate > 0 ? 4 : 3,
        opacity: cardIn,
        transform: `translateY(${(1 - cardIn) * 80}px) rotate(${rotate}deg)`,
      }}
    >
      <div style={{ position: "absolute", top: 62, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
        <Img
          src={staticFile(src)}
          style={{ width: "100%", height: "auto", transform: `translateY(${scroll}px)` }}
        />
      </div>
    </WindowChrome>
  );
};

const ProofScene: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = V043_BEATS[1].frames;
  const copyIn = enter(frame, 3, 24);
  return (
    <AbsoluteFill style={{ opacity: sceneOpacity(frame, duration), background: "#e9dfcf" }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 20% 15%, #fff8eb, #d4c4ae 78%)",
        }}
      />
      <BrandBar section="website + docs" dark={false} />
      <div
        style={{
          position: "absolute",
          top: 155,
          left: 62,
          right: 62,
          opacity: copyIn,
          transform: `translateY(${(1 - copyIn) * 25}px)`,
          zIndex: 8,
        }}
      >
        <Eyebrow color="#955226">The front door, rebuilt</Eyebrow>
        <div
          style={{
            color: "#251c15",
            fontFamily: SANS,
            fontSize: 66,
            lineHeight: 1.04,
            fontWeight: 760,
            letterSpacing: -3,
          }}
        >
          Clearer website.
          <br />
          Documentation that starts honest.
        </div>
      </div>
      <BrowserCard
        src={V043_ASSETS.landing}
        title="ffroliva.github.io/gflow-cli"
        frame={frame}
        delay={20}
        rotate={-3.2}
        left={24}
        top={520}
        width={760}
        height={1130}
      />
      <BrowserCard
        src={V043_ASSETS.docs}
        title="ffroliva.github.io/gflow-cli/docs"
        frame={frame}
        delay={55}
        rotate={2.5}
        left={292}
        top={690}
        width={760}
        height={1050}
      />
      <div
        style={{
          position: "absolute",
          left: 58,
          bottom: 68,
          color: "#685849",
          fontFamily: MONO,
          fontSize: 17,
          zIndex: 10,
        }}
      >
        live captures · dark theme · 24 Jul 2026
      </div>
    </AbsoluteFill>
  );
};

const ImageScene: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = V043_BEATS[2].frames;
  const reveal = enter(frame, 92, 34);
  const drift = interpolate(frame, [92, duration], [1.055, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: sceneOpacity(frame, duration) }}>
      <Background warm />
      <BrandBar section="01 · text → image" />
      <TerminalPanel
        badge="timing compressed"
        command={'gflow image t2i "stickman at 5am …" \\\n  --reference-entity stacky --aspect 9:16'}
        lines={[
          "[headed] opening Google Flow",
          "[reference] stacky · visual identity attached",
          "✓ saved 01-predawn.jpg",
        ]}
      />
      <AbsoluteFill
        style={{
          top: 768,
          height: 1152,
          padding: 34,
          boxSizing: "border-box",
          background: COLORS.panelWarm,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 30,
            overflow: "hidden",
            border: `1px solid ${COLORS.line}`,
            boxShadow: "0 30px 100px rgba(0,0,0,.55)",
            opacity: reveal,
            transform: `scale(${interpolate(reveal, [0, 1], [0.94, 1])})`,
          }}
        >
          <Img
            src={staticFile(V043_ASSETS.firstFrame)}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${drift})` }}
          />
          <ArtifactTag>real run artifact · initial frame</ArtifactTag>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const VideoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = V043_BEATS[3].frames;
  const mediaIn = enter(frame, 72, 24);
  const swap = enter(frame, 58, 22);
  const videoStart = 96;
  return (
    <AbsoluteFill style={{ opacity: sceneOpacity(frame, duration) }}>
      <Background />
      <BrandBar section="02 · image → video" />
      <TerminalPanel
        badge="start + end frame"
        typeFrames={88}
        command={'gflow video i2v 01-predawn.jpg "rise and stretch" \\\n  --end-frame 02-sunrise.jpg --duration 8'}
        lines={[
          "[frames] initial + final image attached",
          "[headed] generation submitted",
          "✓ saved 03-video.mp4 · 8 seconds",
        ]}
      />
      <AbsoluteFill
        style={{
          top: 768,
          height: 1152,
          padding: 34,
          boxSizing: "border-box",
          background: "#0b0c0a",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: 30,
            overflow: "hidden",
            border: `1px solid ${COLORS.line}`,
            opacity: mediaIn,
            boxShadow: "0 30px 100px rgba(0,0,0,.65)",
          }}
        >
          <Img
            src={staticFile(swap < 0.55 ? V043_ASSETS.firstFrame : V043_ASSETS.endFrame)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <Sequence from={videoStart} durationInFrames={264} premountFor={V043_FPS}>
            <OffthreadVideo
              src={staticFile(V043_ASSETS.video)}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </Sequence>
          <div
            style={{
              position: "absolute",
              top: 34,
              right: 34,
              padding: "12px 16px",
              borderRadius: 99,
              color: frame >= videoStart ? COLORS.success : COLORS.amberSoft,
              background: "rgba(6,7,6,.7)",
              border: "1px solid rgba(255,255,255,.16)",
              fontFamily: MONO,
              fontSize: 16,
              textTransform: "uppercase",
              letterSpacing: 1.4,
            }}
          >
            {frame >= videoStart ? "real output · playing" : swap < 0.55 ? "start frame" : "end frame"}
          </div>
          <ArtifactTag>real run artifact · image-to-video</ArtifactTag>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ClaimCard: React.FC<{
  index: number;
  title: string;
  detail: string;
  frame: number;
}> = ({ index, title, detail, frame }) => {
  const cardIn = enter(frame, 58 + index * 24, 28);
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "82px 1fr",
        gap: 24,
        alignItems: "center",
        padding: "30px 34px",
        borderRadius: 24,
        border: `1px solid ${COLORS.line}`,
        background: "linear-gradient(135deg, rgba(244,181,95,.11), rgba(255,255,255,.035))",
        opacity: cardIn,
        transform: `translateX(${(1 - cardIn) * 54}px)`,
      }}
    >
      <div
        style={{
          width: 68,
          height: 68,
          display: "grid",
          placeItems: "center",
          borderRadius: 18,
          color: COLORS.ink,
          background: index === 2 ? COLORS.cyan : COLORS.amber,
          fontFamily: MONO,
          fontSize: 24,
          fontWeight: 800,
        }}
      >
        0{index + 1}
      </div>
      <div>
        <div style={{ color: COLORS.paper, fontFamily: SANS, fontSize: 34, fontWeight: 720 }}>
          {title}
        </div>
        <div style={{ color: COLORS.muted, fontFamily: MONO, fontSize: 18, marginTop: 9 }}>
          {detail}
        </div>
      </div>
    </div>
  );
};

const ReleaseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = V043_BEATS[4].frames;
  const titleIn = enter(frame, 5, 28);
  return (
    <AbsoluteFill style={{ opacity: sceneOpacity(frame, duration) }}>
      <Background warm />
      <BrandBar section="release 0.43.0" />
      <div
        style={{
          position: "absolute",
          top: 188,
          left: 62,
          right: 62,
          opacity: titleIn,
          transform: `translateY(${(1 - titleIn) * 32}px)`,
        }}
      >
        <Eyebrow>Latest release</Eyebrow>
        <div
          style={{
            color: COLORS.paper,
            fontFamily: SANS,
            fontSize: 80,
            lineHeight: 1.01,
            fontWeight: 780,
            letterSpacing: -4.4,
          }}
        >
          Built for agent workflows.
          <br />
          <span style={{ color: COLORS.amber }}>Safer when things break.</span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 630,
          left: 58,
          right: 58,
          display: "grid",
          gap: 22,
        }}
      >
        <ClaimCard index={0} title={V043_CLAIMS[0]} detail="native tool surface for assistants" frame={frame} />
        <ClaimCard index={1} title={V043_CLAIMS[1]} detail="project context that survives the prompt" frame={frame} />
        <ClaimCard index={2} title={V043_CLAIMS[2]} detail="bounded local evidence for clean failures" frame={frame} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 62,
          right: 62,
          bottom: 140,
          paddingTop: 28,
          borderTop: `1px solid ${COLORS.line}`,
          color: COLORS.muted,
          fontFamily: MONO,
          fontSize: 19,
          lineHeight: 1.55,
        }}
      >
        v0.43.0 · private incident diagnostics + reliability improvements
      </div>
    </AbsoluteFill>
  );
};

const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = V043_BEATS[5].frames;
  const titleIn = enter(frame, 4, 26);
  const commandIn = enter(frame, 34, 28);
  const footerIn = enter(frame, 76, 24);
  return (
    <AbsoluteFill style={{ opacity: sceneOpacity(frame, duration) }}>
      <Background />
      <BrandBar section="try the alpha" />
      <div
        style={{
          position: "absolute",
          left: 62,
          right: 62,
          top: 255,
          opacity: titleIn,
          transform: `translateY(${(1 - titleIn) * 32}px)`,
        }}
      >
        <Eyebrow>One command</Eyebrow>
        <div
          style={{
            color: COLORS.paper,
            fontFamily: SANS,
            fontSize: 98,
            lineHeight: 0.98,
            fontWeight: 780,
            letterSpacing: -5.5,
          }}
        >
          Make something.
          <br />
          <span style={{ color: COLORS.cyan }}>Tell me what breaks.</span>
        </div>
      </div>
      <WindowChrome
        title="install"
        style={{
          position: "absolute",
          left: 62,
          right: 62,
          top: 790,
          height: 260,
          opacity: commandIn,
          transform: `scale(${interpolate(commandIn, [0, 1], [0.95, 1])})`,
        }}
      >
        <div
          style={{
            padding: "58px 36px",
            color: COLORS.paper,
            fontFamily: MONO,
            fontSize: 37,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: COLORS.amber }}>❯ </span>uv tool install gflow-cli
        </div>
      </WindowChrome>
      <div
        style={{
          position: "absolute",
          left: 62,
          right: 62,
          top: 1150,
          opacity: footerIn,
        }}
      >
        <div
          style={{
            color: COLORS.amberSoft,
            fontFamily: MONO,
            fontSize: 29,
            lineHeight: 1.5,
          }}
        >
          github.com/ffroliva/gflow-cli
        </div>
        <div
          style={{
            marginTop: 70,
            padding: "30px 32px",
            borderRadius: 22,
            border: "1px solid rgba(121,217,210,.25)",
            background: "rgba(121,217,210,.055)",
            color: COLORS.muted,
            fontFamily: MONO,
            fontSize: 19,
            lineHeight: 1.55,
          }}
        >
          Unofficial alpha. Not affiliated with Google.
          <br />
          Uses a headed browser and your authenticated account.
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 62,
          left: 62,
          right: 62,
          display: "flex",
          justifyContent: "space-between",
          color: COLORS.muted,
          fontFamily: MONO,
          fontSize: 17,
        }}
      >
        <span>open source</span>
        <span>gflow-cli · v0.43.0</span>
      </div>
    </AbsoluteFill>
  );
};

export const V043LaunchPromo: React.FC = () => (
  <AbsoluteFill style={{ background: COLORS.ink }}>
    <Sequence from={V043_BEAT_STARTS[0]} durationInFrames={V043_BEATS[0].frames} premountFor={V043_FPS}>
      <HookScene />
    </Sequence>
    <Sequence from={V043_BEAT_STARTS[1]} durationInFrames={V043_BEATS[1].frames} premountFor={V043_FPS}>
      <ProofScene />
    </Sequence>
    <Sequence from={V043_BEAT_STARTS[2]} durationInFrames={V043_BEATS[2].frames} premountFor={V043_FPS}>
      <ImageScene />
    </Sequence>
    <Sequence from={V043_BEAT_STARTS[3]} durationInFrames={V043_BEATS[3].frames} premountFor={V043_FPS}>
      <VideoScene />
    </Sequence>
    <Sequence from={V043_BEAT_STARTS[4]} durationInFrames={V043_BEATS[4].frames} premountFor={V043_FPS}>
      <ReleaseScene />
    </Sequence>
    <Sequence from={V043_BEAT_STARTS[5]} durationInFrames={V043_BEATS[5].frames} premountFor={V043_FPS}>
      <CtaScene />
    </Sequence>
  </AbsoluteFill>
);
