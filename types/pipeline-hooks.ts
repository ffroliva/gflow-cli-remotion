/**
 * Copy variants for the FullPipelinePromo A/B test suite.
 * Each hook defines a different narrative angle for the same 3-act visual.
 */

export interface PipelineHook {
  id: string;

  // ── Intro title card (2s) ──────────────────────────────────────────────────
  title: string;
  subtitle: string;

  // ── Act 1: t2i ────────────────────────────────────────────────────────────
  act1: {
    phaseLabel: string; // browser panel label (top-left badge)
    command: string;    // terminal command shown in caption bar
    revealLabel: string;  // large label on image reveal
    revealSub: string;    // small sublabel
  };

  // ── Act 2: i2i ────────────────────────────────────────────────────────────
  act2: {
    phaseLabel: string;
    command: string;
    leftLabel: string;  // comparison panel left caption
    rightLabel: string; // comparison panel right caption
  };

  // ── Act 3: i2v ────────────────────────────────────────────────────────────
  act3: {
    phaseLabel: string;
    command: string;
    revealLabel: string;
  };

  // ── Closing title card (last 2s) ──────────────────────────────────────────
  cta: string;
}

export const pipelineHooks: PipelineHook[] = [
  // ── 1. Punchy — Twitter / X / short-form ──────────────────────────────────
  {
    id: "punchy",
    title: "AI video.\n3 commands.",
    subtitle: "gflow · text → image → video",
    act1: {
      phaseLabel: "① describe it",
      command: 'gflow image t2i "lone figure at desk, city at night"',
      revealLabel: "IMAGE GENERATED",
      revealSub: "768 × 1376 · Nano Banana 2",
    },
    act2: {
      phaseLabel: "② refine it",
      command: 'gflow image i2i "golden sunrise, same room" --ref act1.jpg',
      leftLabel: "NIGHT",
      rightLabel: "DAWN",
    },
    act3: {
      phaseLabel: "③ animate it",
      command: 'gflow video i2v act1.jpg "time-lapse dawn" --end-image act2.jpg',
      revealLabel: "DONE.",
    },
    cta: "gflow · github.com/ffroliva/gflow-cli",
  },

  // ── 2. LinkedIn — Professional / aspirational ─────────────────────────────
  {
    id: "linkedin",
    title: "From idea\nto animation.",
    subtitle: "In your terminal. No UI required.",
    act1: {
      phaseLabel: "① start with a vision",
      command: 'gflow image t2i "lone figure at desk, city at night"',
      revealLabel: "START WITH WORDS",
      revealSub: "text-to-image · one command",
    },
    act2: {
      phaseLabel: "② refine the mood",
      command: 'gflow image i2i "golden sunrise, same room" --ref act1.jpg',
      leftLabel: "INITIAL FRAME",
      rightLabel: "REFINED MOOD",
    },
    act3: {
      phaseLabel: "③ bring it to life",
      command: 'gflow video i2v act1.jpg "time-lapse dawn" --end-image act2.jpg',
      revealLabel: "ANIMATED.",
    },
    cta: "gflow — drive Google Flow from your terminal",
  },

  // ── 3. Technical — Developer audience ────────────────────────────────────
  {
    id: "technical",
    title: "gflow: Veo + Imagen\nfrom the CLI.",
    subtitle: "t2i · i2i · i2v — fully automated",
    act1: {
      phaseLabel: "① t2i — Nano Banana 2",
      command: 'gflow image t2i "..." --aspect 9:16 --profile promo-profile',
      revealLabel: "768 × 1376 · 9:16",
      revealSub: "Nano Banana 2 · seed 219777",
    },
    act2: {
      phaseLabel: "② i2i — style transfer",
      command: 'gflow image i2i "..." --ref act1.jpg --aspect 9:16',
      leftLabel: "t2i OUTPUT",
      rightLabel: "i2i REFINEMENT",
    },
    act3: {
      phaseLabel: "③ i2v — Veo 3.1 interpolation",
      command: 'gflow video i2v act1.jpg "..." --end-image act2.jpg --model veo-lite',
      revealLabel: "8s · Veo 3.1 Lite",
    },
    cta: "pip install gflow-cli · open source",
  },

  // ── 4. Pain — Problem-solving ─────────────────────────────────────────────
  {
    id: "pain",
    title: "Stop clicking\nthrough Flow.",
    subtitle: "One command. Real results.",
    act1: {
      phaseLabel: "① no more browser tabs",
      command: 'gflow image t2i "your prompt here"',
      revealLabel: "IMAGE. INSTANTLY.",
      revealSub: "no UI · no clicking · no waiting",
    },
    act2: {
      phaseLabel: "② refine with a flag",
      command: 'gflow image i2i "refine it" --ref previous.jpg',
      leftLabel: "BEFORE",
      rightLabel: "AFTER",
    },
    act3: {
      phaseLabel: "③ animate. one command.",
      command: 'gflow video i2v start.jpg "motion prompt" --end-image end.jpg',
      revealLabel: "SHIPPED.",
    },
    cta: "gflow — automate Google Flow from your terminal",
  },
];

export const defaultPipelineHook = pipelineHooks.find((h) => h.id === "linkedin")!;
