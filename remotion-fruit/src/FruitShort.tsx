import React from "react";
import {
  AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig,
  interpolate, spring, Sequence, Easing,
} from "remotion";

// Fresh, fruity palette.
const CREAM = "#fff7f0";
const CORAL = "#ff5a6a";
const BERRY = "#c0356b";
const GREEN = "#3fae6a";
const INK = "#2a1a22";
const SUN = "#ffb43d";

const display = "'Arial Black', Inter, system-ui, sans-serif";
const sans = "Inter, system-ui, sans-serif";

const Beat: React.FC<{ from: number; durationInFrames: number; children: React.ReactNode }>
  = ({ from, durationInFrames, children }) => (
    <Sequence from={from} durationInFrames={durationInFrames}>{children}</Sequence>
  );

const Pop: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties; damping?: number }>
  = ({ delay = 0, children, style, damping = 14 }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const s = spring({ frame: frame - delay, fps, config: { damping, mass: 0.8 } });
    const sc = interpolate(s, [0, 1], [0.6, 1]);
    return <div style={{ ...style, opacity: s, transform: `scale(${sc})` }}>{children}</div>;
  };

const Pill: React.FC<{ children: React.ReactNode; bg: string; delay: number }> = ({ children, bg, delay }) => (
  <Pop delay={delay} style={{
    background: bg, color: "#fff", fontWeight: 800, fontSize: 34,
    padding: "12px 26px", borderRadius: 999, margin: 6, fontFamily: sans,
  }}>{children}</Pop>
);

export const FruitShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1.04, 1.16], { easing: Easing.inOut(Easing.ease) });

  return (
    <AbsoluteFill style={{ background: CREAM, fontFamily: sans }}>
      {/* Beat 1 — restock hook */}
      <Beat from={0} durationInFrames={78}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: CORAL }}>
          <Pop style={{ color: "#fff", fontSize: 44, fontWeight: 700 }}>you’ve been asking…</Pop>
          <Pop delay={10} damping={9} style={{
            color: "#fff", fontFamily: display, fontSize: 150, fontWeight: 900, lineHeight: 1,
            textShadow: "0 6px 0 rgba(0,0,0,0.12)", marginTop: 6,
          }}>THEY’RE<br />BACK</Pop>
          <Pop delay={24} style={{ color: "#fff", fontSize: 34, marginTop: 18, opacity: 0.95 }}>
            freeze-dried fruit crunch 🍓
          </Pop>
        </AbsoluteFill>
      </Beat>

      {/* Beat 2 — the product */}
      <Beat from={78} durationInFrames={84}>
        <AbsoluteFill style={{ background: CREAM }}>
          <AbsoluteFill style={{ top: "38%", bottom: "3%" }}>
            <Img src={staticFile("box.png")} style={{ width: "100%", height: "100%", objectFit: "contain", transform: `scale(${zoom})` }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ alignItems: "center", paddingTop: 110 }}>
            <Pop style={{ color: BERRY, fontFamily: display, fontSize: 76, fontWeight: 900, textAlign: "center", lineHeight: 1 }}>
              REAL FRUIT.
            </Pop>
            <Pop delay={8} style={{ color: INK, fontSize: 42, marginTop: 10 }}>nothing else.</Pop>
            <Pop delay={18} style={{ color: INK, fontSize: 30, marginTop: 22, textAlign: "center", maxWidth: 820, opacity: 0.85 }}>
              picked, frozen & crisped — stays crunchy, keeps the goodness
            </Pop>
          </AbsoluteFill>
        </AbsoluteFill>
      </Beat>

      {/* Beat 3 — flavours */}
      <Beat from={162} durationInFrames={90}>
        <AbsoluteFill style={{ background: CREAM }}>
          <AbsoluteFill style={{ top: "30%", bottom: "8%" }}>
            <Img src={staticFile("grid.png")} style={{ width: "100%", height: "100%", objectFit: "contain", transform: `scale(${zoom})` }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ alignItems: "center", paddingTop: 90 }}>
            <Pop style={{ color: GREEN, fontFamily: display, fontSize: 64, fontWeight: 900 }}>SO MANY FLAVOURS</Pop>
            <Pop delay={8} style={{ color: INK, fontSize: 34, marginTop: 10 }}>
              strawberry · mango · kiwi · blueberry + more
            </Pop>
          </AbsoluteFill>
        </AbsoluteFill>
      </Beat>

      {/* Beat 4 — benefits */}
      <Beat from={252} durationInFrames={78}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: GREEN }}>
          <Pop style={{ color: "#fff", fontFamily: display, fontSize: 66, fontWeight: 900, marginBottom: 24 }}>
            SNACK WITHOUT THE GUILT
          </Pop>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", maxWidth: 820 }}>
            <Pill bg={BERRY} delay={8}>No added sugar</Pill>
            <Pill bg={CORAL} delay={13}>Gluten free</Pill>
            <Pill bg={SUN} delay={18}>Vegan</Pill>
            <Pill bg={INK} delay={23}>100% natural</Pill>
          </div>
          <Pop delay={30} style={{ color: "#fff", fontSize: 30, marginTop: 24, opacity: 0.95 }}>
            lunchboxes · gym bag · movie night
          </Pop>
        </AbsoluteFill>
      </Beat>

      {/* Beat 5 — CTA */}
      <Beat from={330} durationInFrames={90}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: CORAL }}>
          <Pop style={{ color: "#fff", fontSize: 40, fontWeight: 700 }}>sold out once already…</Pop>
          <Pop delay={8} damping={9} style={{ color: "#fff", fontFamily: display, fontSize: 92, fontWeight: 900, textAlign: "center", lineHeight: 1, marginTop: 10 }}>
            GET YOURS<br />BEFORE THEY GO
          </Pop>
          <Cart />
        </AbsoluteFill>
      </Beat>
    </AbsoluteFill>
  );
};

const Cart: React.FC = () => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 6) * 7;
  return (
    <Pop delay={22} style={{ marginTop: 34, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ background: "#fff", color: CORAL, fontWeight: 800, fontSize: 40, padding: "14px 34px", borderRadius: 999 }}>
        tap the orange cart
      </div>
      <div style={{ color: "#fff", fontSize: 46, transform: `translateY(${bob}px)`, marginTop: 6 }}>▾</div>
    </Pop>
  );
};
