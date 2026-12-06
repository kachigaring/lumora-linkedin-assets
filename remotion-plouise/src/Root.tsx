import React from "react";
import { Composition, staticFile, continueRender, delayRender } from "remotion";
import { PLouise } from "./PLouise";

const FPS = 30;
const DUR = 21.3;

export const RemotionRoot: React.FC = () => {
  const [words, setWords] = React.useState<any[] | null>(null);
  const [handle] = React.useState(() => delayRender());
  React.useEffect(() => {
    fetch(staticFile("words.json")).then((r) => r.json()).then((w) => { setWords(w); continueRender(handle); });
  }, [handle]);
  return (
    <Composition
      id="PLouise"
      component={PLouise}
      durationInFrames={Math.round(FPS * DUR)}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{ words: words ?? [] }}
    />
  );
};
