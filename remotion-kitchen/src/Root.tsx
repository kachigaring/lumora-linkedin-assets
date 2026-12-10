import React from "react";
import { Composition } from "remotion";
import { Kitchen } from "./Kitchen";
import { Bottles3 } from "./Bottles3";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="KitchenA" component={Kitchen} durationInFrames={Math.round(30 * 25.4)} fps={30} width={1080} height={1920} defaultProps={{ variant: "A" as const }} />
    <Composition id="KitchenB" component={Kitchen} durationInFrames={Math.round(30 * 25.4)} fps={30} width={1080} height={1920} defaultProps={{ variant: "B" as const }} />
    <Composition id="Bottles3" component={Bottles3} durationInFrames={Math.round(30 * 11.6)} fps={30} width={1080} height={1920} />
  </>
);
