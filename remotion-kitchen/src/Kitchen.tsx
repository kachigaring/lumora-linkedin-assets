import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";

// kitchen image is 751x1024; cover 1080x1920 needs scale >= 1.875. Use bigger for a close-up pan.
const IW = 751, IH = 1024;

export const Kitchen: React.FC<{ variant: "A" | "B" }> = ({ variant }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = frame / durationInFrames;

  // base scale so image covers and gives room to move
  let scale: number, tx: number, ty: number;
  if (variant === "A") {
    // slow pan left -> right across the counter, gentle
    scale = 2.35;
    const w = IW * scale, h = IH * scale;
    const roomX = w - 1080, roomY = h - 1920;
    tx = -(w - 1080) / 2 + interpolate(p, [0, 1], [-roomX * 0.28, roomX * 0.28]);
    ty = -(h - 1920) / 2 + roomY * 0.08; // bias toward the island
  } else {
    // slow push-in on the counter + vase, drifting right->left
    scale = interpolate(p, [0, 1], [2.1, 2.5], { easing: Easing.inOut(Easing.ease) });
    const w = IW * scale, h = IH * scale;
    const roomX = w - 1080;
    tx = -(w - 1080) / 2 + interpolate(p, [0, 1], [roomX * 0.2, -roomX * 0.18]);
    ty = -(h - 1920) / 2 - (h - 1920) * 0.02;
  }
  const drift = Math.sin(frame / 55) * 4;

  return (
    <AbsoluteFill style={{ background: "#efe7e4", overflow: "hidden", fontFamily: "Georgia, 'Times New Roman', serif" }}>
      <Img src={staticFile("kitchen.png")} style={{ position: "absolute", width: IW * scale, height: IH * scale, left: tx + drift, top: ty }} />

      {/* soft warm vignette */}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px rgba(120,90,100,0.22)", pointerEvents: "none" }} />

      <Popup variant={variant} />
    </AbsoluteFill>
  );
};

const ROSE = "#b07a86";
const CREAM = "#fdf7f4";

const Popup: React.FC<{ variant: "A" | "B" }> = ({ variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inAt = 48; // ~1.6s
  const s = spring({ frame: frame - inAt, fps, config: { damping: 13, stiffness: 160, mass: 0.8 } });
  const pulse = 1 + Math.sin(frame / 9) * 0.015;
  if (s <= 0.01) return null;

  const justify = variant === "A" ? "flex-end" : "flex-start";
  const pad = variant === "A" ? { paddingBottom: 300 } : { paddingTop: 300 };

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: justify, ...pad }}>
      <div style={{ opacity: s, transform: `scale(${(0.8 + s * 0.2) * pulse})` }}>
        <div style={{ background: CREAM, borderRadius: 26, padding: "22px 40px", textAlign: "center", boxShadow: "0 18px 50px rgba(120,80,95,0.35)", border: `1.5px solid ${ROSE}` }}>
          <div style={{ color: ROSE, fontFamily: "'Arial Black', sans-serif", fontWeight: 900, fontSize: 86, lineHeight: 1, letterSpacing: -1 }}>50% OFF</div>
          <div style={{ color: "#6b4b53", fontSize: 36, letterSpacing: 6, marginTop: 10, textTransform: "uppercase" }}>ends today</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
