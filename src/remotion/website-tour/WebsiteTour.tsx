import { loadFont } from "@remotion/google-fonts/ArchivoBlack";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import recording from "./recording.json";
import voice from "./voice.json";

/** A screen-recorded tour of the gflow website, framed in the site's own sticker style. */

const { fontFamily } = loadFont("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

const COLOR = {
  ground: "#DCEBFE",
  grid: "#B2CEF7",
  ink: "#000",
  blue: "#5294FF",
  yellow: "#FFCB00",
  green: "#00E676",
  card: "#fff",
};
const CONTENT = { width: 1000, height: 1030 };
const BAR = 58;
const URL_TEXT = "ffroliva.github.io/gflow-cli";

const asset = (name: string) => staticFile(`website-tour/${name}`);
const sticker = (background: string, shadow = 10): React.CSSProperties => ({
  background,
  border: `4px solid ${COLOR.ink}`,
  borderRadius: 18,
  boxShadow: `${shadow}px ${shadow}px 0 ${COLOR.ink}`,
});

const usePop = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping: 13, mass: 0.7 },
  });
};

const Ground: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: COLOR.ground,
      backgroundImage: `linear-gradient(${COLOR.grid} 2px, transparent 2px), linear-gradient(90deg, ${COLOR.grid} 2px, transparent 2px)`,
      backgroundSize: "54px 54px",
    }}
  />
);

type Box = {
  left: number;
  top: number;
  width: number;
  height: number;
  fontSize: number;
};

const Headline: React.FC<{ text: string; fill: string; box: Box }> = ({
  text,
  fill,
  box,
}) => {
  const pop = usePop();
  return (
    <div
      style={{
        position: "absolute",
        ...box,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "0 28px",
        fontFamily,
        lineHeight: 1.12,
        color: COLOR.ink,
        transform: `scale(${0.8 + 0.2 * pop}) rotate(${(1 - pop) * -3}deg)`,
        ...sticker(fill),
      }}
    >
      {text}
    </div>
  );
};

const Browser: React.FC<{ path: string; children: React.ReactNode }> = ({
  path,
  children,
}) => {
  const pop = usePop(2);
  return (
    <div
      style={{
        position: "absolute",
        top: 228,
        left: 40,
        width: CONTENT.width,
        height: CONTENT.height + BAR,
        overflow: "hidden",
        transform: `translateY(${(1 - pop) * 70}px)`,
        ...sticker(COLOR.card, 14),
      }}
    >
      <div
        style={{
          height: BAR,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "0 20px",
          background: COLOR.yellow,
          borderBottom: `4px solid ${COLOR.ink}`,
        }}
      >
        {[COLOR.card, COLOR.blue, COLOR.green].map((dot) => (
          <div
            key={dot}
            style={{
              width: 20,
              height: 20,
              borderRadius: 10,
              background: dot,
              border: `3px solid ${COLOR.ink}`,
            }}
          />
        ))}
        <div
          style={{
            marginLeft: 12,
            padding: "4px 18px",
            borderRadius: 10,
            border: `3px solid ${COLOR.ink}`,
            background: COLOR.card,
            fontFamily: "Consolas, monospace",
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          {URL_TEXT + path}
        </div>
      </div>
      <div
        style={{
          position: "relative",
          width: "100%",
          height: CONTENT.height - 4,
          overflow: "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
};

const Intro: React.FC = () => {
  const logo = usePop(4);
  const name = usePop(14);
  const line = usePop(26);
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        gap: 54,
        fontFamily,
      }}
    >
      <Img
        src={asset("favicon.svg")}
        style={{
          width: 300,
          height: 300,
          transform: `scale(${logo}) rotate(${(1 - logo) * -25}deg)`,
        }}
      />
      <div
        style={{
          fontSize: 170,
          lineHeight: 1,
          transform: `translateY(${(1 - name) * 60}px)`,
          opacity: name,
        }}
      >
        gflow
      </div>
      <div
        style={{
          fontSize: 62,
          lineHeight: 1.2,
          textAlign: "center",
          width: 860,
          padding: "36px 24px",
          transform: `scale(${line}) rotate(-2deg)`,
          ...sticker(COLOR.yellow, 14),
        }}
      >
        Meet the new
        <br />
        gflow website
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const card = usePop(2);
  const ask = usePop(16);
  const star = usePop(30);
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        gap: 56,
        fontFamily,
      }}
    >
      <Img
        src={asset("favicon.svg")}
        style={{ width: 190, height: 190, transform: `scale(${card})` }}
      />
      <div
        style={{
          fontSize: 45,
          padding: "30px 36px",
          transform: `scale(${card})`,
          ...sticker(COLOR.card, 12),
        }}
      >
        {URL_TEXT}
      </div>
      <div
        style={{
          fontSize: 78,
          lineHeight: 1.18,
          textAlign: "center",
          width: 900,
          padding: "48px 30px",
          transform: `scale(${ask}) rotate(-2deg)`,
          ...sticker(COLOR.yellow, 16),
        }}
      >
        Using gflow?
        <br />
        Tell us in the comments.
      </div>
      <div
        style={{
          fontSize: 38,
          padding: "20px 34px",
          transform: `scale(${star})`,
          ...sticker(COLOR.green),
        }}
      >
        Star it on GitHub ★
      </div>
    </AbsoluteFill>
  );
};

const FPS = 30;
const frames = (seconds: number) => Math.round(seconds * FPS);
const INTRO = Math.max(75, frames(voice.intro + 0.5));
const OUTRO = Math.max(120, frames(voice.outro + 1.8));

/**
 * The tour is drawn on a 1080x1350 stage. A layout places that stage on the canvas: as it is for a
 * feed (4:5), inside the phone safe area for Shorts (9:16: x 120-960, y 220-1500), and beside a
 * headline panel for a wide screen (16:9).
 */
const STAGE = { width: 1080, height: 1350 };
const FEED_HEADLINE = {
  left: 40,
  top: 46,
  width: 1000,
  height: 150,
  fontSize: 42,
};

const useLayout = () => {
  const { width, height } = useVideoConfig();
  if (width > height) {
    return {
      tour: { x: 924, y: -159, scale: 0.9 },
      card: { x: 528, y: 0, scale: 0.8 },
      headline: { left: 70, top: 390, width: 800, height: 320, fontSize: 62 },
      brand: { left: 70, top: 150, width: 800 },
      url: { left: 70, top: 820, width: 800 },
    };
  }
  if (height > 1500) {
    return {
      tour: { x: 87, y: 284, scale: 0.82 },
      card: { x: 74, y: 330, scale: 0.78 },
      headline: null,
      brand: { left: 120, top: 224, width: 840 },
      url: { left: 120, top: 1414, width: 750 },
    };
  }
  return {
    tour: { x: 0, y: 0, scale: 1 },
    card: { x: 0, y: 0, scale: 1 },
    headline: null,
    brand: null,
    url: null,
  };
};

const Place: React.FC<{
  at: { x: number; y: number; scale: number };
  children: React.ReactNode;
}> = ({ at, children }) => (
  <div
    style={{
      position: "absolute",
      left: at.x,
      top: at.y,
      ...STAGE,
      transform: `scale(${at.scale})`,
      transformOrigin: "0 0",
    }}
  >
    {children}
  </div>
);

/** Logo and address around the tour, on the canvases that have room for them. */
const Frame: React.FC = () => {
  const { brand, url } = useLayout();
  if (!brand || !url) return null;
  const row: React.CSSProperties = {
    position: "absolute",
    display: "flex",
    justifyContent: "center",
    fontFamily,
  };
  return (
    <>
      <div
        style={{
          ...row,
          ...brand,
          alignItems: "center",
          gap: 18,
          fontSize: 64,
        }}
      >
        <Img src={asset("favicon.svg")} style={{ width: 72, height: 72 }} />
        gflow
      </div>
      <div style={{ ...row, ...url }}>
        <div
          style={{
            fontSize: 32,
            padding: "14px 26px",
            ...sticker(COLOR.card, 8),
          }}
        >
          {URL_TEXT}
        </div>
      </div>
    </>
  );
};

type Name = keyof typeof recording;
type Title = { after: number; text: string; fill: string };

/** One recorded take per chapter; a title changes `after` that many seconds into it. */
const CHAPTERS: { name: Name; path: string; titles: Title[] }[] = [
  {
    name: "landing",
    path: "",
    titles: [
      {
        after: 0,
        text: "Google Flow, from your terminal or your AI agent",
        fill: COLOR.blue,
      },
      {
        after: recording.landing.cues.play,
        text: "There's a surprise behind play",
        fill: COLOR.green,
      },
      {
        after: recording.landing.cues.features,
        text: "Video, images, voice. One tool.",
        fill: COLOR.yellow,
      },
    ],
  },
  {
    name: "cookbook",
    path: "/cookbook.html",
    titles: [
      { after: 0, text: "Watch a clip, copy its recipe", fill: COLOR.blue },
    ],
  },
  {
    name: "search",
    path: "/docs",
    titles: [{ after: 0, text: "Search the docs", fill: COLOR.green }],
  },
  {
    name: "mcp",
    path: "/docs/MCP",
    titles: [
      { after: 0, text: "Connect your AI agent over MCP", fill: COLOR.yellow },
    ],
  },
  {
    name: "dark",
    path: "/docs/BROWSER_MODES",
    titles: [{ after: 0, text: "Diagrams, and a dark mode", fill: COLOR.blue }],
  },
];

const STARTS = CHAPTERS.map((_, index) =>
  CHAPTERS.slice(0, index).reduce(
    (sum, chapter) => sum + frames(recording[chapter.name].seconds),
    INTRO,
  ),
);
const TOUR_END =
  STARTS[CHAPTERS.length - 1] +
  frames(recording[CHAPTERS[CHAPTERS.length - 1].name].seconds);
export const WEBSITE_TOUR_FRAMES = TOUR_END + OUTRO;

const TITLES = CHAPTERS.flatMap((chapter, index) =>
  chapter.titles.map((title) => ({
    ...title,
    from: STARTS[index] + frames(title.after),
  })),
);
const CLICKS = CHAPTERS.flatMap((chapter, index) =>
  recording[chapter.name].clicks.map((at) => STARTS[index] + frames(at)),
);

/** The narrator: one line per chapter, one more when the landing page starts to scroll. */
const LINES: { line: keyof typeof voice; at: number }[] = [
  { line: "intro", at: 6 },
  { line: "what", at: STARTS[0] + 6 },
  { line: "play", at: STARTS[0] + frames(recording.landing.cues.play) },
  { line: "features", at: STARTS[0] + frames(recording.landing.cues.features) },
  { line: "cookbook", at: STARTS[1] + 6 },
  { line: "search", at: STARTS[2] + 6 },
  { line: "mcp", at: STARTS[3] + 6 },
  { line: "dark", at: STARTS[4] + 6 },
  { line: "outro", at: TOUR_END + 12 },
];

/** While the landing page waits under the pointer, push in on the play button. */
const PunchIn: React.FC<{
  from: number;
  until: number;
  children: React.ReactNode;
}> = ({ from, until, children }) => {
  const zoom = interpolate(
    useCurrentFrame(),
    [from, from + 0.8 * FPS, until - 20, until],
    [1, 2.3, 2.3, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    },
  );
  return (
    <div style={{ transform: `scale(${zoom})`, transformOrigin: "87.6% 8.6%" }}>
      {children}
    </div>
  );
};

const Tour: React.FC = () => {
  const frame = useCurrentFrame() + INTRO;
  const current =
    CHAPTERS.filter((_, index) => STARTS[index] <= frame).at(-1) ?? CHAPTERS[0];
  return (
    <Browser path={current.path}>
      {CHAPTERS.map((chapter, index) => (
        <Sequence
          key={chapter.name}
          from={STARTS[index] - INTRO}
          durationInFrames={frames(recording[chapter.name].seconds)}
          premountFor={FPS}
        >
          {chapter.name === "landing" ? (
            <PunchIn
              from={frames(recording.landing.cues.play)}
              until={frames(recording.landing.cues.features)}
            >
              <OffthreadVideo
                muted
                src={asset(`${chapter.name}.mp4`)}
                style={{ width: CONTENT.width }}
              />
            </PunchIn>
          ) : (
            <OffthreadVideo
              muted
              src={asset(`${chapter.name}.mp4`)}
              style={{ width: CONTENT.width }}
            />
          )}
        </Sequence>
      ))}
    </Browser>
  );
};

export const WebsiteTour: React.FC = () => {
  const layout = useLayout();
  const headline = (title: (typeof TITLES)[number]) => (
    <Headline
      text={title.text}
      fill={title.fill}
      box={layout.headline ?? FEED_HEADLINE}
    />
  );
  return (
    <AbsoluteFill style={{ color: COLOR.ink }}>
      <Ground />
      <Sequence durationInFrames={INTRO}>
        <Place at={layout.card}>
          <Intro />
        </Place>
      </Sequence>
      <Sequence from={INTRO} durationInFrames={TOUR_END - INTRO}>
        <Frame />
        <Place at={layout.tour}>
          <Tour />
        </Place>
      </Sequence>
      {TITLES.map((title, index) => (
        <Sequence
          key={title.from}
          from={title.from}
          durationInFrames={(TITLES[index + 1]?.from ?? TOUR_END) - title.from}
        >
          {layout.headline ? (
            headline(title)
          ) : (
            <Place at={layout.tour}>{headline(title)}</Place>
          )}
        </Sequence>
      ))}
      <Sequence from={TOUR_END}>
        <Place at={layout.card}>
          <Outro />
        </Place>
      </Sequence>
      <Sound />
    </AbsoluteFill>
  );
};

const Sound: React.FC = () => (
  <>
    {[0, ...STARTS, TOUR_END].map((at) => (
      <Sequence key={at} from={at} durationInFrames={20}>
        <Audio src={asset("sfx/whoosh.wav")} volume={0.2} />
      </Sequence>
    ))}
    {CLICKS.map((at) => (
      <Sequence key={at} from={at} durationInFrames={8}>
        <Audio src={asset("sfx/click.wav")} volume={0.4} />
      </Sequence>
    ))}
    {LINES.map(({ line, at }) => (
      <Sequence key={line} from={at}>
        <Audio
          src={staticFile(`website-tour-voice/${line}.mp3`)}
          volume={1.2}
        />
      </Sequence>
    ))}
  </>
);
