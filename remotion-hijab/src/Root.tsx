import React from "react";
import { Composition } from "remotion";
import { HijabShort } from "./HijabShort";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="HijabShort"
      component={HijabShort}
      durationInFrames={14 * 30}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
