import React from "react";
import { Composition } from "remotion";
import { PremiumCC } from "./PremiumCC";

export const RemotionRoot: React.FC = () => (
  <Composition id="PremiumCC" component={PremiumCC} durationInFrames={Math.round(30 * 28.3)} fps={30} width={1080} height={1920} />
);
