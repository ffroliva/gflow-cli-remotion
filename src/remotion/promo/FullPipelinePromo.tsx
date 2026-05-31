/**
 * FullPipelinePromo — 66s 16:9 promo showing the complete gflow pipeline:
 *
 *   Act 1 (t2i, 19s): OBS browser segment (0→40% generation) → t2i artifact reveal
 *   Act 2 (i2i, 22s): OBS browser segment (t2i result + i2i building) → side-by-side comparison
 *   Act 3 (i2v, 23s): OBS browser segment (both ref frames + Inicial/Final UI) → actual video
 *
 * The three OBS segments are pre-speed-ramped 12s clips extracted by render-pipeline.mts:
 *   seg-act1-t2i.mp4   (t=22-44s at 11/6x  → 360f)
 *   seg-act2-i2i.mp4   (t=70-98s at 7/3x   → 360f)
 *   seg-act3-i2v.mp4   (t=126-156s at 5/2x → 360f)
 *
 * The actual artifacts are served from publicDir (=runDir), which the render
 * script sets to the specific run's output folder.
 */
import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { z } from "zod";
import {
  defaultPipelineHook,
  pipelineHooks,
  type PipelineHook,
} from "../../../types/pipeline-hooks";

// ─── Constants ────────────────────────────────────────────────────────────────

const CANVAS_W = 1920;
const CANVAS_H = 1080;

// Crop the top browser chrome (tab bar + URL bar + AutomationControlled banner)
// so the rendered panel only shows the authentic Flow app UI below.
// Mirrors SplitPromo's CROP.y. The bottom CHROME_TOP pixels become the caption bar.
const CHROME_TOP = 210;
const FLOW_UI_H = CANVAS_H - CHROME_TOP; // 870px of Flow content
const CAPTION_H = CHROME_TOP; // 210px caption strip

// Act frame counts (30fps)
const INTRO_F = 60; // 2s title card

const A1_BROWSER_F = 360; // 12s OBS segment (seg-act1-t2i.mp4)
const A1_REVEAL_F = 210; // 7s  t2i artifact full-screen
const A1_F = A1_BROWSER_F + A1_REVEAL_F; // 570

const A2_BROWSER_F = 360; // 12s OBS segment (seg-act2-i2i.mp4)
const A2_REVEAL_F = 300; // 10s side-by-side t2i vs i2i
const A2_F = A2_BROWSER_F + A2_REVEAL_F; // 660

const A3_BROWSER_F = 360; // 12s OBS segment (seg-act3-i2v.mp4)
const A3_VIDEO_F = 240; // 8s  actual i2v.mp4 with audio
const A3_HOLD_F = 90; //  3s  freeze on last video frame
const A3_F = A3_BROWSER_F + A3_VIDEO_F + A3_HOLD_F; // 690

export const FULL_PIPELINE_DURATION_FRAMES =
  INTRO_F + A1_F + A2_F + A3_F; // 1980 frames (66s)

// Cross-fade duration between browser → reveal (frames)
const FADE_F = 18;

// Colors + font — same palette as WorkflowPromo/SplitPromo for visual coherence
const TERMINAL_FONT =
  '"JetBrains Mono", "Fira Code", "SF Mono", "Cascadia Code", Menlo, monospace';
const COLORS = {
  bgDark: "#0a0a0a",
  terminalText: "#e6c690",
  prompt: "#d4a657",
  subtle: "#888",
  accent: "#ffd29a",
};

const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// ─── Schema ──────────────────────────────────────────────────────────────────

export const fullPipelineSchema = z.object({
  /** Absolute path to the run dir — used for reference only; actual asset
   *  loading goes through staticFile() with publicDir=runDir. */
  runDir: z.string(),
  /** Filename of the t2i result image (relative to publicDir/runDir). */
  t2iFile: z.string(),
  /** Filename of the i2i result image. */
  i2iFile: z.string(),
  /** Filename of the i2v result video. */
  i2vFile: z.string(),
  /** Hook ID selecting the copy/narrative variant. Defaults to "linkedin". */
  hookId: z.string().default("linkedin"),
});

export type FullPipelineProps = z.infer<typeof fullPipelineSchema>;

// ─── Shared sub-components ────────────────────────────────────────────────────

/** Full-canvas browser panel: cropped OBS segment + bottom caption bar. */
const BrowserPanel: React.FC<{
  segFile: string;
  phaseLabel: string;
  command: string;
}> = ({ segFile, phaseLabel, command }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {/* Flow UI: shows CHROME_TOP→1080 of the source video in the top FLOW_UI_H px */}
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: CANVAS_W,
        height: FLOW_UI_H,
        overflow: "hidden",
      }}
    >
      <OffthreadVideo
        src={staticFile(segFile)}
        muted
        style={{
          position: "absolute",
          top: -CHROME_TOP,
          left: 0,
          width: CANVAS_W,
          height: CANVAS_H,
        }}
      />
    </div>

    {/* Caption bar */}
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: CANVAS_W,
        height: CAPTION_H + 80,
        background: "linear-gradient(transparent, rgba(0,0,0,0.96))",
        padding: "0 64px 28px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        gap: 10,
      }}
    >
      <div
        style={{
          color: COLORS.subtle,
          fontFamily: TERMINAL_FONT,
          fontSize: 22,
          letterSpacing: 3,
          textTransform: "uppercase",
        }}
      >
        {phaseLabel}
      </div>
      <div
        style={{
          color: COLORS.terminalText,
          fontFamily: TERMINAL_FONT,
          fontSize: 28,
        }}
      >
        <span style={{ color: COLORS.prompt }}>$ </span>
        {command}
      </div>
    </div>
  </AbsoluteFill>
);

/** Portrait image centered in 16:9 with fade-in + scale reveal. */
const ImageReveal: React.FC<{
  src: string;
  label: string;
  sublabel: string;
}> = ({ src, label, sublabel }) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, 24], [0, 1], CLAMP);
  const scale = interpolate(f, [0, 30], [0.93, 1], CLAMP);
  const IMG_H = CANVAS_H - 120; // 960px
  const IMG_W = Math.round((IMG_H * 9) / 16); // 540px
  return (
    <AbsoluteFill
      style={{
        background: COLORS.bgDark,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        opacity,
      }}
    >
      <div
        style={{
          width: IMG_W,
          height: IMG_H,
          borderRadius: 16,
          overflow: "hidden",
          transform: `scale(${scale})`,
          boxShadow:
            "0 32px 90px rgba(230,198,144,0.22), 0 0 0 1px rgba(230,198,144,0.18)",
        }}
      >
        <Img
          src={src}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      <div
        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}
      >
        <div
          style={{
            color: COLORS.accent,
            fontFamily: TERMINAL_FONT,
            fontSize: 30,
            letterSpacing: 3,
          }}
        >
          {label}
        </div>
        <div
          style={{
            color: COLORS.subtle,
            fontFamily: TERMINAL_FONT,
            fontSize: 20,
          }}
        >
          {sublabel}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Before → after: t2i (left) and i2i (right) side-by-side with slide-in. */
const ComparisonReveal: React.FC<{
  leftSrc: string;
  rightSrc: string;
  leftLabel?: string;
  rightLabel?: string;
}> = ({ leftSrc, rightSrc, leftLabel = "INITIAL FRAME · t2i", rightLabel = "END FRAME · i2i" }) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, 20], [0, 1], CLAMP);
  const leftX = interpolate(f, [0, 28], [-80, 0], CLAMP);
  const rightX = interpolate(f, [0, 28], [80, 0], CLAMP);
  // Images are portrait 9:16. Leave 160px vertical padding for labels + margins.
  const IMG_H = CANVAS_H - 200; // 880px
  const IMG_W = Math.round((IMG_H * 9) / 16); // 495px — two fit in 1920 with gaps
  return (
    <AbsoluteFill
      style={{
        background: COLORS.bgDark,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 56,
        opacity,
      }}
    >
      {/* Left: t2i (initial) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          transform: `translateX(${leftX}px)`,
        }}
      >
        <div
          style={{
            width: IMG_W,
            height: IMG_H,
            borderRadius: 14,
            overflow: "hidden",
            boxShadow:
              "0 24px 64px rgba(100,160,255,0.14), 0 0 0 1px rgba(100,160,255,0.18)",
          }}
        >
          <Img
            src={leftSrc}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
        <div
          style={{
            color: COLORS.subtle,
            fontFamily: TERMINAL_FONT,
            fontSize: 20,
            letterSpacing: 3,
          }}
        >
          {leftLabel}
        </div>
      </div>

      {/* Arrow */}
      <div
        style={{
          color: COLORS.accent,
          fontFamily: TERMINAL_FONT,
          fontSize: 56,
          flexShrink: 0,
          lineHeight: 1,
          marginBottom: 36,
        }}
      >
        →
      </div>

      {/* Right: i2i (end frame) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          transform: `translateX(${rightX}px)`,
        }}
      >
        <div
          style={{
            width: IMG_W,
            height: IMG_H,
            borderRadius: 14,
            overflow: "hidden",
            boxShadow:
              "0 24px 64px rgba(255,198,80,0.22), 0 0 0 1px rgba(255,198,80,0.3)",
          }}
        >
          <Img
            src={rightSrc}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
        <div
          style={{
            color: COLORS.subtle,
            fontFamily: TERMINAL_FONT,
            fontSize: 20,
            letterSpacing: 3,
          }}
        >
          {rightLabel}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Portrait i2v video with blurred background fill + centered clean playback. */
const VideoReveal: React.FC<{
  src: string;
  revealLabel?: string;
}> = ({ src, revealLabel = "GENERATED VIDEO · Veo fast · 8s · start+end frame interpolation" }) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, FADE_F], [0, 1], CLAMP);
  return (
    <AbsoluteFill style={{ background: "#000", opacity }}>
      {/* Blurred background to fill the letterbox sides */}
      <OffthreadVideo
        src={src}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "blur(55px) brightness(0.32)",
          transform: "scale(1.08)",
        }}
      />
      {/* Clean portrait video centered */}
      <AbsoluteFill>
        <OffthreadVideo
          src={src}
          muted={false}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </AbsoluteFill>
      {/* Label */}
      <div
        style={{
          position: "absolute",
          bottom: 32,
          left: 0,
          width: "100%",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.7)",
            borderRadius: 32,
            padding: "10px 28px",
            color: COLORS.accent,
            fontFamily: TERMINAL_FONT,
            fontSize: 20,
            letterSpacing: 3,
          }}
        >
          {revealLabel}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Intro card ───────────────────────────────────────────────────────────────

const Intro: React.FC<{ hook: PipelineHook }> = ({ hook }) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, 18], [0, 1], CLAMP);
  return (
    <AbsoluteFill
      style={{
        background: COLORS.bgDark,
        opacity,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 22,
      }}
    >
      <div
        style={{
          color: COLORS.accent,
          fontFamily: TERMINAL_FONT,
          fontSize: 76,
          fontWeight: 700,
          letterSpacing: 7,
        }}
      >
        gflow
      </div>
      {/* Variant headline — newlines render as line breaks */}
      {hook.title.split("\n").map((line, i) => (
        <div
          key={i}
          style={{
            color: COLORS.terminalText,
            fontFamily: TERMINAL_FONT,
            fontSize: 42,
            fontWeight: 700,
            letterSpacing: 2,
            textAlign: "center",
            lineHeight: 1.2,
          }}
        >
          {line}
        </div>
      ))}
      <div
        style={{
          color: COLORS.subtle,
          fontFamily: TERMINAL_FONT,
          fontSize: 28,
          letterSpacing: 2,
          marginTop: 8,
        }}
      >
        {hook.subtitle}
      </div>
    </AbsoluteFill>
  );
};

// ─── Acts ─────────────────────────────────────────────────────────────────────

/**
 * Each act = browser phase (fades out) + reveal phase (fades in).
 * The BrowserPanel Sequence is bounded so it is unmounted (and its OffthreadVideo
 * is stopped) before the next act begins — prevents ghost audio/decode overlap.
 */

const Act1: React.FC<{ t2iFile: string; copy: PipelineHook["act1"] }> = ({
  t2iFile,
  copy,
}) => {
  const f = useCurrentFrame();
  const actIn = interpolate(f, [0, 12], [0, 1], CLAMP);
  const browserOut = interpolate(f, [A1_BROWSER_F - FADE_F, A1_BROWSER_F], [1, 0], CLAMP);
  const revealIn = interpolate(f, [A1_BROWSER_F - FADE_F, A1_BROWSER_F + FADE_F], [0, 1], CLAMP);

  return (
    <>
      {/* Browser — bounded: unmounts when reveal is fully in */}
      <Sequence durationInFrames={A1_BROWSER_F + FADE_F}>
        <AbsoluteFill style={{ opacity: actIn * browserOut }}>
          <BrowserPanel
            segFile="seg-act1-t2i.mp4"
            phaseLabel={copy.phaseLabel}
            command={copy.command}
          />
        </AbsoluteFill>
      </Sequence>
      {/* t2i artifact reveal */}
      <Sequence from={A1_BROWSER_F - FADE_F} durationInFrames={A1_REVEAL_F + FADE_F}>
        <AbsoluteFill style={{ opacity: revealIn }}>
          <ImageReveal
            src={staticFile(t2iFile)}
            label={copy.revealLabel}
            sublabel={copy.revealSub}
          />
        </AbsoluteFill>
      </Sequence>
    </>
  );
};

const Act2: React.FC<{
  t2iFile: string;
  i2iFile: string;
  copy: PipelineHook["act2"];
}> = ({ t2iFile, i2iFile, copy }) => {
  const f = useCurrentFrame();
  const actIn = interpolate(f, [0, 12], [0, 1], CLAMP);
  const browserOut = interpolate(f, [A2_BROWSER_F - FADE_F, A2_BROWSER_F], [1, 0], CLAMP);
  const revealIn = interpolate(f, [A2_BROWSER_F - FADE_F, A2_BROWSER_F + FADE_F], [0, 1], CLAMP);

  return (
    <>
      <Sequence durationInFrames={A2_BROWSER_F + FADE_F}>
        <AbsoluteFill style={{ opacity: actIn * browserOut }}>
          <BrowserPanel
            segFile="seg-act2-i2i.mp4"
            phaseLabel={copy.phaseLabel}
            command={copy.command}
          />
        </AbsoluteFill>
      </Sequence>
      {/* Before/after comparison */}
      <Sequence from={A2_BROWSER_F - FADE_F} durationInFrames={A2_REVEAL_F + FADE_F}>
        <AbsoluteFill style={{ opacity: revealIn }}>
          <ComparisonReveal
            leftSrc={staticFile(t2iFile)}
            rightSrc={staticFile(i2iFile)}
            leftLabel={copy.leftLabel}
            rightLabel={copy.rightLabel}
          />
        </AbsoluteFill>
      </Sequence>
    </>
  );
};

const Act3: React.FC<{ i2vFile: string; copy: PipelineHook["act3"] }> = ({
  i2vFile,
  copy,
}) => {
  const f = useCurrentFrame();
  const actIn = interpolate(f, [0, 12], [0, 1], CLAMP);
  const browserOut = interpolate(f, [A3_BROWSER_F - FADE_F, A3_BROWSER_F], [1, 0], CLAMP);
  const revealIn = interpolate(f, [A3_BROWSER_F - FADE_F, A3_BROWSER_F + FADE_F], [0, 1], CLAMP);

  return (
    <>
      <Sequence durationInFrames={A3_BROWSER_F + FADE_F}>
        <AbsoluteFill style={{ opacity: actIn * browserOut }}>
          <BrowserPanel
            segFile="seg-act3-i2v.mp4"
            phaseLabel={copy.phaseLabel}
            command={copy.command}
          />
        </AbsoluteFill>
      </Sequence>
      {/* Actual generated video with audio.
          Wrapped in Sequence from={A3_BROWSER_F - FADE_F} so the OffthreadVideo's
          t=0 aligns with the reveal moment — without this, the 8s clip plays
          invisibly behind opacity:0 and we'd only see the frozen last frame. */}
      <Sequence
        from={A3_BROWSER_F - FADE_F}
        durationInFrames={A3_VIDEO_F + A3_HOLD_F + FADE_F}
      >
        <AbsoluteFill style={{ opacity: revealIn }}>
          <VideoReveal src={staticFile(i2vFile)} revealLabel={copy.revealLabel} />
        </AbsoluteFill>
      </Sequence>
    </>
  );
};

// ─── Root composition ─────────────────────────────────────────────────────────

export const FullPipelinePromo: React.FC<FullPipelineProps> = ({
  t2iFile,
  i2iFile,
  i2vFile,
  hookId,
}) => {
  const hook =
    pipelineHooks.find((h) => h.id === hookId) ?? defaultPipelineHook;
  const A1_START = INTRO_F;
  const A2_START = A1_START + A1_F;
  const A3_START = A2_START + A2_F;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={0} durationInFrames={INTRO_F}>
        <Intro hook={hook} />
      </Sequence>
      <Sequence from={A1_START} durationInFrames={A1_F}>
        <Act1 t2iFile={t2iFile} copy={hook.act1} />
      </Sequence>
      <Sequence from={A2_START} durationInFrames={A2_F}>
        <Act2 t2iFile={t2iFile} i2iFile={i2iFile} copy={hook.act2} />
      </Sequence>
      <Sequence from={A3_START} durationInFrames={A3_F}>
        <Act3 i2vFile={i2vFile} copy={hook.act3} />
      </Sequence>
    </AbsoluteFill>
  );
};
