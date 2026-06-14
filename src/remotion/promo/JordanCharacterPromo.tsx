import React from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import {
  JORDAN_ASSETS,
  JORDAN_CINEMATIC_BODY_PRESENTATION,
  JORDAN_PROMO_COPY,
  JORDAN_PROMO_MODES,
  type JordanPromoMode,
} from "./jordanCharacterConfig";

export const jordanCharacterPromoSchema = z.object({
  mode: z.enum(JORDAN_PROMO_MODES),
});

export type JordanCharacterPromoProps = z.infer<
  typeof jordanCharacterPromoSchema
>;

const FONT =
  '"Cascadia Code", "JetBrains Mono", "SFMono-Regular", Consolas, monospace';

const COLOR = {
  bg: "#090a0c",
  panel: "#15171b",
  panelSoft: "#1c1f24",
  text: "#f3f0e8",
  dim: "#92979f",
  graphite: "#34383f",
  gold: "#c8a45c",
  goldBright: "#f0cf82",
  green: "#66d49a",
} as const;

const fadeForScene = (frame: number, duration: number): number =>
  interpolate(frame, [0, 18, duration - 18, duration], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

const RacingBackdrop: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const frame = useCurrentFrame();
  const offset = (frame * 9 * intensity) % 260;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: COLOR.bg }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 78% 18%, rgba(200,164,92,0.18), transparent 34%), linear-gradient(155deg, #090a0c 0%, #15171b 52%, #08090b 100%)",
        }}
      />
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          style={{
            position: "absolute",
            width: 1450,
            height: index % 2 === 0 ? 4 : 2,
            background:
              index % 3 === 0
                ? COLOR.gold
                : "rgba(255,255,255,0.10)",
            left: -260 + ((offset + index * 185) % 520),
            top: 170 + index * 230,
            transform: "rotate(-18deg)",
            opacity: 0.3 + (index % 3) * 0.13,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          right: -360,
          bottom: -450,
          width: 1100,
          height: 1100,
          border: `3px solid ${COLOR.gold}55`,
          borderRadius: "50%",
          boxShadow: `0 0 0 85px ${COLOR.gold}0b, 0 0 0 170px ${COLOR.gold}08`,
        }}
      />
    </AbsoluteFill>
  );
};

const Eyebrow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      color: COLOR.goldBright,
      fontFamily: FONT,
      fontSize: 25,
      fontWeight: 700,
      letterSpacing: 5,
      textTransform: "uppercase",
    }}
  >
    {children}
  </div>
);

const Header: React.FC<{
  eyebrow: string;
  title: string;
  subtitle?: string;
}> = ({ eyebrow, title, subtitle }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
    <Eyebrow>{eyebrow}</Eyebrow>
    <div
      style={{
        color: COLOR.text,
        fontFamily: FONT,
        fontSize: 67,
        fontWeight: 700,
        lineHeight: 1.08,
        letterSpacing: -3,
      }}
    >
      {title}
    </div>
    {subtitle ? (
      <div
        style={{
          color: COLOR.dim,
          fontFamily: FONT,
          fontSize: 28,
          lineHeight: 1.45,
        }}
      >
        {subtitle}
      </div>
    ) : null}
  </div>
);

const IntroScene: React.FC<{
  duration: number;
  cinematic?: boolean;
}> = ({ duration, cinematic = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const title = cinematic
    ? JORDAN_PROMO_COPY.cinematicHook
    : JORDAN_PROMO_COPY.technicalHook;

  return (
    <AbsoluteFill style={{ opacity: fadeForScene(frame, duration) }}>
      <RacingBackdrop intensity={cinematic ? 1.35 : 0.7} />
      <AbsoluteFill
        style={{
          padding: "150px 74px 130px",
          boxSizing: "border-box",
          justifyContent: "space-between",
        }}
      >
        <Eyebrow>gflow-cli / Character</Eyebrow>
        <div
          style={{
            transform: `translateY(${interpolate(entrance, [0, 1], [80, 0])}px)`,
            opacity: entrance,
          }}
        >
          <div
            style={{
              color: COLOR.text,
              fontFamily: FONT,
              fontSize: cinematic ? 120 : 76,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: -5,
              maxWidth: 930,
            }}
          >
            {title}
          </div>
          <div
            style={{
              width: 220,
              height: 8,
              background: COLOR.gold,
              marginTop: 44,
            }}
          />
        </div>
        <div
          style={{
            color: COLOR.dim,
            fontFamily: FONT,
            fontSize: 25,
            letterSpacing: 2,
          }}
        >
          REAL CHARACTER REFERENCES / GFLOW 0.19.0
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const TerminalScene: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const command = JORDAN_PROMO_COPY.createCommand;
  const typeEnd = 125;
  const chars = Math.floor(
    command.length *
      interpolate(frame, [15, typeEnd], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
  );
  const outputOpacity = interpolate(frame, [typeEnd + 10, typeEnd + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blink = Math.floor(frame / 14) % 2 === 0;

  return (
    <AbsoluteFill style={{ opacity: fadeForScene(frame, duration) }}>
      <RacingBackdrop intensity={0.45} />
      <AbsoluteFill style={{ padding: "110px 58px", boxSizing: "border-box" }}>
        <Header
          eyebrow="01 / create"
          title="One command builds the identity."
          subtitle="Face, body, voice, and personality become one reusable Character."
        />
        <div
          style={{
            marginTop: 75,
            background: "rgba(9,10,12,0.96)",
            border: `1px solid ${COLOR.graphite}`,
            borderRadius: 24,
            padding: "34px 34px 38px",
            boxShadow: "0 34px 90px rgba(0,0,0,0.48)",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 11,
              marginBottom: 34,
            }}
          >
            {["#ff6b62", "#e7b84b", "#57c36b"].map((color) => (
              <div
                key={color}
                style={{ width: 14, height: 14, borderRadius: "50%", background: color }}
              />
            ))}
            <div
              style={{
                color: COLOR.dim,
                fontFamily: FONT,
                fontSize: 19,
                marginLeft: 16,
              }}
            >
              ~/promo
            </div>
          </div>
          <pre
            style={{
              margin: 0,
              minHeight: 350,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
              color: COLOR.text,
              fontFamily: FONT,
              fontSize: 25,
              lineHeight: 1.65,
            }}
          >
            <span style={{ color: COLOR.goldBright }}>$ </span>
            {command.slice(0, chars)}
            <span style={{ opacity: blink ? 1 : 0, color: COLOR.goldBright }}>_</span>
          </pre>
          <div
            style={{
              opacity: outputOpacity,
              borderTop: `1px solid ${COLOR.graphite}`,
              paddingTop: 28,
              color: COLOR.green,
              fontFamily: FONT,
              fontSize: 23,
              lineHeight: 1.65,
            }}
          >
            OK {JORDAN_PROMO_COPY.createdLabel}
            <br />
            <span style={{ color: COLOR.dim }}>2 references saved / voice Orus</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const FaceScene: React.FC<{
  duration: number;
  cinematic?: boolean;
}> = ({ duration, cinematic = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame: frame - 8, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill style={{ opacity: fadeForScene(frame, duration) }}>
      <RacingBackdrop intensity={cinematic ? 1.1 : 0.55} />
      <AbsoluteFill
        style={{
          padding: cinematic ? "100px 54px" : "105px 62px",
          boxSizing: "border-box",
        }}
      >
        <Header
          eyebrow={cinematic ? "Jordan / identity" : "02 / face reference"}
          title={cinematic ? "Calm under pressure." : "Lock the face first."}
          subtitle={cinematic ? undefined : JORDAN_PROMO_COPY.faceLabel}
        />
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: cinematic ? 920 : 900,
              height: cinematic ? 1080 : 900,
              borderRadius: 34,
              overflow: "hidden",
              border: `2px solid ${COLOR.gold}88`,
              background: COLOR.panel,
              boxShadow: "0 40px 130px rgba(0,0,0,0.6)",
              transform: `scale(${interpolate(reveal, [0, 1], [0.9, 1])})`,
              opacity: reveal,
            }}
          >
            <Img
              src={staticFile(JORDAN_ASSETS.face)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center",
              }}
            />
          </div>
        </div>
        <div
          style={{
            color: COLOR.goldBright,
            fontFamily: FONT,
            fontSize: 25,
            textAlign: "right",
          }}
        >
          JORDAN / SLOT 0
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const TechnicalBodyScene: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [8, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: fadeForScene(frame, duration) }}>
      <RacingBackdrop intensity={0.45} />
      <AbsoluteFill style={{ padding: "105px 58px", boxSizing: "border-box" }}>
        <Header
          eyebrow="03 / body reference"
          title="The face seeds every angle."
          subtitle={JORDAN_PROMO_COPY.bodyLabel}
        />
        <div
          style={{
            marginTop: 70,
            background: COLOR.panel,
            border: `2px solid ${COLOR.gold}66`,
            borderRadius: 30,
            padding: 18,
            opacity: reveal,
            transform: `translateY(${(1 - reveal) * 55}px)`,
            boxShadow: "0 40px 110px rgba(0,0,0,0.55)",
          }}
        >
          <Img
            src={staticFile(JORDAN_ASSETS.body)}
            style={{ width: "100%", borderRadius: 20, display: "block" }}
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              color: COLOR.dim,
              fontFamily: FONT,
              fontSize: 20,
              textAlign: "center",
              padding: "24px 10px 10px",
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            <span>front</span>
            <span>three-quarter</span>
            <span>back</span>
          </div>
        </div>
        <div
          style={{
            marginTop: 55,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
          }}
        >
          {["Graphite + gold", "No team branding"].map((value) => (
            <div
              key={value}
              style={{
                borderLeft: `5px solid ${COLOR.gold}`,
                background: COLOR.panelSoft,
                color: COLOR.text,
                fontFamily: FONT,
                fontSize: 23,
                padding: "22px 20px",
              }}
            >
              {value}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CinematicBodyScene: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({
    frame,
    fps,
    config: { damping: 17, stiffness: 110 },
  });

  return (
    <AbsoluteFill style={{ opacity: fadeForScene(frame, duration) }}>
      <RacingBackdrop intensity={1.5} />
      <AbsoluteFill style={{ padding: "95px 46px 80px", boxSizing: "border-box" }}>
        <Header eyebrow="Built for every angle" title="One identity. Three views." />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 45,
          }}
        >
          <div
            style={{
              width: "100%",
              overflow: "hidden",
              borderRadius: 30,
              border: `2px solid ${COLOR.gold}88`,
              background: "#f4f4f2",
              opacity: reveal,
              transform: `translateY(${(1 - reveal) * 70}px) scale(${interpolate(
                reveal,
                [0, 1],
                [0.94, 1],
              )})`,
              boxShadow: "0 30px 90px rgba(0,0,0,0.55)",
            }}
          >
            <Img
              src={staticFile(JORDAN_ASSETS.body)}
              style={{
                width: "100%",
                height: 760,
                display: "block",
                objectFit: JORDAN_CINEMATIC_BODY_PRESENTATION.objectFit,
              }}
            />
          </div>
          <div
            style={{
              width: "100%",
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              color: COLOR.dim,
              fontFamily: FONT,
              fontSize: 21,
              letterSpacing: 2,
              textAlign: "center",
              textTransform: "uppercase",
              marginTop: 24,
              opacity: reveal,
            }}
          >
            <span>front</span>
            <span>three-quarter</span>
            <span>back</span>
          </div>
        </div>
        <div
          style={{
            color: COLOR.goldBright,
            fontFamily: FONT,
            fontSize: 24,
            letterSpacing: 4,
            textAlign: "center",
          }}
        >
          GRAPHITE / GOLD / UNBRANDED
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const IdentityScene: React.FC<{
  duration: number;
  cinematic?: boolean;
}> = ({ duration, cinematic = false }) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [10, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const traits = ["analytical", "decisive", "agile", "quietly confident"];

  return (
    <AbsoluteFill style={{ opacity: fadeForScene(frame, duration) }}>
      <RacingBackdrop intensity={cinematic ? 1.25 : 0.55} />
      <AbsoluteFill style={{ padding: "115px 62px", boxSizing: "border-box" }}>
        <Header
          eyebrow={cinematic ? "Identity is more than appearance" : "04 / metadata"}
          title="Jordan is ready."
          subtitle={cinematic ? undefined : "The Character stores how he looks, sounds, and acts."}
        />
        <div
          style={{
            marginTop: 75,
            display: "grid",
            gridTemplateColumns: cinematic ? "1fr" : "1fr 1fr",
            gap: 24,
            opacity: reveal,
          }}
        >
          <div
            style={{
              background: "rgba(21,23,27,0.96)",
              border: `1px solid ${COLOR.gold}66`,
              borderRadius: 26,
              padding: "38px 34px",
            }}
          >
            <Eyebrow>Voice</Eyebrow>
            <div
              style={{
                color: COLOR.text,
                fontFamily: FONT,
                fontSize: 50,
                fontWeight: 700,
                marginTop: 22,
              }}
            >
              Orus
            </div>
            <div
              style={{
                color: COLOR.dim,
                fontFamily: FONT,
                fontSize: 25,
                marginTop: 12,
              }}
            >
              firm / mid-low
            </div>
          </div>
          <div
            style={{
              background: "rgba(21,23,27,0.96)",
              border: `1px solid ${COLOR.graphite}`,
              borderRadius: 26,
              padding: "38px 34px",
            }}
          >
            <Eyebrow>Character</Eyebrow>
            <div
              style={{
                color: COLOR.text,
                fontFamily: FONT,
                fontSize: 36,
                fontWeight: 700,
                marginTop: 22,
              }}
            >
              Jordan
            </div>
            <div
              style={{
                color: COLOR.dim,
                fontFamily: FONT,
                fontSize: 22,
                marginTop: 12,
                overflowWrap: "anywhere",
              }}
            >
              bd0e34ca...f50f
            </div>
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 18,
            marginTop: 26,
            opacity: reveal,
          }}
        >
          {traits.map((trait, index) => (
            <div
              key={trait}
              style={{
                color: index === 3 ? COLOR.goldBright : COLOR.text,
                background: index === 3 ? `${COLOR.gold}22` : COLOR.panelSoft,
                borderLeft: `5px solid ${index === 3 ? COLOR.gold : COLOR.graphite}`,
                fontFamily: FONT,
                fontSize: 25,
                padding: "24px 22px",
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              {trait}
            </div>
          ))}
        </div>
        {cinematic ? (
          <div
            style={{
              marginTop: 55,
              color: COLOR.dim,
              fontFamily: FONT,
              fontSize: 24,
              lineHeight: 1.55,
            }}
          >
            <span style={{ color: COLOR.goldBright }}>$ </span>
            gflow character create --name Jordan --voice Orus
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CloserScene: React.FC<{
  duration: number;
  mode: JordanPromoMode;
}> = ({ duration, mode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame, fps, config: { damping: 18, stiffness: 105 } });
  const closer =
    mode === "technical"
      ? JORDAN_PROMO_COPY.technicalCloser
      : JORDAN_PROMO_COPY.cinematicCloser;

  return (
    <AbsoluteFill style={{ opacity: fadeForScene(frame, duration) }}>
      <RacingBackdrop intensity={mode === "cinematic" ? 1.5 : 0.75} />
      <AbsoluteFill
        style={{
          padding: "135px 70px",
          boxSizing: "border-box",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(reveal, [0, 1], [0.92, 1])})`,
            opacity: reveal,
          }}
        >
          <Eyebrow>gflow-cli / Character</Eyebrow>
          <div
            style={{
              color: COLOR.text,
              fontFamily: FONT,
              fontSize: mode === "cinematic" ? 92 : 80,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: -4,
              marginTop: 35,
            }}
          >
            {closer}
          </div>
          <div
            style={{
              width: "100%",
              height: 2,
              background: `linear-gradient(90deg, ${COLOR.gold}, transparent)`,
              margin: "60px 0 42px",
            }}
          />
          <div
            style={{
              color: COLOR.goldBright,
              fontFamily: FONT,
              fontSize: 29,
            }}
          >
            {JORDAN_PROMO_COPY.repository}
          </div>
          <div
            style={{
              color: COLOR.dim,
              fontFamily: FONT,
              fontSize: 24,
              marginTop: 24,
            }}
          >
            open source / terminal first
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const TechnicalTimeline: React.FC = () => (
  <>
    <Sequence durationInFrames={90}>
      <IntroScene duration={90} />
    </Sequence>
    <Sequence from={90} durationInFrames={210}>
      <TerminalScene duration={210} />
    </Sequence>
    <Sequence from={300} durationInFrames={180}>
      <FaceScene duration={180} />
    </Sequence>
    <Sequence from={480} durationInFrames={210}>
      <TechnicalBodyScene duration={210} />
    </Sequence>
    <Sequence from={690} durationInFrames={180}>
      <IdentityScene duration={180} />
    </Sequence>
    <Sequence from={870} durationInFrames={180}>
      <CloserScene duration={180} mode="technical" />
    </Sequence>
  </>
);

const CinematicTimeline: React.FC = () => (
  <>
    <Sequence durationInFrames={90}>
      <IntroScene duration={90} cinematic />
    </Sequence>
    <Sequence from={90} durationInFrames={165}>
      <FaceScene duration={165} cinematic />
    </Sequence>
    <Sequence from={255} durationInFrames={225}>
      <CinematicBodyScene duration={225} />
    </Sequence>
    <Sequence from={480} durationInFrames={150}>
      <IdentityScene duration={150} cinematic />
    </Sequence>
    <Sequence from={630} durationInFrames={120}>
      <CloserScene duration={120} mode="cinematic" />
    </Sequence>
  </>
);

export const JordanCharacterPromo: React.FC<JordanCharacterPromoProps> = ({
  mode,
}) => (
  <AbsoluteFill style={{ background: COLOR.bg }}>
    {mode === "technical" ? <TechnicalTimeline /> : <CinematicTimeline />}
  </AbsoluteFill>
);
