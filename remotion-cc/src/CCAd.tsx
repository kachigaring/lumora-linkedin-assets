import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";

type Word = { t: string; s: number; e: number };

// modern creator / tech aesthetic
const BG1 = "#eef1f7";
const BG2 = "#ffffff";
const ACCENT = "#5a4bff";
const LIME = "#5a4bff";
const INK = "#1a1d2b";

const PROD = 1080; // square-ish image side
const PH = 1367 / 1247 * PROD; const TOP = (1920 - PH) / 2;

// camera keyframes over the product image (focal fractions + zoom)
const CAM: { t: number; fx: number; fy: number; z: number }[] = [
  { t: 0, fx: 0.5, fy: 0.45, z: 1.35 },
  { t: 2.8, fx: 0.5, fy: 0.45, z: 1.12 },   // reveal whole
  { t: 7.9, fx: 0.5, fy: 0.45, z: 1.15 },
  { t: 9.5, fx: 0.46, fy: 0.72, z: 1.9 },   // the legs / grip
  { t: 12.4, fx: 0.72, fy: 0.35, z: 1.9 },  // phone clamp
  { t: 16.2, fx: 0.5, fy: 0.45, z: 1.08 },  // zoom out (folds tiny)
  { t: 19.3, fx: 0.5, fy: 0.45, z: 1.2 },
  { t: 28.3, fx: 0.5, fy: 0.45, z: 1.3 },
];
function cam(t: number) {
  if (t <= CAM[0].t) return CAM[0];
  for (let i = 0; i < CAM.length - 1; i++) {
    const a = CAM[i], b = CAM[i + 1];
    if (t >= a.t && t <= b.t) { const k = Easing.inOut(Easing.ease)((t - a.t) / (b.t - a.t)); return { fx: a.fx + (b.fx - a.fx) * k, fy: a.fy + (b.fy - a.fy) * k, z: a.z + (b.z - a.z) * k }; }
  }
  return CAM[CAM.length - 1];
}

const WordCap: React.FC<{ word: string }> = ({ word }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 12, stiffness: 210, mass: 0.6 } });
  const sc = interpolate(s, [0, 1], [0.72, 1]);
  return <div style={{ fontFamily: "'Arial Black',sans-serif", fontWeight: 900, fontSize: 78, color: ACCENT, transform: `scale(${sc})`, textTransform: "uppercase", WebkitTextStroke: `9px #ffffff`, paintOrder: "stroke fill", color: ACCENT, textShadow: `0 6px 16px rgba(90,75,255,0.25)` }}>{word.replace(/[.,]/g, "")}</div>;
};

export const CCAd: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const c = cam(t);
  const IW = PROD, IH = PH;
  const fxpx = c.fx * IW, fypx = c.fy * IH;
  const tx = 540 - fxpx, ty = 960 - (TOP + fypx);
  const drift = Math.sin(frame / 40) * 5;

  const w = words.find((x) => t >= x.s && t < x.e);
  const showCaps = t > 2.6 && t < 23.4;

  const hookA = spring({ frame: frame - 2, fps, config: { damping: 15 } }) * (t < 2.6 ? 1 : Math.max(0, 1 - (t - 2.6) / 0.4));
  const endIn = interpolate(t, [23.4, 23.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bob = Math.sin(frame / 6) * 8;

  return (
    <AbsoluteFill style={{ background: `linear-gradient(165deg, #ffffff 0%, #eef1f7 55%, #dfe4f0 100%)`, fontFamily: "'Arial Black',sans-serif", overflow: "hidden" }}>
      {/* glow blobs */}
      <div style={{ position: "absolute", width: 700, height: 700, left: -150, top: 200, borderRadius: "50%", background: ACCENT, filter: "blur(170px)", opacity: 0.14 }} />
      <div style={{ position: "absolute", width: 600, height: 600, right: -120, bottom: 150, borderRadius: "50%", background: "#ff8ac2", filter: "blur(170px)", opacity: 0.14 }} />

      {/* product with camera */}
      <div style={{ position: "absolute", left: 0, top: TOP, width: IW, height: IH, transformOrigin: `${fxpx}px ${fypx}px`, transform: `translate(${tx + drift}px, ${ty}px) scale(${c.z})`, filter: "drop-shadow(0 30px 60px rgba(0,0,0,0.55))" }}>
        <Img src={staticFile("prod.png")} style={{ width: IW, height: IH, objectFit: "contain" }} />
      </div>

      {/* HOOK */}
      {hookA > 0.02 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 130, opacity: hookA }}>
          <div style={{ textAlign: "center", padding: "0 50px", transform: `scale(${0.9 + hookA * 0.1})` }}>
            <div style={{ color: INK, fontSize: 58, fontWeight: 900, lineHeight: 1.04 }}>if you make content,</div>
            <div style={{ color: ACCENT, fontSize: 96, fontWeight: 900, lineHeight: 1.0 }}>you NEED this</div>
            <div style={{ color: INK, fontSize: 40, marginTop: 14, opacity: 0.85 }}>(your videos are about to level up 📈)</div>
          </div>
        </AbsoluteFill>
      )}

      {/* feature chips mid-section */}
      <FeatureChips t={t} />

      {/* captions */}
      {showCaps && w && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 380, pointerEvents: "none" }}>
          <WordCap key={w.t + w.s} word={w.t} />
        </AbsoluteFill>
      )}

      {/* END CARD */}
      {endIn > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 240, opacity: endIn }}>
          <div style={{ color: INK, fontSize: 42, marginBottom: 16, fontWeight: 900 }}>creators & TikTok Shop affiliates 👇</div>
          <div style={{ background: ACCENT, color: "#fff", fontSize: 56, fontWeight: 900, padding: "20px 40px", borderRadius: 999, boxShadow: `0 10px 30px rgba(90,75,255,0.4)` }}>tap the orange basket 🛒</div>
          <div style={{ color: "#ff7a2f", fontSize: 54, marginTop: 10, transform: `translateY(${bob}px)` }}>▾</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const FeatureChips: React.FC<{ t: number }> = ({ t }) => {
  // show a labelled chip during each feature beat
  const beats: [number, number, string][] = [
    [3.2, 7.4, "3-IN-1"],
    [7.9, 9.4, "📸 selfie stick"],
    [9.5, 12.3, "🦵 tripod, hands-free"],
    [12.4, 15.8, "📐 any angle"],
    [16.2, 18.9, "🎒 folds up tiny"],
  ];
  const b = beats.find(([s, e]) => t >= s && t < e);
  if (!b) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 230, pointerEvents: "none" }}>
      <Chip key={b[2]} label={b[2]} />
    </AbsoluteFill>
  );
};
const Chip: React.FC<{ label: string }> = ({ label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14 } });
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * -14}px)`, background: "rgba(90,75,255,0.1)", border: `2px solid ${ACCENT}`, color: ACCENT, fontSize: 46, fontWeight: 900, padding: "12px 30px", borderRadius: 999, backdropFilter: "blur(6px)" }}>{label}</div>;
};
