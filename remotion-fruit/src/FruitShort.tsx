import React from "react";
import {
  AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig,
  interpolate, spring, Sequence, Easing,
} from "remotion";

const CREAM = "#fff7f0";
const CORAL = "#ff415a";
const BERRY = "#c0356b";
const GREEN = "#2fa15f";
const INK = "#2a1a22";
const SUN = "#ffb43d";

const display = "'Arial Black', Inter, system-ui, sans-serif";
const sans = "Inter, system-ui, sans-serif";

const Beat: React.FC<{ from: number; durationInFrames: number; children: React.ReactNode }>
  = ({ from, durationInFrames, children }) => (
    <Sequence from={from} durationInFrames={durationInFrames}>{children}</Sequence>
  );

// full-bleed image that slowly punches in
const Hero: React.FC<{ src: string; fit?: "cover" | "contain"; from?: number; to?: number; bg?: string }>
  = ({ src, fit = "cover", from = 1.05, to = 1.22, bg = CREAM }) => {
    const frame = useCurrentFrame();
    const { durationInFrames } = useVideoConfig();
    const z = interpolate(frame, [0, durationInFrames], [from, to], { easing: Easing.out(Easing.ease), extrapolateRight: "clamp" });
    return (
      <AbsoluteFill style={{ background: bg }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: fit, transform: `scale(${z})` }} />
      </AbsoluteFill>
    );
  };

const Scrim: React.FC<{ pos: "top" | "bottom" | "full"; color?: string }> = ({ pos, color = "rgba(20,8,14," }) => {
  const g = pos === "top"
    ? `linear-gradient(180deg, ${color}0.72) 0%, ${color}0) 42%)`
    : pos === "bottom"
      ? `linear-gradient(0deg, ${color}0.78) 0%, ${color}0) 46%)`
      : `linear-gradient(180deg, ${color}0.5) 0%, ${color}0.15) 40%, ${color}0.6) 100%)`;
  return <AbsoluteFill style={{ background: g }} />;
};

const Pop: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties; damping?: number }>
  = ({ delay = 0, children, style, damping = 13 }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const s = spring({ frame: frame - delay, fps, config: { damping, mass: 0.8 } });
    const sc = interpolate(s, [0, 1], [0.55, 1]);
    return <div style={{ ...style, opacity: s, transform: `scale(${sc})` }}>{children}</div>;
  };

// a hard "slam" word: overshoots then settles, for the hook
const Slam: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties }>
  = ({ delay = 0, children, style }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const s = spring({ frame: frame - delay, fps, config: { damping: 9, stiffness: 220, mass: 0.9 } });
    const sc = interpolate(s, [0, 1], [1.6, 1]);
    const op = interpolate(frame - delay, [0, 2], [0, 1], { extrapolateRight: "clamp" });
    return <div style={{ ...style, opacity: op, transform: `scale(${sc})` }}>{children}</div>;
  };

const Stroke: React.CSSProperties = { WebkitTextStroke: "0px", textShadow: "0 4px 0 rgba(0,0,0,0.22), 0 2px 10px rgba(0,0,0,0.35)" };

// drifting fruit emoji for energy/motion
const FruitConfetti: React.FC<{ seed?: number; n?: number }> = ({ seed = 1, n = 14 }) => {
  const frame = useCurrentFrame();
  const emojis = ["🍓", "🥝", "🫐", "🥭", "🍑", "🍏"];
  const items = React.useMemo(() => Array.from({ length: n }, (_, i) => {
    const r = (Math.sin(seed * 99 + i * 71.3) + 1) / 2;
    const r2 = (Math.cos(seed * 51 + i * 33.7) + 1) / 2;
    return { x: r * 100, size: 34 + r2 * 44, speed: 0.5 + r * 1.3, emoji: emojis[i % emojis.length], sway: 20 + r2 * 40, ph: r * 6 };
  }), [seed, n]);
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {items.map((it, i) => {
        const y = 1180 - ((frame * it.speed * 7 + i * 140) % 1400);
        const x = it.x * 10.8 + Math.sin(frame / 22 + it.ph) * it.sway;
        return <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: it.size, opacity: 0.85, transform: `rotate(${Math.sin(frame / 18 + i) * 25}deg)` }}>{it.emoji}</div>;
      })}
    </AbsoluteFill>
  );
};

export const FruitShort: React.FC = () => {
  const frame = useCurrentFrame();
  // quick shake on the very first frames for a pattern-interrupt
  const shake = frame < 10 ? Math.sin(frame * 3) * (10 - frame) : 0;

  return (
    <AbsoluteFill style={{ background: INK, fontFamily: sans }}>
      {/* BEAT 1 — HOOK (0–3.3s): full-bleed fruit, slammed claim */}
      <Beat from={0} durationInFrames={99}>
        <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
          <Hero src="grid.png" fit="cover" from={1.25} to={1.42} bg={INK} />
          <Scrim pos="full" />
          <FruitConfetti seed={3} n={12} />
        </AbsoluteFill>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 40 }}>
          <Slam style={{ color: "#fff", fontFamily: display, fontSize: 118, fontWeight: 900, textAlign: "center", lineHeight: 0.95, ...Stroke }}>
            THESE SOLD<br />OUT IN DAYS
          </Slam>
          <Pop delay={26} damping={10} style={{
            marginTop: 26, background: CORAL, color: "#fff", fontWeight: 900, fontSize: 46,
            padding: "14px 34px", borderRadius: 999, ...Stroke,
          }}>
            so I restocked 👀
          </Pop>
        </AbsoluteFill>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 90 }}>
          <Pop delay={44} style={{ color: "#fff", fontSize: 34, fontWeight: 700, ...Stroke }}>…and they're just fruit 🍓</Pop>
        </AbsoluteFill>
      </Beat>

      {/* BEAT 2 — product (3.3–6.3s) */}
      <Beat from={99} durationInFrames={90}>
        <AbsoluteFill style={{ background: CREAM }} />
        <AbsoluteFill style={{ top: "24%", bottom: "1%" }}>
          <Img src={staticFile("box.png")} style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "center top", transform: `scale(${interpolate(frame, [99, 189], [1.12, 1.22])})` }} />
        </AbsoluteFill>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 90 }}>
          <Slam style={{ color: BERRY, fontFamily: display, fontSize: 92, fontWeight: 900, textAlign: "center", lineHeight: 0.95 }}>REAL FRUIT.</Slam>
          <Pop delay={10} style={{ color: INK, fontSize: 48, fontWeight: 800, marginTop: 6 }}>nothing else.</Pop>
          <Pop delay={20} style={{ color: INK, fontSize: 30, marginTop: 20, textAlign: "center", maxWidth: 820, opacity: 0.8 }}>
            picked, frozen & crisped — stays crunchy, keeps the goodness
          </Pop>
        </AbsoluteFill>
      </Beat>

      {/* BEAT 3 — flavours (6.3–9.3s): full-bleed grid */}
      <Beat from={189} durationInFrames={90}>
        <Hero src="grid.png" fit="cover" from={1.08} to={1.2} bg={INK} />
        <Scrim pos="top" />
        <FruitConfetti seed={7} n={10} />
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 80 }}>
          <Slam style={{ color: "#fff", fontFamily: display, fontSize: 86, fontWeight: 900, textAlign: "center", lineHeight: 0.95, ...Stroke }}>
            SO MANY<br />FLAVOURS
          </Slam>
          <Pop delay={12} style={{ color: "#fff", fontSize: 34, fontWeight: 700, marginTop: 14, ...Stroke }}>
            strawberry · mango · kiwi · blueberry
          </Pop>
        </AbsoluteFill>
      </Beat>

      {/* BEAT 4 — benefits (9.3–12s) */}
      <Beat from={279} durationInFrames={81}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: GREEN }}>
          <Slam style={{ color: "#fff", fontFamily: display, fontSize: 72, fontWeight: 900, marginBottom: 26, textAlign: "center", ...Stroke }}>
            SNACK WITHOUT<br />THE GUILT
          </Slam>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", maxWidth: 840 }}>
            {[["No added sugar", BERRY, 6], ["Gluten free", CORAL, 11], ["Vegan", SUN, 16], ["100% natural", INK, 21]].map(([t, c, d]) => (
              <Pop key={t as string} delay={d as number} style={{ background: c as string, color: "#fff", fontWeight: 800, fontSize: 36, padding: "12px 28px", borderRadius: 999, margin: 7 }}>{t as string}</Pop>
            ))}
          </div>
          <Pop delay={30} style={{ color: "#fff", fontSize: 30, marginTop: 26, opacity: 0.95 }}>lunchbox · gym bag · movie night</Pop>
        </AbsoluteFill>
      </Beat>

      {/* BEAT 5 — CTA (12–15s) */}
      <Beat from={360} durationInFrames={90}>
        <Hero src="grid.png" fit="cover" from={1.15} to={1.28} bg={INK} />
        <Scrim pos="full" color="rgba(192,24,48," />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <Pop style={{ color: "#fff", fontSize: 40, fontWeight: 700, ...Stroke }}>last time they sold out…</Pop>
          <Slam delay={8} style={{ color: "#fff", fontFamily: display, fontSize: 90, fontWeight: 900, textAlign: "center", lineHeight: 0.95, marginTop: 10, ...Stroke }}>
            DON'T MISS<br />THEM AGAIN
          </Slam>
          <Cart />
        </AbsoluteFill>
      </Beat>
    </AbsoluteFill>
  );
};

const Cart: React.FC = () => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 5) * 8;
  return (
    <Pop delay={22} style={{ marginTop: 36, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ background: "#fff", color: CORAL, fontWeight: 900, fontSize: 42, padding: "16px 38px", borderRadius: 999, boxShadow: "0 8px 0 rgba(0,0,0,0.2)" }}>
        tap the orange cart
      </div>
      <div style={{ color: "#fff", fontSize: 50, transform: `translateY(${bob}px)`, marginTop: 8, ...Stroke }}>▾</div>
    </Pop>
  );
};
