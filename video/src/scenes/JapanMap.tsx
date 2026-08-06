import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { JP } from "../japan";
import { C, F } from "../theme";
import { clamped, Rise, Caption, Eyebrow, H1 } from "../lib";

const { rows, cols, mask, depth, offices } = JP.fine;
const CELL = 13;
const PAD = 16;
const VW = cols * CELL + PAD * 2;
const VH = rows * CELL + 32;
const X = (c: number) => PAD + (c + 0.5) * CELL;
const Y = (r: number) => 16 + (r + 0.5) * CELL;

/** Precomputed once at module load. Deterministic, no randomness. */
const DOTS: { x: number; y: number; r: number; o: number; d: number }[] = [];
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    if (mask[r][c] !== "1") continue;
    const d = Math.min(4, Math.max(1, Number(depth[r][c])));
    const t = (d - 1) / 3;
    DOTS.push({ x: X(c), y: Y(r), r: 2.1 + 1.6 * t, o: 0.46 + 0.48 * t, d });
  }
}

/**
 * Japan as a dot matrix, resolving coastline inward.
 * The reveal is driven per depth band, not per dot, so the work stays
 * proportional to four bands rather than 566 elements.
 */
export const JapanDots: React.FC<{ startAt?: number; showNodes?: boolean }> = ({
  startAt = 0,
  showNodes = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - startAt;

  // band d fades in over 14 frames, each band 7 frames behind the last
  const bandOpacity = (d: number) => clamped(f, [d * 7, d * 7 + 14], [0, 1]);
  const nodesIn = clamped(f, [Math.round(fps * 1.05), Math.round(fps * 1.45)], [0, 1]);
  // Tokyo breathes: a slow, single, non looping settle rather than a pulse
  const hqRing = clamped(f, [Math.round(fps * 1.1), Math.round(fps * 1.9)], [0.4, 1]);

  const hq = offices.find((o) => o.hq)!;

  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} style={{ width: "100%", height: "100%" }}>
      <defs>
        <radialGradient id="hqg">
          <stop offset="0%" stopColor="#E01B38" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#E01B38" stopOpacity="0" />
        </radialGradient>
      </defs>

      {[1, 2, 3, 4].map((d) => (
        <g key={d} opacity={bandOpacity(d)}>
          {DOTS.filter((p) => p.d === d).map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#7FA0DC" opacity={p.o} />
          ))}
        </g>
      ))}

      {showNodes && (
        <g opacity={nodesIn}>
          <circle cx={X(hq.c)} cy={Y(hq.r)} r={CELL * 2.9 * hqRing} fill="url(#hqg)" />
          {offices
            .filter((o) => !o.hq)
            .map((o) => (
              <g key={o.n}>
                <circle cx={X(o.c)} cy={Y(o.r)} r={6.4} fill="#0E1B3C" />
                <circle cx={X(o.c)} cy={Y(o.r)} r={3.6} fill="#DCE6F8" />
              </g>
            ))}
          <circle cx={X(hq.c)} cy={Y(hq.r)} r={CELL} fill="#0E1B3C" opacity={0.55} />
          <circle
            cx={X(hq.c)}
            cy={Y(hq.r)}
            r={CELL * hqRing}
            fill="none"
            stroke="#E01B38"
            strokeWidth={1.6}
            opacity={0.9}
          />
          <circle cx={X(hq.c)} cy={Y(hq.r)} r={5} fill="#E01B38" />
        </g>
      )}
    </svg>
  );
};

/**
 * The signature scene. The hero is not a stock photo, it is the country the
 * product is about, drawn from real coastline data with the offices on it.
 */
export const SceneSignature: React.FC = () => {
  const frame = useCurrentFrame();
  const copyIn = clamped(frame, [26, 46], [0, 1]);

  return (
    <AbsoluteFill style={{ background: C.ink900, fontFamily: F.sans }}>
      <div style={{ position: "absolute", top: 60, bottom: 60, right: "4%", width: "44%" }}>
        <JapanDots />
      </div>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(96deg, rgba(11,16,32,1) 0%, rgba(11,16,32,1) 30%, rgba(11,16,32,.55) 46%, rgba(11,16,32,0) 62%)",
        }}
      />
      <AbsoluteFill style={{ padding: "0 128px", justifyContent: "center" }}>
        <div style={{ width: "52%", opacity: copyIn, transform: `translateY(${(1 - copyIn) * 18}px)` }}>
          <Eyebrow delay={26}>The signature</Eyebrow>
          <div style={{ height: 30 }} />
          <H1 size={72}>
            Their world map was already there.
          </H1>
          <div style={{ height: 24 }} />
          <div style={{ fontSize: 32, lineHeight: 1.45, color: C.dim, letterSpacing: "-0.012em" }}>
            Buried mid page, behind pins with 6px numbers in them. It became the hero.
          </div>
        </div>
      </AbsoluteFill>
      <Caption delay={72}>Real coastline data. 566 cells. 10 real offices.</Caption>
    </AbsoluteFill>
  );
};

/** Cold open: the map draws itself before a single word appears. */
export const SceneMapOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const label = clamped(frame, [Math.round(fps * 1.5), Math.round(fps * 2.0)], [0, 1]);

  return (
    <AbsoluteFill style={{ background: C.ink900, fontFamily: F.sans, color: C.text, alignItems: "center", justifyContent: "center" }}>
      <div style={{ height: "88%", aspectRatio: `${VW} / ${VH}` }}>
        <JapanDots />
      </div>
      <div
        style={{
          position: "absolute",
          left: 128,
          top: 132,
          opacity: label,
          transform: `translateY(${(1 - label) * 14}px)`,
        }}
      >
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, letterSpacing: ".08em" }}>
          jetro.go.jp/en
        </div>
        <div style={{ fontSize: 46, fontWeight: 700, letterSpacing: "-0.028em", marginTop: 10 }}>
          Japan&rsquo;s national trade agency
        </div>
      </div>
    </AbsoluteFill>
  );
};
