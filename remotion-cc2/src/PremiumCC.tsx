import React from "react";
import { AbsoluteFill, OffthreadVideo, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Sequence, Easing } from "remotion";

const GOLD = "#d9b870";
const sans = "'Helvetica Neue', Arial, sans-serif";

// clean phrase captions timed to the VO
const PHRASES: { s: number; e: number; t: string }[] = [
  { s: 2.8, e: 7.5, t: "a 3-in-1 selfie stick, tripod & stand" },
  { s: 7.9, e: 9.5, t: "extend it for selfies" },
  { s: 9.5, e: 12.5, t: "fold out the legs — film hands-free" },
  { s: 12.5, e: 16.0, t: "prop it at any height for flat-lays & demos" },
  { s: 16.2, e: 19.0, t: "folds up tiny for your bag" },
  { s: 19.3, e: 23.3, t: "it made my videos so much better" },
];

// b-roll segments: [sceneStart, sceneEnd, brollStartSec]
const B = (fps: number, a: number, b: number, from: number) => ({ from: Math.round(a * fps), dur: Math.round((b - a) * fps), start: from });

const Scrim: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.5) 100%)" }} />
);

const BRoll: React.FC<{ start: number }> = ({ start }) => (
  <OffthreadVideo src={staticFile("broll.mp4")} startFrom={Math.round(start * 30)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
);

export const PremiumCC: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const phrase = PHRASES.find((p) => t >= p.s && t < p.e);

  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: sans }}>
      {/* ---- visual track ---- */}
      {/* S1 hook — b-roll setup */}
      <Sequence from={0} durationInFrames={Math.round(2.7 * fps)}>
        <AbsoluteFill><BRoll start={0.2} /><Scrim /></AbsoluteFill>
      </Sequence>
      {/* S2 reveal — product on backdrop */}
      <Sequence from={Math.round(2.7 * fps)} durationInFrames={Math.round((7.6 - 2.7) * fps)}>
        <Reveal />
      </Sequence>
      {/* S3 usage */}
      <Sequence from={Math.round(7.6 * fps)} durationInFrames={Math.round((16.1 - 7.6) * fps)}>
        <AbsoluteFill><BRoll start={6.5} /><Scrim /></AbsoluteFill>
      </Sequence>
      {/* S4 compact */}
      <Sequence from={Math.round(16.1 * fps)} durationInFrames={Math.round((19.3 - 16.1) * fps)}>
        <AbsoluteFill><BRoll start={2.0} /><Scrim /></AbsoluteFill>
      </Sequence>
      {/* S5 hero usage */}
      <Sequence from={Math.round(19.3 * fps)} durationInFrames={Math.round((23.5 - 19.3) * fps)}>
        <AbsoluteFill><BRoll start={10.5} /><Scrim /></AbsoluteFill>
      </Sequence>
      {/* S6 CTA — product on backdrop */}
      <Sequence from={Math.round(23.5 * fps)} durationInFrames={Math.round((28.3 - 23.5) * fps)}>
        <CTA />
      </Sequence>

      {/* ---- hook title (S1) ---- */}
      <Sequence from={0} durationInFrames={Math.round(2.7 * fps)}>
        <Hook />
      </Sequence>

      {/* ---- captions ---- */}
      {phrase && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 300 }}>
          <Caption key={phrase.s} text={phrase.t} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 2, fps, config: { damping: 18 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 18}px)` }}>
        <div style={{ color: "#fff", fontSize: 40, fontWeight: 300, letterSpacing: 2, opacity: 0.9 }}>if you make content,</div>
        <div style={{ color: "#fff", fontSize: 82, fontWeight: 700, letterSpacing: -1, marginTop: 8, textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}>you need this</div>
        <div style={{ width: 70, height: 2, background: GOLD, margin: "22px auto 0" }} />
      </div>
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 20, mass: 0.5 } });
  return (
    <div style={{ opacity: a, transform: `translateY(${(1 - a) * 12}px)`, maxWidth: 880, textAlign: "center", color: "#fff", fontSize: 50, fontWeight: 500, lineHeight: 1.25, letterSpacing: 0.3, textShadow: "0 3px 18px rgba(0,0,0,0.7)", padding: "0 40px" }}>
      {text}
    </div>
  );
};

const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const z = interpolate(frame, [0, durationInFrames], [1.05, 1.18], { easing: Easing.inOut(Easing.ease) });
  const rot = interpolate(frame, [0, durationInFrames], [-4, 3]);
  const a = spring({ frame: frame - 2, fps, config: { damping: 18 } });
  const chip = spring({ frame: frame - 14, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ background: "#0a0a0d" }}>
      <Img src={staticFile("backdrop.png")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.9 }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Img src={staticFile("prod.png")} style={{ width: 620, opacity: a, transform: `scale(${z}) rotate(${rot}deg)`, filter: "drop-shadow(0 40px 70px rgba(0,0,0,0.7))" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 230 }}>
        <div style={{ opacity: chip, letterSpacing: 8, color: GOLD, fontSize: 34, fontWeight: 600 }}>3&nbsp;·&nbsp;IN&nbsp;·&nbsp;1</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 2, fps, config: { damping: 18 } });
  const btn = spring({ frame: frame - 16, fps, config: { damping: 15 } });
  const bob = Math.sin(frame / 7) * 7;
  return (
    <AbsoluteFill style={{ background: "#0a0a0d" }}>
      <Img src={staticFile("backdrop.png")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.9 }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Img src={staticFile("prod.png")} style={{ width: 520, opacity: a, filter: "drop-shadow(0 40px 70px rgba(0,0,0,0.7))" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 250 }}>
        <div style={{ opacity: a, color: "#fff", fontSize: 38, fontWeight: 300, letterSpacing: 1, marginBottom: 18 }}>creators &amp; TikTok Shop affiliates</div>
        <div style={{ opacity: btn, transform: `scale(${btn})`, background: "#fff", color: "#0a0a0d", fontSize: 48, fontWeight: 700, padding: "18px 40px", borderRadius: 999 }}>tap the orange basket&nbsp;🛒</div>
        <div style={{ color: GOLD, fontSize: 48, marginTop: 10, transform: `translateY(${bob}px)`, opacity: btn }}>▾</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
