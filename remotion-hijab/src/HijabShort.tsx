import React from "react";
import {
  AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig,
  interpolate, spring, Sequence, Easing,
} from "remotion";

// CK Collection brand feel: warm beige, soft brown, cream serif.
const BEIGE = "#efe3d4";
const BROWN = "#5b4636";
const DEEP = "#3a2c22";
const CREAM = "#fbf6ef";
const PINK = "#d98f8f";

const serif = "Georgia, 'Times New Roman', serif";
const sans = "Inter, system-ui, sans-serif";

const Beat: React.FC<{
  from: number; durationInFrames: number; children: React.ReactNode;
}> = ({ from, durationInFrames, children }) => (
  <Sequence from={from} durationInFrames={durationInFrames}>
    {children}
  </Sequence>
);

const Rise: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties }>
  = ({ delay = 0, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 18, mass: 0.7 } });
  const y = interpolate(s, [0, 1], [26, 0]);
  return (
    <div style={{ ...style, opacity: s, transform: `translateY(${y}px)` }}>{children}</div>
  );
};

const Flourish: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center" }}>
    <div style={{ height: 2, width: 60, background: PINK }} />
    <div style={{ width: 8, height: 8, transform: "rotate(45deg)", background: PINK }} />
    <div style={{ height: 2, width: 60, background: PINK }} />
  </div>
);

export const HijabShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // slow push-in on the colour range
  const zoom = interpolate(frame, [0, durationInFrames], [1.06, 1.2], { easing: Easing.inOut(Easing.ease) });
  const drift = interpolate(frame, [0, durationInFrames], [-14, 14]);

  return (
    <AbsoluteFill style={{ background: BEIGE, fontFamily: sans }}>
      {/* product image, lower 2/3, with a soft gradient top for the text */}
      <AbsoluteFill style={{ top: "26%" }}>
        <Img
          src={staticFile("hijab.png")}
          style={{
            width: "100%", height: "100%", objectFit: "cover",
            transform: `scale(${zoom}) translateX(${drift}px)`,
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${BEIGE} 20%, rgba(239,227,212,0.0) 42%, rgba(239,227,212,0) 78%, ${BEIGE} 98%)`,
        }}
      />

      {/* Beat 1 — hook */}
      <Beat from={0} durationInFrames={75}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 120 }}>
          <Rise style={{ fontSize: 38, color: BROWN, letterSpacing: 6, fontWeight: 600 }}>NO MORE</Rise>
          <Rise delay={6} style={{ fontFamily: serif, fontSize: 104, color: DEEP, fontWeight: 700, marginTop: 4 }}>
            gatekeeping
          </Rise>
          <div style={{ marginTop: 22 }}><Rise delay={12}><Flourish /></Rise></div>
          <Rise delay={16} style={{ marginTop: 20, fontSize: 30, color: BROWN }}>my softest hijab plug 🤫</Rise>
        </AbsoluteFill>
      </Beat>

      {/* Beat 2 — the product */}
      <Beat from={75} durationInFrames={78}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 130 }}>
          <Rise style={{ fontFamily: serif, fontSize: 40, color: BROWN, letterSpacing: 10 }}>LIQUID JERSEY</Rise>
          <Rise delay={6} style={{ fontFamily: serif, fontSize: 92, color: DEEP, fontWeight: 700, marginTop: 2 }}>HIJAB</Rise>
          <Rise delay={14} style={{ marginTop: 24, fontSize: 32, color: BROWN, textAlign: "center", maxWidth: 760 }}>
            buttery soft · non-slip · doesn’t crease
          </Rise>
        </AbsoluteFill>
      </Beat>

      {/* Beat 3 — the shade range */}
      <Beat from={153} durationInFrames={78}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 140 }}>
          <Rise style={{ fontSize: 34, color: BROWN }}>every shade you could</Rise>
          <Rise delay={6} style={{ fontFamily: serif, fontSize: 96, color: DEEP, fontWeight: 700 }}>possibly want</Rise>
          <Rise delay={16} style={{ marginTop: 20, fontSize: 30, color: BROWN }}>30+ colours 🤎</Rise>
        </AbsoluteFill>
      </Beat>

      {/* Beat 4 — price reveal */}
      <Beat from={231} durationInFrames={90}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 120 }}>
          <Rise style={{ fontSize: 30, color: BROWN, letterSpacing: 4 }}>FLASH SALE</Rise>
          <Rise delay={6} style={{ fontSize: 46, color: "#a98", textDecoration: "line-through", marginTop: 10 }}>£11.99</Rise>
          <PriceDrop />
          <Rise delay={30} style={{
            marginTop: 18, background: PINK, color: CREAM, fontWeight: 700,
            fontSize: 34, padding: "10px 26px", borderRadius: 999,
          }}>
            £4.79 with vouchers
          </Rise>
          <Rise delay={38} style={{ marginTop: 14, fontSize: 26, color: BROWN }}>+ a free gift 🎁</Rise>
        </AbsoluteFill>
      </Beat>

      {/* Beat 5 — CTA */}
      <Beat from={321} durationInFrames={99}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 140 }}>
          <Rise style={{ fontSize: 34, color: BROWN }}>a great, great staple</Rise>
          <Rise delay={6} style={{ fontFamily: serif, fontSize: 72, color: DEEP, fontWeight: 700, textAlign: "center", lineHeight: 1.1 }}>
            for everyone
          </Rise>
          <div style={{ marginTop: 26 }}><Rise delay={14}><Flourish /></Rise></div>
          <TapToShop />
        </AbsoluteFill>
      </Beat>
    </AbsoluteFill>
  );
};

const PriceDrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 14, fps, config: { damping: 11, mass: 0.9 } });
  const scale = interpolate(s, [0, 1], [0.4, 1]);
  return (
    <div style={{
      fontFamily: serif, fontSize: 160, fontWeight: 700, color: DEEP,
      transform: `scale(${scale})`, opacity: s, marginTop: 4,
    }}>
      £7.99
    </div>
  );
};

const TapToShop: React.FC = () => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 6) * 6;
  return (
    <Rise delay={22} style={{ marginTop: 34, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontSize: 44, fontWeight: 700, color: DEEP }}>tap the orange cart</div>
      <div style={{ fontSize: 40, color: PINK, transform: `translateY(${bob}px)` }}>▾</div>
    </Rise>
  );
};
