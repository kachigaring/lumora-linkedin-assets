import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";

type Word = { t: string; s: number; e: number };

// baby blue + gold palette
const BLUE = "#cfe4f2";
const BLUE2 = "#eaf4fb";
const GOLD = "#c9a24a";
const INK = "#2b3a45";

// Camera keyframes: time (s) -> focal point (fraction of the square image) + zoom.
const BASE = 1080;          // square image side on screen
const TOP = (1920 - BASE) / 2;
const CAM: { t: number; fx: number; fy: number; z: number }[] = [
  { t: 0.0, fx: 0.52, fy: 0.40, z: 2.7 },   // tight on zip charm
  { t: 1.0, fx: 0.50, fy: 0.42, z: 2.5 },
  { t: 4.6, fx: 0.50, fy: 0.42, z: 1.18 },  // reveal whole set
  { t: 5.0, fx: 0.50, fy: 0.33, z: 1.55 },  // the case
  { t: 8.3, fx: 0.50, fy: 0.33, z: 1.6 },
  { t: 8.5, fx: 0.23, fy: 0.72, z: 2.5 },   // makeup wipes
  { t: 9.4, fx: 0.56, fy: 0.66, z: 2.4 },   // glow essentials (center)
  { t: 10.8, fx: 0.93, fy: 0.66, z: 2.6 },  // lip gloss + cloud keyring (right)
  { t: 13.9, fx: 0.80, fy: 0.62, z: 2.3 },  // fragrance box
  { t: 15.9, fx: 0.50, fy: 0.5, z: 1.12 },  // pull back, full set
  { t: 18.9, fx: 0.50, fy: 0.5, z: 1.12 },
];

function cam(t: number) {
  if (t <= CAM[0].t) return CAM[0];
  for (let i = 0; i < CAM.length - 1; i++) {
    const a = CAM[i], b = CAM[i + 1];
    if (t >= a.t && t <= b.t) {
      const k = Easing.inOut(Easing.ease)((t - a.t) / (b.t - a.t));
      return { fx: a.fx + (b.fx - a.fx) * k, fy: a.fy + (b.fy - a.fy) * k, z: a.z + (b.z - a.z) * k };
    }
  }
  return CAM[CAM.length - 1];
}

const Sparkle: React.FC<{ x: number; y: number; delay: number; size?: number }> = ({ x, y, delay, size = 26 }) => {
  const frame = useCurrentFrame();
  const p = ((frame + delay) % 45) / 45;
  const o = Math.sin(p * Math.PI);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, opacity: o * 0.9, transform: `translate(-50%,-50%) rotate(45deg) scale(${0.6 + o * 0.6})` }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, #fff 0%, ${GOLD} 40%, transparent 70%)`, clipPath: "polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)" }} />
    </div>
  );
};

export const PLouise: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const c = cam(t);

  // image transform: bring focal point to screen centre and scale around it
  const fxpx = c.fx * BASE, fypx = c.fy * BASE;
  const tx = 540 - fxpx;
  const ty = 960 - (TOP + fypx);
  const micro = Math.sin(frame / 40) * 4; // gentle handheld drift

  // hook text (0-4.6s)
  const hookIn = spring({ frame: frame - 3, fps, config: { damping: 16 } });
  const hookOut = interpolate(t, [4.0, 4.6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hookA = Math.min(hookIn, hookOut);

  // current caption word
  const w = words.find((x) => t >= x.s && t < x.e) || (t >= (words[words.length - 1]?.e ?? 999) ? null : null);
  const showCaps = t > 4.6 && t < 19.0;

  // end card (19s+)
  const endA = interpolate(t, [18.9, 19.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endPulse = 1 + Math.sin(frame / 6) * 0.03;

  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${BLUE2} 0%, #ffffff 45%, ${BLUE} 100%)`, fontFamily: "Georgia, serif", overflow: "hidden" }}>
      {/* product image with camera */}
      <div style={{ position: "absolute", left: 0, top: TOP, width: BASE, height: BASE, transformOrigin: `${fxpx}px ${fypx}px`, transform: `translate(${tx + micro}px, ${ty}px) scale(${c.z})` }}>
        <Img src={staticFile("set.png")} style={{ width: BASE, height: BASE, objectFit: "contain" }} />
      </div>

      {/* sparkles on gold (screen-space, gentle) */}
      {t < 19 && (<>
        <Sparkle x={540} y={760} delay={0} />
        <Sparkle x={620} y={620} delay={15} size={20} />
        <Sparkle x={470} y={880} delay={30} size={22} />
      </>)}

      {/* soft vignette */}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 220px rgba(120,150,170,0.25)", pointerEvents: "none" }} />

      {/* HOOK */}
      {hookA > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, opacity: hookA }}>
          <div style={{ transform: `scale(${0.9 + hookA * 0.1})`, textAlign: "center", padding: "0 60px" }}>
            <div style={{ fontFamily: "Georgia, serif", fontStyle: "italic", color: INK, fontSize: 40, marginBottom: 10 }}>POV:</div>
            <div style={{ fontFamily: "'Arial Black', sans-serif", color: "#fff", fontSize: 62, lineHeight: 1.08, fontWeight: 900, textShadow: `0 3px 0 ${GOLD}, 0 4px 16px rgba(0,0,0,0.35)` }}>
              you found the prettiest gift set on TikTok Shop
            </div>
            <div style={{ fontFamily: "'Arial Black', sans-serif", color: GOLD, fontSize: 44, marginTop: 14, fontWeight: 900, textShadow: "0 2px 10px rgba(0,0,0,0.25)" }}>
              …and it ALL fits in one bag
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* WORD-BY-WORD CAPTIONS */}
      {showCaps && w && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <WordCap key={w.t + w.s} word={w.t} />
        </AbsoluteFill>
      )}

      {/* END CARD */}
      {endA > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 230, opacity: endA }}>
          <div style={{ background: "rgba(255,255,255,0.86)", borderRadius: 40, padding: "26px 40px", textAlign: "center", transform: `scale(${endPulse})`, boxShadow: "0 12px 40px rgba(90,120,140,0.3)", border: `2px solid ${GOLD}` }}>
            <div style={{ fontFamily: "'Arial Black', sans-serif", color: INK, fontSize: 58, fontWeight: 900 }}>Tap the orange</div>
            <div style={{ fontFamily: "'Arial Black', sans-serif", color: INK, fontSize: 58, fontWeight: 900 }}>basket 🛒💙</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const WordCap: React.FC<{ word: string }> = ({ word }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 11, stiffness: 200, mass: 0.6 } });
  const sc = interpolate(s, [0, 1], [0.7, 1]);
  return (
    <div style={{
      fontFamily: "'Arial Black', sans-serif", fontWeight: 900, fontSize: 92, color: "#fff",
      transform: `scale(${sc})`, textTransform: "lowercase",
      WebkitTextStroke: `10px ${"#7fb6da"}`, paintOrder: "stroke fill",
      textShadow: "0 6px 14px rgba(0,0,0,0.3)", letterSpacing: "-1px",
    }}>
      <span style={{ WebkitTextStroke: `10px #7fb6da`, paintOrder: "stroke", color: "#fff" }}>{word.replace(/[.,…]/g, "")}</span>
    </div>
  );
};
