import { Composition } from "remotion";
import { PromoMaster, promoMasterSchema } from "./promo/PromoMaster";
import { PromoSocial, promoSocialSchema } from "./promo/PromoSocial";
import { ReadmeLoop, readmeLoopSchema } from "./promo/ReadmeLoop";
import {
  Terminal,
  terminalSchema,
  terminalDuration,
} from "./promo/Terminal";
import {
  GflowIntroShort,
  gflowIntroShortSchema,
  GFLOW_INTRO_SHORT_DURATION,
  GFLOW_INTRO_SHORT_SIZE,
} from "./promo/GflowIntroShort";
import { MaintainerIntro, MAINTAINER_INTRO_DURATION, maintainerIntroSchema } from "./promo/MaintainerIntro";
import { GflowMovieShort, GFLOW_MOVIE_SHORT_DURATION, gflowMovieShortSchema } from "./promo/GflowMovieShort";
import {
  FPS,
  MASTER,
  SOCIAL,
  README_LOOP,
  MASTER_DURATION,
  SOCIAL_DURATION,
  README_DURATION,
} from "../../types/constants";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PromoMaster"
        component={PromoMaster}
        durationInFrames={MASTER_DURATION}
        fps={FPS}
        width={MASTER.width}
        height={MASTER.height}
        schema={promoMasterSchema}
        defaultProps={{
          runDir: "",
          hookId: undefined,
          hookTitle: undefined,
          hookSubtitle: undefined,
        }}
      />
      <Composition
        id="PromoSocial"
        component={PromoSocial}
        durationInFrames={SOCIAL_DURATION}
        fps={FPS}
        width={SOCIAL.width}
        height={SOCIAL.height}
        schema={promoSocialSchema}
        defaultProps={{
          runDir: "",
          hookId: "pov",
          hookTitle: undefined,
          hookSubtitle: undefined,
        }}
      />
      <Composition
        id="ReadmeLoop"
        component={ReadmeLoop}
        durationInFrames={README_DURATION}
        fps={FPS}
        width={README_LOOP.width}
        height={README_LOOP.height}
        schema={readmeLoopSchema}
        defaultProps={{ runDir: "", caption: undefined }}
      />
      <Composition
        id="Terminal"
        component={Terminal}
        durationInFrames={terminalDuration()}
        fps={FPS}
        width={MASTER.width}
        height={MASTER.height}
        schema={terminalSchema}
        defaultProps={{ rowFrames: 13 }}
      />
      <Composition
        id="GflowIntroShort"
        component={GflowIntroShort}
        durationInFrames={GFLOW_INTRO_SHORT_DURATION}
        fps={FPS}
        width={GFLOW_INTRO_SHORT_SIZE.width}
        height={GFLOW_INTRO_SHORT_SIZE.height}
        schema={gflowIntroShortSchema}
        defaultProps={{ avatarSrc: undefined, resultSrc: undefined }}
      />
      <Composition
        id="GflowMovieShort"
        component={GflowMovieShort}
        durationInFrames={GFLOW_MOVIE_SHORT_DURATION}
        fps={FPS}
        width={GFLOW_INTRO_SHORT_SIZE.width}
        height={GFLOW_INTRO_SHORT_SIZE.height}
        schema={gflowMovieShortSchema}
        defaultProps={{ avatarSrc: undefined, sceneSrcs: undefined }}
      />
      <Composition
        id="MaintainerIntro"
        component={MaintainerIntro}
        durationInFrames={MAINTAINER_INTRO_DURATION}
        fps={FPS}
        width={1920}
        height={1080}
        schema={maintainerIntroSchema}
        defaultProps={{ avatarSrc: undefined }}
      />
    </>
  );
};
