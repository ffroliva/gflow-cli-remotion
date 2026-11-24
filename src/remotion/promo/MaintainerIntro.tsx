/**
 * Maintainer intro — 16:9, 1920×1080, 30 fps, one segment per presenter line. Each take is
 * trimmed to its speech, so the segments differ in length (INTRO_LINE_FRAMES).
 *
 * The presenter fills the frame; light overlays carry the message with the sound off:
 *   1  lower third (name, role) + "AI avatar" label
 *   2  chapter strip: prompt → character → clips → edit
 *   3  three ticks: consistent characters · one voice · your own credits
 *   4  end card: install line, repo, not-affiliated line
 * Captions (the spoken line) sit at the bottom. Presenter media is staged into the
 * git-excluded `public/private/` and passed as `avatarSrc`.
 */
import { AbsoluteFill, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { c, mono, sans } from "./GflowIntroShort";

export const INTRO_LINES = [
  "Hi, I'm Flavio, and I maintain gflow. The presenter you see here is an AI avatar I made with gflow.",
  "In this series I'll show you how to make videos with gflow, from the first prompt to the finished cut.",
  "One recipe you can follow: consistent characters and voice, using the credits in your Google AI Pro or Ultra plan.",
  "Everything is free and open source. Subscribe, and let's make your first video together.",
] as const;
// Frames per line after trimming each take's silent head and tail; must match the staged track.
export const INTRO_LINE_FRAMES = [225, 209, 232, 238] as const;
export const INTRO_LINE_STARTS = INTRO_LINE_FRAMES.map((_, i) => INTRO_LINE_FRAMES.slice(0, i).reduce((a, b) => a + b, 0));
export const MAINTAINER_INTRO_DURATION = INTRO_LINE_FRAMES.reduce((a, b) => a + b, 0);

const lineAt = (frame: number): number => Math.max(0, INTRO_LINE_STARTS.findLastIndex((s) => frame >= s));
export const introCaptionAt = (frame: number): string => INTRO_LINES[lineAt(frame)];

export const maintainerIntroSchema = z.object({ avatarSrc: z.string().optional() });
type Props = z.infer<typeof maintainerIntroSchema>;

const panel: React.CSSProperties = {
  background: "rgba(13,17,23,0.82)",
  border: `2px solid ${c.border}`,
  borderRadius: 16,
  backdropFilter: "blur(6px)",
};

const useIn = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 18 } });
};

const LowerThird: React.FC = () => {
  const s = useIn(15);
  return (
    <div style={{ position: "absolute", left: 80, bottom: 230, ...panel, padding: "22px 34px", opacity: s, transform: `translateX(${(1 - s) * -60}px)` }}>
      <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 52, color: c.fg }}>Flavio Oliva</div>
      <div style={{ fontFamily: sans, fontSize: 32, color: c.accent, marginTop: 4 }}>maintainer of gflow-cli</div>
    </div>
  );
};

const CHAPTERS = ["prompt", "character", "clips", "edit"];

/** The four steps as a vertical timeline in the left column (clear of the presenter's head). */
const Chapters: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: 80, top: 90, display: "flex", flexDirection: "column" }}>
      {CHAPTERS.map((ch, i) => {
        const s = spring({ frame: frame - 20 - i * 24, fps, config: { damping: 18 } });
        const last = i === CHAPTERS.length - 1;
        return (
          <div key={ch} style={{ display: "flex", alignItems: "stretch", gap: 22, opacity: s, transform: `translateX(${(1 - s) * -30}px)` }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 44 }}>
              <div style={{ width: 44, height: 44, borderRadius: 22, background: c.accent, color: c.bg, fontFamily: mono, fontWeight: 700, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {i + 1}
              </div>
              {last ? null : <div style={{ width: 4, flex: 1, minHeight: 34, background: c.accent, opacity: 0.6 }} />}
            </div>
            <div style={{ ...panel, alignSelf: "flex-start", padding: "8px 24px", fontFamily: mono, fontSize: 34, color: c.fg, marginBottom: last ? 0 : 22 }}>{ch}</div>
          </div>
        );
      })}
    </div>
  );
};

const TICKS = ["consistent characters", "one voice", "your own Pro / Ultra credits"];

const Ticks: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: 80, top: 80, display: "flex", flexDirection: "column", gap: 16 }}>
      {TICKS.map((t, i) => {
        const s = spring({ frame: frame - 20 - i * 30, fps, config: { damping: 18 } });
        return (
          <div key={t} style={{ ...panel, padding: "14px 26px", fontFamily: sans, fontWeight: 600, fontSize: 38, color: c.fg, opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>
            <span style={{ color: c.accent }}>✓</span> {t}
          </div>
        );
      })}
    </div>
  );
};

const EndCard: React.FC = () => {
  const s = useIn(10);
  return (
    <div style={{ position: "absolute", left: 70, top: 90, width: 700, ...panel, padding: "28px 34px", opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>
      <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 38, color: c.accent }}>uv tool install gflow-cli</div>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 32, color: c.fg, marginTop: 16 }}>github.com/ffroliva/gflow-cli</div>
      <div style={{ fontFamily: sans, fontSize: 22, color: c.dim, marginTop: 14 }}>Independent open-source project · not affiliated with Google</div>
    </div>
  );
};

const OVERLAYS: React.FC[] = [LowerThird, Chapters, Ticks, EndCard];

export const MaintainerIntro: React.FC<Props> = ({ avatarSrc }) => {
  const frame = useCurrentFrame();
  const captionIn = interpolate(frame - INTRO_LINE_STARTS[lineAt(frame)], [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: c.bg }}>
      {avatarSrc ? <OffthreadVideo src={staticFile(avatarSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      {OVERLAYS.map((Overlay, i) => (
        <Sequence key={i} from={INTRO_LINE_STARTS[i]} durationInFrames={INTRO_LINE_FRAMES[i]} layout="none">
          <Overlay />
        </Sequence>
      ))}
      <div style={{ position: "absolute", right: 40, bottom: 190, fontFamily: sans, fontSize: 24, color: "#ffffffcc", background: "#00000066", borderRadius: 8, padding: "6px 12px" }}>
        AI avatar
      </div>
      <div style={{ position: "absolute", left: 160, right: 160, bottom: 50, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 38, lineHeight: 1.25, color: "#fff", ...panel, padding: "18px 30px", opacity: captionIn }}>
        {introCaptionAt(frame)}
      </div>
    </AbsoluteFill>
  );
};
