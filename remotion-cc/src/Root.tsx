import React from "react";
import { Composition, staticFile, continueRender, delayRender } from "remotion";
import { CCAd } from "./CCAd";

export const RemotionRoot: React.FC = () => {
  const [words, setWords] = React.useState<any[]>([]);
  const [handle] = React.useState(() => delayRender());
  React.useEffect(() => {
    fetch(staticFile("words.json")).then((r) => r.json()).then((w) => { setWords(w); continueRender(handle); });
  }, [handle]);
  return <Composition id="CCAd" component={CCAd} durationInFrames={Math.round(30 * 28.3)} fps={30} width={1080} height={1920} defaultProps={{ words }} />;
};
