import React from "react";
import { AbsoluteFill, OffthreadVideo, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, Sequence } from "remotion";

type Word = { t: string; s: number; e: number };

const BLUE = "#cfe4f2";
const BLUE2 = "#eef6fc";
const GOLD = "#c9a24a";
const INK = "#2b3a45";
const STROKE = "#7fb6da";

const HUE_END = 5.0; // seconds of the hue clip

const WordCap: React.FC<{ word: string }> = ({ word }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 12, stiffness: 200, mass: 0.6 } });
  const sc = interpolate(s, [0, 1], [0.72, 1]);
  return (
    <div style={{
      fontFamily: "'Arial Black', sans-serif", fontWeight: 900, fontSize: 80, color: "#fff",
      transform: `scale(${sc})`, textTransform: "lowercase",
      WebkitTextStroke: `9px ${STROKE}`, paintOrder: "stroke fill",
      textShadow: "0 6px 14px rgba(0,0,0,0.35)",
    }}>{word.replace(/[.,…]/g, "")}</div>
  );
};

export const PLAd: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  const w = words.find((x) => t >= x.s && t < x.e);
  const showCaps = t > HUE_END && t < 19.9;

  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${BLUE2} 0%, #ffffff 45%, ${BLUE} 100%)`, fontFamily: "Georgia, serif", overflow: "hidden" }}>

      {/* SCENE 1 — HUE reaction clip (0–5s) */}
      <Sequence from={0} durationInFrames={Math.round(fps * HUE_END)}>
        <AbsoluteFill style={{ background: "#000" }}>
          {/* blurred cover fill */}
          <OffthreadVideo src={staticFile("hue.mp4")} muted style={{ position: "absolute", width: "140%", height: "140%", left: "-20%", top: "-20%", objectFit: "cover", filter: "blur(28px) brightness(0.8)" }} />
          {/* clip, contained */}
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <OffthreadVideo src={staticFile("hue.mp4")} muted style={{ width: "100%", height: "auto", objectFit: "contain" }} />
          </AbsoluteFill>
          <HookText />
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 2 — product reveal (5–11s) */}
      <Sequence from={Math.round(fps * HUE_END)} durationInFrames={Math.round(fps * (11.0 - HUE_END))}>
        <Reveal />
      </Sequence>

      {/* SCENE 3 — three colours (11–16.3s) */}
      <Sequence from={Math.round(fps * 11.0)} durationInFrames={Math.round(fps * (16.3 - 11.0))}>
        <Colours />
      </Sequence>

      {/* SCENE 4 — CTA (16.3–22s) */}
      <Sequence from={Math.round(fps * 16.3)} durationInFrames={Math.round(fps * (22.15 - 16.3))}>
        <CTA />
      </Sequence>

      {/* word captions on scenes 2-4 */}
      {showCaps && w && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 430, pointerEvents: "none" }}>
          <WordCap key={w.t + w.s} word={w.t} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const HookText: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 4, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150 }}>
      <div style={{ opacity: a, transform: `translateY(${(1 - a) * -20}px)`, textAlign: "center", padding: "0 50px" }}>
        <div style={{ fontFamily: "'Arial Black', sans-serif", color: "#fff", fontSize: 62, fontWeight: 900, lineHeight: 1.05, WebkitTextStroke: "3px rgba(0,0,0,0.35)", paintOrder: "stroke fill", textShadow: "0 4px 18px rgba(0,0,0,0.5)" }}>
          imagine your girl getting a gift like this
        </div>
        <div style={{ fontFamily: "'Arial Black', sans-serif", color: "#ffe0ec", fontSize: 50, marginTop: 14, fontWeight: 900, textShadow: "0 3px 14px rgba(0,0,0,0.5)" }}>
          🥹 look how happy she was
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Framed: React.FC<{ src: string; zoom: [number, number]; fit?: "cover" | "contain" }> = ({ src, zoom, fit = "contain" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const z = interpolate(frame, [0, durationInFrames], zoom, { easing: Easing.inOut(Easing.ease), extrapolateRight: "clamp" });
  const a = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: a }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: fit, transform: `scale(${z})` }} />
    </AbsoluteFill>
  );
};

const Sparkle: React.FC<{ x: number; y: number; delay: number }> = ({ x, y, delay }) => {
  const frame = useCurrentFrame();
  const o = Math.sin((((frame + delay) % 45) / 45) * Math.PI);
  return <div style={{ position: "absolute", left: x, top: y, width: 24, height: 24, opacity: o * 0.9, transform: `translate(-50%,-50%) scale(${0.6 + o * 0.6})`, background: `radial-gradient(circle,#fff 0%,${GOLD} 45%,transparent 70%)`, clipPath: "polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)" }} />;
};

const Reveal: React.FC = () => (
  <AbsoluteFill style={{ background: `linear-gradient(160deg,${BLUE2},#fff 55%,${BLUE})` }}>
    <Framed src="set.png" zoom={[1.08, 1.22]} />
    <Sparkle x={560} y={760} delay={0} /><Sparkle x={640} y={640} delay={18} />
  </AbsoluteFill>
);

const Colours: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 2, fps, config: { damping: 15 } });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg,${BLUE2},#fff 55%,${BLUE})`, alignItems: "center", justifyContent: "center" }}>
      <Framed src="colours.png" zoom={[1.02, 1.12]} fit="contain" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 170 }}>
        <div style={{ opacity: a, background: "rgba(255,255,255,0.85)", border: `2px solid ${GOLD}`, borderRadius: 999, padding: "14px 34px", fontFamily: "'Arial Black',sans-serif", fontWeight: 900, fontSize: 48, color: INK }}>
          3 dreamy colours 🤍🩷💙
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 2, fps, config: { damping: 15 } });
  const pulse = 1 + Math.sin(frame / 6) * 0.03;
  const bob = Math.sin(frame / 6) * 8;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg,${BLUE2},#fff 55%,${BLUE})` }}>
      <Framed src="set.png" zoom={[1.14, 1.05]} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 250 }}>
        <div style={{ opacity: a, transform: `scale(${pulse})`, background: "rgba(255,255,255,0.9)", border: `2px solid ${GOLD}`, borderRadius: 40, padding: "24px 42px", textAlign: "center", boxShadow: "0 12px 40px rgba(90,120,140,0.3)" }}>
          <div style={{ fontFamily: "'Arial Black',sans-serif", color: INK, fontSize: 56, fontWeight: 900 }}>Tap the orange</div>
          <div style={{ fontFamily: "'Arial Black',sans-serif", color: INK, fontSize: 56, fontWeight: 900 }}>basket 🛒💙</div>
        </div>
        <div style={{ color: "#ff7a2f", fontSize: 50, marginTop: 12, transform: `translateY(${bob}px)`, opacity: a }}>▾</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
