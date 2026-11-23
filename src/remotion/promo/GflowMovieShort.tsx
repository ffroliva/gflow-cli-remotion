/**
 * gflow-cli "A movie from one file" Short — 9:16, 1080×1920, 30 fps, 4 × 238 frames.
 *
 * Same split as GflowIntroShort: the explainer on top, the presenter below, the spoken line
 * as the caption on the seam.
 *
 *   1  hook  — making a short film by hand: prompts, clicks and downloads pile up
 *   2  toml  — a movie.toml types in: style, one character, scenes with lines
 *   3  run   — `gflow movie run movie.toml`: the character is created once, the scenes
 *              render one by one with the same face
 *   4  cta   — the scenes join into one strip; install line, repo, not-affiliated line
 *
 * `sceneSrcs` are real frames gflow rendered (paths under the public dir, staged into the
 * git-excluded `public/private/`), shown as the rendered scenes.
 */
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { CaptionBand, Centered, HALF, Presenter, Window, c, fadeIn, mono, sans, typed } from "./GflowIntroShort";

export const MOVIE_SCENES = [
  {
    id: "hook",
    frames: 238,
    caption: "Making a short film in Flow means dozens of prompts, clicks and downloads. What if one file did all of it?",
  },
  {
    id: "toml",
    frames: 238,
    caption: "With gflow, you write a movie.toml: your characters, your style, and every scene, with who says what.",
  },
  {
    id: "run",
    frames: 238,
    caption: "Run gflow movie run. It creates the characters once, then renders every scene with the same face and voice.",
  },
  {
    id: "cta",
    frames: 238,
    caption: "It's free and open source. Install gflow-cli, link below, and let your agent make the movie.",
  },
] as const;

export const GFLOW_MOVIE_SHORT_DURATION = MOVIE_SCENES.reduce((n, s) => n + s.frames, 0);

export function movieSceneStarts(): number[] {
  let at = 0;
  return MOVIE_SCENES.map((s) => {
    const start = at;
    at += s.frames;
    return start;
  });
}

export function movieCaptionAt(frame: number): string {
  const starts = movieSceneStarts();
  for (let i = MOVIE_SCENES.length - 1; i >= 0; i--) {
    if (frame >= starts[i]) return MOVIE_SCENES[i].caption;
  }
  return MOVIE_SCENES[0].caption;
}

/** The manifest shown in scene 2; valid per gflow-cli docs/MOVIE.md. */
export const MOVIE_TOML = `schema_version = 1
title = "gflow in 30 seconds"

[style]
look = "studio light, grey backdrop"

[[characters]]
name = "Flavio"
identity = "entity"

[[scenes]]
id = "hook"
characters = ["Flavio"]
speaker = "Flavio"
line = "What if one file did all of it?"`;

export const gflowMovieShortSchema = z.object({
  avatarSrc: z.string().optional(),
  /** Real gflow frames, one per rendered scene card (paths under the public dir). */
  sceneSrcs: z.array(z.string()).optional(),
});
type Props = z.infer<typeof gflowMovieShortSchema>;

const COUNTERS = [
  { label: "prompts", to: 24 },
  { label: "clicks", to: 180 },
  { label: "downloads", to: 12 },
];

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const title = spring({ frame, fps, config: { damping: 18 } });
  const count = interpolate(frame, [30, 160], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const question = spring({ frame: frame - 170, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 80 }}>
      <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 66, color: c.fg, opacity: title }}>
        One short film, by hand
      </div>
      <div style={{ display: "flex", gap: 28, marginTop: 60 }}>
        {COUNTERS.map((k) => (
          <div
            key={k.label}
            style={{ width: 280, padding: "28px 0", textAlign: "center", background: c.panel, border: `2px solid ${c.border}`, borderRadius: 18 }}
          >
            <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 96, color: c.warn }}>{Math.round(k.to * count)}</div>
            <div style={{ fontFamily: sans, fontSize: 32, color: c.dim, marginTop: 6 }}>{k.label}</div>
          </div>
        ))}
      </div>
      <div
        style={{
          marginTop: 70,
          fontFamily: sans,
          fontWeight: 800,
          fontSize: 64,
          color: c.accent,
          opacity: question,
          transform: `scale(${0.8 + 0.2 * question})`,
        }}
      >
        …or one file?
      </div>
    </AbsoluteFill>
  );
};

const tomlColor = (line: string) => {
  if (line.startsWith("[")) return c.accent;
  if (line.includes("=")) return c.fg;
  return c.dim;
};

const Toml: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shown = typed(MOVIE_TOML, frame, fps, 52);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 40 }}>
      <Window title="movie.toml" width={940}>
        <div style={{ fontFamily: mono, fontSize: 29, lineHeight: 1.42, minHeight: 640 }}>
          {shown.split("\n").map((line, i) => (
            <div key={i} style={{ color: tomlColor(line), whiteSpace: "pre", minHeight: "1.42em" }}>
              {line}
            </div>
          ))}
        </div>
      </Window>
    </AbsoluteFill>
  );
};

const RUN_LINES = [
  { text: "$ gflow movie run movie.toml", color: c.fg },
  { text: "  ✓ character Flavio · created once", color: c.accent },
];

const SceneCard: React.FC<{ src?: string; label: string; appear: number; done: boolean }> = ({ src, label, appear, done }) => (
  <div
    style={{
      width: 220,
      borderRadius: 12,
      overflow: "hidden",
      border: `3px solid ${done ? c.accent : c.border}`,
      background: c.panel,
      opacity: appear,
      transform: `translateY(${(1 - appear) * 40}px)`,
    }}
  >
    <div style={{ height: 124, background: "#1c2128", position: "relative" }}>
      {src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: done ? 1 : 0.35 }} /> : null}
    </div>
    <div style={{ fontFamily: mono, fontSize: 22, color: done ? c.accent : c.dim, padding: "8px 12px" }}>
      {done ? "✓ " : "… "}
      {label}
    </div>
  </div>
);

const SCENE_LABELS = ["hook", "what", "how", "cta"];

const Run: React.FC<{ sceneSrcs?: string[] }> = ({ sceneSrcs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let budget = frame;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 60 }}>
      <Window title="terminal" width={960}>
        <div style={{ fontFamily: mono, fontSize: 32, lineHeight: 1.7, minHeight: 110 }}>
          {RUN_LINES.map((line) => {
            const shown = typed(line.text, budget, fps, 36);
            budget = Math.max(0, budget - Math.ceil((line.text.length / 36) * fps) - 12);
            return (
              <div key={line.text} style={{ color: line.color, whiteSpace: "pre" }}>
                {shown}
              </div>
            );
          })}
        </div>
      </Window>
      <div style={{ display: "flex", gap: 20, marginTop: 46 }}>
        {SCENE_LABELS.map((label, i) => {
          const start = 80 + i * 32;
          return (
            <SceneCard
              key={label}
              label={`scene ${i + 1} ${label}`}
              src={sceneSrcs?.[i]}
              appear={spring({ frame: frame - start, fps, config: { damping: 18 } })}
              done={frame > start + 24}
            />
          );
        })}
      </div>
      <div style={{ marginTop: 36, fontFamily: sans, fontSize: 32, color: c.dim, opacity: fadeIn(frame, 220 - 20) }}>
        same face · same voice · every scene
      </div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ sceneSrcs?: string[] }> = ({ sceneSrcs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const join = spring({ frame, fps, config: { damping: 20 } });
  return (
    <Centered>
      <div style={{ textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 24 * (1 - join), marginBottom: 50 }}>
          {SCENE_LABELS.map((label, i) => (
            <div key={label} style={{ width: 200, height: 112, background: "#1c2128", overflow: "hidden", borderTop: `4px solid ${c.accent}`, borderBottom: `4px solid ${c.accent}` }}>
              {sceneSrcs?.[i] ? <Img src={staticFile(sceneSrcs[i])} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
            </div>
          ))}
        </div>
        <div style={{ opacity: fadeIn(frame, 30) }}>
          <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 52, color: c.accent, background: c.panel, border: `2px solid ${c.border}`, borderRadius: 16, padding: "22px 36px", display: "inline-block" }}>
            uv tool install gflow-cli
          </div>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 40, color: c.fg, marginTop: 34 }}>github.com/ffroliva/gflow-cli</div>
          <div style={{ fontFamily: sans, fontSize: 28, color: c.dim, marginTop: 30 }}>
            Independent open-source project · not affiliated with Google
          </div>
        </div>
      </div>
    </Centered>
  );
};

const COMPONENTS: Record<(typeof MOVIE_SCENES)[number]["id"], React.FC<{ sceneSrcs?: string[] }>> = {
  hook: Hook,
  toml: Toml,
  run: Run,
  cta: Cta,
};

export const GflowMovieShort: React.FC<Props> = ({ avatarSrc, sceneSrcs }) => {
  const frame = useCurrentFrame();
  const starts = movieSceneStarts();
  return (
    <AbsoluteFill style={{ background: c.bg }}>
      <AbsoluteFill style={{ height: HALF, overflow: "hidden" }}>
        {MOVIE_SCENES.map((s, i) => {
          const Scene = COMPONENTS[s.id];
          return (
            <Sequence key={s.id} from={starts[i]} durationInFrames={s.frames} layout="none">
              <AbsoluteFill style={{ height: HALF }}>
                <Scene sceneSrcs={sceneSrcs} />
              </AbsoluteFill>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Presenter src={avatarSrc} duration={GFLOW_MOVIE_SHORT_DURATION} />
      <CaptionBand text={movieCaptionAt(frame)} />
    </AbsoluteFill>
  );
};
