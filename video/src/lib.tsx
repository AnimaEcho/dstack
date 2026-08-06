import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { C, F, EASE_OUT } from "./theme";

/** Every interpolate is clamped at both ends. Unclamped values fly off screen. */
export const clamped = (
  frame: number,
  input: [number, number],
  output: [number, number],
  easing = Easing.bezier(...EASE_OUT),
) =>
  interpolate(frame, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Settled spring for entrances. damping 200 reads as decided, not bouncy. */
export const useEnter = (delay = 0, damping = 200) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping }, durationInFrames: Math.round(fps * 0.8) });
};

/** Rise and fade, the one entrance used everywhere. Travel stays short. */
export const Rise: React.FC<{
  delay?: number;
  distance?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, distance = 22, children, style }) => {
  const p = useEnter(delay);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * distance}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Caption bar. Two lines max, lower third, inside the safe margin.
 *  The absolute positioning lives on the OUTER element. A transform on an
 *  ancestor creates a containing block, which would re-anchor `bottom` to a
 *  zero height wrapper instead of the frame. */
const CaptionShell: React.FC<{ delay: number; children: React.ReactNode }> = ({ delay, children }) => {
  const p = useEnter(delay);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 92,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: p,
        transform: `translateY(${(1 - p) * 14}px)`,
      }}
    >
      {children}
    </div>
  );
};

export const Caption: React.FC<{ children: React.ReactNode; delay?: number }> = ({
  children,
  delay = 0,
}) => (
  <CaptionShell delay={delay}>
      <div
        style={{
          maxWidth: 1180,
          padding: "18px 34px",
          background: "rgba(8,12,26,0.86)",
          border: `1px solid ${C.line}`,
          borderRadius: 8,
          color: C.text,
          fontFamily: F.sans,
          fontSize: 40,
          lineHeight: 1.32,
          fontWeight: 500,
          letterSpacing: "-0.015em",
          textAlign: "center",
        }}
      >
      {children}
    </div>
  </CaptionShell>
);

/** Small uppercase label with the red rule, the same eyebrow as the rebuild. */
export const Eyebrow: React.FC<{ children: React.ReactNode; delay?: number }> = ({
  children,
  delay = 0,
}) => (
  <Rise delay={delay} distance={12}>
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        fontFamily: F.sans,
        fontSize: 22,
        fontWeight: 700,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color: C.dim,
      }}
    >
      <span style={{ width: 40, height: 3, background: C.red, display: "block" }} />
      {children}
    </div>
  </Rise>
);

export const H1: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({
  children,
  size = 104,
  style,
}) => (
  <div
    style={{
      fontFamily: F.sans,
      fontSize: size,
      fontWeight: 700,
      lineHeight: 1.04,
      letterSpacing: "-0.032em", // negative tracking on display type, always
      color: C.text,
      ...style,
    }}
  >
    {children}
  </div>
);
