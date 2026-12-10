import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";

// kitchen 751x1024 ; bottle cutout ~444x602 (purple glutathione jar)
const KW = 751, KH = 1024;

export const Kitchen: React.FC<{ variant: "A" | "B" }> = ({ variant }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = frame / durationInFrames;

  // --- cinematic camera move on the kitchen (background) ---
  let scale: number, tx: number, ty: number;
  const cover = Math.max(1080 / KW, 1920 / KH); // 1.875
  if (variant === "A") {
    scale = cover * interpolate(p, [0, 1], [1.18, 1.34], { easing: Easing.inOut(Easing.ease) }); // slow push-in
    const w = KW * scale, h = KH * scale;
    tx = -(w - 1080) / 2 + interpolate(p, [0, 1], [40, -60]);
    ty = -(h - 1920) / 2 + (h - 1920) * 0.12;
  } else {
    scale = cover * interpolate(p, [0, 1], [1.3, 1.16], { easing: Easing.inOut(Easing.ease) }); // slow pull-back
    const w = KW * scale, h = KH * scale;
    tx = -(w - 1080) / 2 + interpolate(p, [0, 1], [-70, 60]);
    ty = -(h - 1920) / 2 + (h - 1920) * 0.1;
  }
  const bgDrift = Math.sin(frame / 60) * 6;

  // product sits on the counter, steady with a micro sway (parallax vs bg)
  const sway = Math.sin(frame / 48) * 7;
  const bob = Math.sin(frame / 52) * 4;
  const prodScale = interpolate(p, [0, 1], [1.0, variant === "A" ? 1.05 : 0.97]);

  const BW = 560, BH = BW * 602 / 444;
  const baseY = 1170; // where the bottle meets the counter

  return (
    <AbsoluteFill style={{ background: "#e9ddd9", overflow: "hidden", fontFamily: "'Arial Black', sans-serif" }}>
      {/* kitchen background */}
      <Img src={staticFile("kitchen.png")} style={{ position: "absolute", width: KW * scale, height: KH * scale, left: tx + bgDrift, top: ty }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.14) 100%)" }} />

      {/* reflection on the glossy counter */}
      <Img src={staticFile("bottle.png")} style={{ position: "absolute", width: BW * prodScale, height: BH * prodScale, left: 540 - (BW * prodScale) / 2 + sway, top: baseY, transform: "scaleY(-1)", opacity: 0.22, filter: "blur(2px)", WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.5), transparent 55%)", maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.5), transparent 55%)" }} />
      {/* contact shadow */}
      <div style={{ position: "absolute", left: 540 - 180 + sway, top: baseY - 24, width: 360, height: 60, background: "radial-gradient(ellipse, rgba(60,30,45,0.45), transparent 70%)", filter: "blur(10px)" }} />

      {/* product */}
      <Img src={staticFile("bottle.png")} style={{ position: "absolute", width: BW * prodScale, height: BH * prodScale, left: 540 - (BW * prodScale) / 2 + sway, top: baseY - BH * prodScale + bob, filter: "drop-shadow(0 18px 28px rgba(40,20,35,0.4))" }} />

      <Badge />
    </AbsoluteFill>
  );
};

const Badge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 24, fps, config: { damping: 11, stiffness: 150, mass: 0.8 } });
  if (s <= 0.01) return null;
  const spin = Math.sin(frame / 20) * 4;
  const pulse = 1 + Math.sin(frame / 8) * 0.03;
  return (
    <div style={{ position: "absolute", right: 150, top: 470, transform: `scale(${(0.6 + s * 0.4) * pulse}) rotate(${spin}deg)`, opacity: s }}>
      <div style={{ width: 240, height: 240, borderRadius: "50%", background: "radial-gradient(circle at 38% 34%, #ff5a6e, #d31e3a)", boxShadow: "0 14px 34px rgba(170,20,45,0.5)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "4px solid #fff" }}>
        <div style={{ color: "#fff", fontSize: 86, fontWeight: 900, lineHeight: 0.9, textShadow: "0 2px 6px rgba(0,0,0,0.3)" }}>50%</div>
        <div style={{ color: "#fff", fontSize: 44, fontWeight: 900, letterSpacing: 4 }}>OFF</div>
      </div>
      <div style={{ marginTop: 12, background: "#fff", color: "#d31e3a", fontSize: 30, fontWeight: 900, letterSpacing: 3, padding: "8px 18px", borderRadius: 999, textAlign: "center", textTransform: "uppercase" }}>ends today</div>
    </div>
  );
};
