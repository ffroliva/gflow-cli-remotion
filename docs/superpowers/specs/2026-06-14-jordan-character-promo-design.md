# Jordan Character Promo Design

## Goal

Create two reviewable vertical promo videos that demonstrate `gflow character`
using Jordan, a new photorealistic fictional Formula-style racing driver:

1. A technical CLI walkthrough.
2. A cinematic character reveal.

Both videos must use the same real Character references and generated outputs,
use the term **Character** exclusively, and make no Avatar or Google experiment
claims.

## Jordan

Jordan is a fair-skinned man in his mid-30s with an athletic build, short dark
blond hair, subtle stubble, intelligent focused eyes, and a calm, confident
expression. He wears a premium unbranded graphite racing suit with restrained
metallic-gold panels and piping. No real team marks, sponsor logos, car liveries,
or Formula 1 branding appear.

Personality:

> Experienced Formula-style racing driver. Calm under pressure, analytical,
> decisive, intelligent, agile, and quietly confident. Speaks with concise
> authority and strategic clarity.

Voice: `Orus` (male, firm, mid-low pitch).

## Source Generation

Create Jordan once in the existing promo project with two credited Character
generation steps:

- Face prompt: a neutral photorealistic head-and-shoulders identity reference.
- Body prompt: an athletic driver in an unbranded graphite-and-gold racing suit.

Generate two additional portrait stills using Jordan as a Character reference:

- Paddock: Jordan walking toward the garage before a race, helmet in hand.
- Cockpit: Jordan seated in a fictional open-wheel race car before launch.

The two videos reuse these four real assets. No synthetic mock output is shown.

## Cut A: Technical Walkthrough

Format: 1080x1920, 30 fps, approximately 35 seconds.

1. Hook: `Build a reusable Character from the terminal.`
2. Type the real `gflow character create` command.
3. Reveal the face reference with `slot 0 - identity`.
4. Reveal the seeded front/side/back body sheet with
   `slot 1 - face-seeded body reference`.
5. Show the successful CLI result and Jordan's Character metadata.
6. Type a real `gflow image t2i ... --reference-entity ...` command.
7. Reveal the paddock and cockpit outputs side by side.
8. Close: `Create once. Direct every shot.` and the repository URL.

The visual language follows the current developer-native Remotion theme:
near-black panels, monospace type, restrained motion, graphite surfaces, and a
gold accent specific to Jordan.

## Cut B: Cinematic Reveal

Format: 1080x1920, 30 fps, approximately 25 seconds.

1. Hook: `Meet Jordan.`
2. Fast face-to-body identity build.
3. Transition from the body reference into the paddock output.
4. Transition into the cockpit output with labels emphasizing one reusable
   Character across different shots.
5. Brief CLI proof card showing `gflow character create` and
   `--reference-entity`.
6. Close: `One Character. Every shot.` and the repository URL.

This cut prioritizes visual impact while retaining enough terminal evidence to
show that the workflow is real.

## Remotion Architecture

Add a focused `JordanCharacterPromo` module with a `mode` prop of `technical`
or `cinematic`. Shared primitives own asset presentation, labels, command
typing, and the final card. The composition root registers two IDs:

- `JordanCharacter-Technical`
- `JordanCharacter-Cinematic`

Assets live under `public/promo/jordan-001/` with stable semantic names and a
small metadata JSON file recording the Character entity and generation source.
The render implementation never embeds local absolute paths or private profile
data.

## Verification

- Unit tests assert composition constants, supported modes, exact approved
  terminology, and the absence of `avatar`, real-team, and real-sponsor copy.
- Type checking and linting must pass.
- Remotion must select both registered compositions.
- Representative frames from each beat are rendered and visually inspected.
- Both complete MP4 cuts are rendered for user review.

## Scope

This work creates Jordan and the two Character promo cuts only. The separate
generation-catalog and storage promo remains a later video.
