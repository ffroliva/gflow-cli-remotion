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
import { V0111Announcement, v0111Schema } from "./v0111/V0111Announcement";
import { TOTAL_FRAMES as V0111_FRAMES } from "./v0111/timing";
import { V0115Announcement, v0115Schema } from "./v0115/V0115Announcement";
import { TOTAL_FRAMES as V0115_FRAMES } from "./v0115/timing";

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
        id="V0111Announcement"
        component={V0111Announcement}
        durationInFrames={V0111_FRAMES}
        fps={FPS}
        width={MASTER.width}
        height={MASTER.height}
        schema={v0111Schema}
        defaultProps={{ orientation: "landscape" as const, audio: true }}
      />
      <Composition
        id="V0111AnnouncementVertical"
        component={V0111Announcement}
        durationInFrames={V0111_FRAMES}
        fps={FPS}
        width={SOCIAL.width}
        height={SOCIAL.height}
        schema={v0111Schema}
        defaultProps={{ orientation: "portrait" as const, audio: true }}
      />
      <Composition
        id="V0115Announcement"
        component={V0115Announcement}
        durationInFrames={V0115_FRAMES}
        fps={FPS}
        width={MASTER.width}
        height={MASTER.height}
        schema={v0115Schema}
        defaultProps={{ orientation: "landscape" as const, audio: true }}
      />
      <Composition
        id="V0115AnnouncementVertical"
        component={V0115Announcement}
        durationInFrames={V0115_FRAMES}
        fps={FPS}
        width={SOCIAL.width}
        height={SOCIAL.height}
        schema={v0115Schema}
        defaultProps={{ orientation: "portrait" as const, audio: true }}
      />
    </>
  );
};
