// Same token language as the JETRO rebuild, so the video and the work agree.
export const C = {
  ink900: "#0B1020",
  ink800: "#111931",
  ink700: "#192F60",
  line: "rgba(255,255,255,0.12)",
  lineStrong: "rgba(255,255,255,0.28)",
  text: "#FFFFFF",
  dim: "#A7B4D0",
  dimmer: "#6C7A99",
  red: "#E01B38",
  redDeep: "#C8102E",
  green: "#3DD68C",
  amber: "#F5B33C",
} as const;

export const F = {
  sans: '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
  mono: '"SF Mono", ui-monospace, Menlo, monospace',
} as const;

// Four durations and one curve, the same ladder design-motion prescribes.
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const SAFE = 108; // 10% of 1080 height, the safe margin rule
