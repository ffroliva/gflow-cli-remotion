import { Composition } from "remotion";
import { PromoMaster, promoMasterSchema } from "./promo/PromoMaster";
import { PromoSocial, promoSocialSchema } from "./promo/PromoSocial";
import { ReadmeLoop, readmeLoopSchema } from "./promo/ReadmeLoop";
import { Terminal, terminalSchema, terminalDuration } from "./promo/Terminal";
import {
  FPS,
  MASTER,
  SOCIAL,
  README_LOOP,
  MASTER_DURATION,
  SOCIAL_DURATION,
  README_DURATION,
} from "../../types/constants";
import {
  DirectLineExplainer,
  directLineSchema,
} from "./explainer/DirectLineExplainer";
import { TOTAL_FRAMES } from "./explainer/timing";

import {
  FlowAvatarTV,
  TOTAL_FRAMES as AVATAR_FRAMES,
} from "./flow-avatar/FlowAvatarTV";

import { WebsiteTour, WEBSITE_TOUR_FRAMES } from "./website-tour/WebsiteTour";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="WebsiteTour"
        component={WebsiteTour}
        durationInFrames={WEBSITE_TOUR_FRAMES}
        fps={30}
        width={1080}
        height={1350}
      />
      <Composition
        id="WebsiteTourVertical"
        component={WebsiteTour}
        durationInFrames={WEBSITE_TOUR_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="WebsiteTourLandscape"
        component={WebsiteTour}
        durationInFrames={WEBSITE_TOUR_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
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
        id="DirectLineExplainer"
        component={DirectLineExplainer}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={MASTER.width}
        height={MASTER.height}
        schema={directLineSchema}
        defaultProps={{ orientation: "landscape" as const, audio: true }}
      />
      <Composition
        id="DirectLineExplainerSocial"
        component={DirectLineExplainer}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={SOCIAL.width}
        height={SOCIAL.height}
        schema={directLineSchema}
        defaultProps={{ orientation: "portrait" as const, audio: true }}
      />
      <Composition
        id="FlowAvatarTV"
        component={FlowAvatarTV}
        durationInFrames={AVATAR_FRAMES}
        fps={24}
        width={1920}
        height={1080}
      />
    </>
  );
};
