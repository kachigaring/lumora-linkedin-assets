import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  staticFile,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  spring,
} from "remotion";

const FPS = 30;
const IMG_W = 1086;
const IMG_H = 1448;

// Caption phrases synced to vo3.mp3 (tag trimmed; seconds)
const CAPS: { t: number; e: number; text: string }[] = [
  { t: 0.0, e: 1.25, text: "STOP\nSCROLLING 🛑" },
  { t: 1.3, e: 4.65, text: "LAST DAY\nat this price" },
  { t: 5.3, e: 7.35, text: "add it to your\nbasket NOW" },
  { t: 7.45, e: 8.65, text: "go all the way\nto checkout" },
  { t: 8.66, e: 10.4, text: "before the price\ngoes back UP ⬆️" },
];

export const Bottles3: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const t = frame / FPS;

  // cover-scale the image to fill the vertical canvas
  const cover = Math.max(width / IMG_W, height / IMG_H);

  // slow breathing zoom in-and-out + gentle pan (Ken Burns)
  const prog = frame / durationInFrames;
  const zoom = 1.0 + 0.16 * (0.5 - 0.5 * Math.cos(prog * Math.PI * 2)); // 1.0 -> 1.16 -> 1.0
  const scale = cover * zoom;
  const panX = Math.sin(prog * Math.PI * 2) * 22; // subtle horizontal drift
  const panY = interpolate(prog, [0, 1], [18, -18]); // gentle vertical glide

  // red badge pulse
  const badgeIn = spring({ frame: frame - 6, fps: FPS, config: { damping: 11, stiffness: 150 } });
  const pulse = 1 + 0.05 * Math.sin(t * 7);

  return (
    <AbsoluteFill style={{ backgroundColor: "#efe7ef", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${panX}px, ${panY}px) scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        <Img
          src={staticFile("bottles3.png")}
          style={{ width: IMG_W, height: IMG_H, objectFit: "cover", position: "absolute", left: "50%", top: "50%", marginLeft: -IMG_W / 2, marginTop: -IMG_H / 2 }}
        />
      </AbsoluteFill>

      {/* top + bottom readability scrims */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to bottom, rgba(40,10,45,0.45) 0%, rgba(40,10,45,0) 26%, rgba(40,10,45,0) 60%, rgba(40,10,45,0.5) 100%)",
        }}
      />

      {/* red LAST DAY / 50% OFF badge */}
      <div
        style={{
          position: "absolute",
          top: 150,
          right: 70,
          width: 220,
          height: 220,
          transform: `scale(${badgeIn * pulse})`,
          transformOrigin: "center center",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: "radial-gradient(circle at 38% 32%, #ff5a66 0%, #e4121f 60%, #b00812 100%)",
            border: "6px solid #fff",
            boxShadow: "0 14px 40px rgba(180,8,18,0.55)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            textAlign: "center",
            fontFamily: "Arial, sans-serif",
          }}
        >
          <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1, letterSpacing: -1, textShadow: "0 2px 6px rgba(0,0,0,0.3)" }}>50%</div>
          <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.05, marginTop: 2 }}>OFF</div>
          <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: 3, marginTop: 8, background: "#fff", color: "#e4121f", padding: "3px 10px", borderRadius: 20 }}>
            LAST DAY
          </div>
        </div>
      </div>

      {/* captions */}
      {CAPS.map((c, i) => {
        const vis = t >= c.t && t < c.e;
        if (!vis) return null;
        const local = (t - c.t) * FPS;
        const pop = spring({ frame: local, fps: FPS, config: { damping: 12, stiffness: 180 } });
        const sc = 0.86 + 0.14 * pop;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: height * 0.60,
              textAlign: "center",
              transform: `scale(${sc})`,
              padding: "0 70px",
            }}
          >
            <span
              style={{
                display: "inline-block",
                whiteSpace: "pre-line",
                fontFamily: "Arial Black, Arial, sans-serif",
                fontWeight: 900,
                fontSize: 92,
                lineHeight: 1.05,
                color: "#fff",
                letterSpacing: -1,
                textShadow:
                  "0 0 2px #6a1a7a, 3px 3px 0 #5a1468, -3px 3px 0 #5a1468, 3px -3px 0 #5a1468, -3px -3px 0 #5a1468, 0 10px 30px rgba(0,0,0,0.45)",
              }}
            >
              {c.text}
            </span>
          </div>
        );
      })}

      {/* end CTA bar */}
      {t > 9.9 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 120,
            textAlign: "center",
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontFamily: "Arial Black, Arial, sans-serif",
              fontWeight: 900,
              fontSize: 54,
              color: "#fff",
              background: "linear-gradient(90deg,#e4121f,#ff5a66)",
              padding: "18px 40px",
              borderRadius: 50,
              boxShadow: "0 12px 34px rgba(180,8,18,0.5)",
              letterSpacing: 0.5,
            }}
          >
            tap the orange basket 🛒
          </span>
        </div>
      )}

      <Audio src={staticFile("vo3.mp3")} />
    </AbsoluteFill>
  );
};
