import React from "react";
import { Composition } from "remotion";
import { Kitchen } from "./Kitchen";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="KitchenA" component={Kitchen} durationInFrames={Math.round(30 * 25.4)} fps={30} width={1080} height={1920} defaultProps={{ variant: "A" as const }} />
    <Composition id="KitchenB" component={Kitchen} durationInFrames={Math.round(30 * 25.4)} fps={30} width={1080} height={1920} defaultProps={{ variant: "B" as const }} />
  </>
);
