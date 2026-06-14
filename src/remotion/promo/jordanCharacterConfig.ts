export const JORDAN_PROMO_FPS = 30;
export const JORDAN_PROMO_WIDTH = 1080;
export const JORDAN_PROMO_HEIGHT = 1920;

export const JORDAN_PROMO_MODES = ["technical", "cinematic"] as const;
export type JordanPromoMode = (typeof JORDAN_PROMO_MODES)[number];

export const JORDAN_PROMO_DURATIONS: Record<JordanPromoMode, number> = {
  technical: 35 * JORDAN_PROMO_FPS,
  cinematic: 25 * JORDAN_PROMO_FPS,
};

export const JORDAN_COMPOSITIONS = [
  {
    id: "JordanCharacter-Technical",
    mode: "technical",
    durationInFrames: JORDAN_PROMO_DURATIONS.technical,
  },
  {
    id: "JordanCharacter-Cinematic",
    mode: "cinematic",
    durationInFrames: JORDAN_PROMO_DURATIONS.cinematic,
  },
] as const;

export const JORDAN_ASSETS = {
  face: "promo/jordan-001/face.jpg",
  body: "promo/jordan-001/body-triptych.jpg",
} as const;

export const JORDAN_CINEMATIC_BODY_PRESENTATION = {
  layout: "single-triptych",
  objectFit: "contain",
} as const;

export const JORDAN_PROMO_COPY = {
  technicalHook: "Build a reusable Character from the terminal.",
  cinematicHook: "Meet Jordan.",
  faceLabel: "slot 0 - identity",
  bodyLabel: "slot 1 - face-seeded body reference",
  createdLabel: "Character created: Jordan",
  consistencyLabel: "one Character - different shots",
  technicalCloser: "Create once. Direct every shot.",
  cinematicCloser: "One Character. Every shot.",
  repository: "github.com/ffroliva/gflow-cli",
  createCommand:
    "gflow character create --project $PROJECT --name Jordan \\\n" +
    '  --face-prompt "photorealistic racing driver portrait" \\\n' +
    '  --body-prompt "graphite and gold racing suit" --voice Orus',
} as const;
