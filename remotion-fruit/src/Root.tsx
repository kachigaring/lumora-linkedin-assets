import React from "react";
import { Composition } from "remotion";
import { FruitShort } from "./FruitShort";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="FruitShort"
      component={FruitShort}
      durationInFrames={15 * 30}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
