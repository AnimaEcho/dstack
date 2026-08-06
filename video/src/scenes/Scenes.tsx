import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { C, F } from "../theme";
import { Rise, Caption, Eyebrow, H1, clamped, useEnter } from "../lib";

const Shell: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = C.ink900 }) => (
  <AbsoluteFill style={{ background: bg, fontFamily: F.sans }}>{children}</AbsoluteFill>
);

/* ============ 1. HOOK. The verdict lands inside three seconds. ============ */
export const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = clamped(frame, [0, 110], [1.06, 1.0]);
  const dim = clamped(frame, [12, 38], [0, 0.9]);
  const p = useEnter(30);

  return (
    <Shell>
      <AbsoluteFill style={{ transform: `scale(${scale})` }}>
        <Img
          src={staticFile("before-hero.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.45)" }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: C.ink900, opacity: dim }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
          <div
            style={{
              fontSize: 240,
              fontWeight: 700,
              lineHeight: 0.9,
              letterSpacing: "-0.05em",
              color: C.text,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            5<span style={{ color: C.dimmer }}>/10</span>
          </div>
          <div style={{ marginTop: 26, fontSize: 34, color: C.dim, letterSpacing: "-0.01em" }}>
            jetro.go.jp/en &middot; Japan&rsquo;s national trade agency
          </div>
        </div>
      </AbsoluteFill>
      <Caption delay={62}>Renders fine. Nothing decided.</Caption>
    </Shell>
  );
};

/* ============ 2. The findings land, staggered inside a 500ms window. ============ */
const FINDINGS: { n: string; label: string }[] = [
  { n: "0", label: "H1 elements with content" },
  { n: "OFF", label: "pinch zoom, user-scalable=no" },
  { n: "37/68", label: "touch targets under 44px" },
  { n: "65", label: "transitions on browser default ease" },
  { n: "0", label: "prefers-reduced-motion rules" },
  { n: "17", label: "unsystematic spacing values" },
];

export const SceneFindings: React.FC = () => (
  <Shell>
    <AbsoluteFill style={{ padding: "108px 128px", justifyContent: "center" }}>
      <Eyebrow delay={0}>design-review</Eyebrow>
      <div style={{ height: 44 }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "28px 64px" }}>
        {FINDINGS.map((f, i) => (
          // 9 frame stagger. Six items land in ~500ms total, per the stagger window rule.
          <Rise key={f.label} delay={10 + i * 9} distance={18}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 24, borderBottom: `1px solid ${C.line}`, paddingBottom: 18 }}>
              <div
                style={{
                  fontSize: 62,
                  fontWeight: 700,
                  letterSpacing: "-0.035em",
                  color: C.red,
                  fontVariantNumeric: "tabular-nums",
                  minWidth: 168,
                }}
              >
                {f.n}
              </div>
              <div style={{ fontSize: 28, color: C.dim, lineHeight: 1.35 }}>{f.label}</div>
            </div>
          </Rise>
        ))}
      </div>
    </AbsoluteFill>
    <Caption delay={78}>Every number measured in the live DOM.</Caption>
  </Shell>
);

/* ============ 3. The empty H1, the single worst one, held on its own. ============ */
export const SceneH1: React.FC = () => {
  const frame = useCurrentFrame();
  const width = clamped(frame, [22, 60], [0, 100]);
  return (
    <Shell>
      <AbsoluteFill style={{ padding: "108px 128px", justifyContent: "center" }}>
        <Eyebrow>The one that matters most</Eyebrow>
        <div style={{ height: 40 }} />
        <Rise delay={8}>
          <H1 size={88} style={{ maxWidth: 1500 }}>
            The only &lt;h1&gt; on the page is the cookie banner. And it is empty.
          </H1>
        </Rise>
        <div style={{ height: 52 }} />
        <Rise delay={22}>
          <div
            style={{
              fontFamily: F.mono,
              fontSize: 27,
              color: C.dim,
              background: "rgba(255,255,255,0.04)",
              border: `1px solid ${C.line}`,
              borderRadius: 8,
              padding: "26px 30px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <span style={{ color: C.dimmer }}>&lt;h1</span> id=<span style={{ color: C.amber }}>"consent_banner_title"</span>
            <span style={{ color: C.dimmer }}>&gt;&lt;/h1&gt;</span>
            <div
              style={{
                position: "absolute",
                left: 30,
                bottom: 18,
                height: 3,
                background: C.red,
                width: `${width * 6.4}px`,
              }}
            />
          </div>
        </Rise>
      </AbsoluteFill>
      <Caption delay={44}>21 headings on the page. Not one of them an H1.</Caption>
    </Shell>
  );
};

/* ============ 4. Intent, written before anything was touched. ============ */
const INTENT: [string, string][] = [
  ["Human", "a foreign executive weighing entry into Japan, ten minutes between meetings"],
  ["Job", "find the one door that matches how far along they already are"],
  ["Feeling", "institutional precision. Not bureaucratic, not a startup landing page"],
];

export const SceneIntent: React.FC = () => (
  <Shell bg={C.ink800}>
    <AbsoluteFill style={{ padding: "108px 128px", justifyContent: "center" }}>
      <Eyebrow>design-improve</Eyebrow>
      <div style={{ height: 46 }} />
      {INTENT.map(([k, v], i) => (
        <Rise key={k} delay={12 + i * 12} distance={20}>
          <div style={{ display: "flex", gap: 40, alignItems: "baseline", marginBottom: 34 }}>
            <div
              style={{
                fontFamily: F.mono,
                fontSize: 26,
                color: C.red,
                minWidth: 168,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              {k}
            </div>
            <div style={{ fontSize: 40, color: C.text, lineHeight: 1.34, letterSpacing: "-0.018em", maxWidth: 1180 }}>
              {v}
            </div>
          </div>
        </Rise>
      ))}
    </AbsoluteFill>
    <Caption delay={58}>Intent first. Every choice has to answer to it.</Caption>
  </Shell>
);

/* ============ 5. The reveal. A wipe, because a crossfade hides the comparison. ============ */
export const SceneReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cut = clamped(frame, [Math.round(fps * 0.7), Math.round(fps * 2.4)], [0, 100], Easing.bezier(0.65, 0, 0.35, 1));

  return (
    <Shell>
      <AbsoluteFill>
        <Img src={staticFile("before-hero.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {/* after wipes in from the right edge, leftward */}
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${100 - cut}%)` }}>
        <Img src={staticFile("after-hero.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {/* the seam */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${100 - cut}%`,
            width: 4,
            background: C.red,
            opacity: cut > 0.5 && cut < 99.5 ? 1 : 0,
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: 56, left: 60, ...tagStyle, opacity: clamped(frame, [0, 12], [0, 1]) }}>BEFORE</div>
        <div style={{ position: "absolute", top: 56, right: 60, ...tagStyle, opacity: clamped(frame, [Math.round(fps * 1.1), Math.round(fps * 1.6)], [0, 1]) }}>AFTER</div>
      </AbsoluteFill>
    </Shell>
  );
};

const tagStyle: React.CSSProperties = {
  fontFamily: F.sans,
  fontSize: 22,
  fontWeight: 700,
  letterSpacing: "0.18em",
  color: C.text,
  background: "rgba(8,12,26,0.82)",
  border: `1px solid ${C.lineStrong}`,
  padding: "12px 22px",
  borderRadius: 4,
};

/* ============ 6. The scoreboard. ============ */
const ROWS: [string, string, string][] = [
  ["Targets under 44px", "37 of 68", "0 of 18"],
  ["Contrast failures", "1", "0"],
  ["Easing curves", "browser default", "one, chosen"],
  ["Reduced motion", "absent", "present"],
  ["Spacing values", "17", "7, on a scale"],
  ["Type sizes", "10", "7 steps"],
];

export const SceneScore: React.FC = () => (
  <Shell bg={C.ink800}>
    <AbsoluteFill style={{ padding: "108px 128px", justifyContent: "center" }}>
      <Eyebrow>design-ship</Eyebrow>
      <div style={{ height: 44 }} />
      {ROWS.map(([label, before, after], i) => (
        <Rise key={label} delay={8 + i * 8} distance={16}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 320px 60px 320px",
              alignItems: "center",
              gap: 24,
              padding: "20px 0",
              borderBottom: `1px solid ${C.line}`,
            }}
          >
            <div style={{ fontSize: 32, color: C.dim, letterSpacing: "-0.01em" }}>{label}</div>
            <div style={{ fontSize: 34, color: C.dimmer, textAlign: "right", textDecoration: "line-through", fontVariantNumeric: "tabular-nums" }}>
              {before}
            </div>
            <div style={{ fontSize: 30, color: C.red, textAlign: "center" }}>&rarr;</div>
            <div style={{ fontSize: 36, color: C.green, fontWeight: 700, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
              {after}
            </div>
          </div>
        </Rise>
      ))}
    </AbsoluteFill>
  </Shell>
);

/* ============ 7. The self catch. The part most demos leave out. ============ */
const CAUGHT = [
  "box-shadow animated on card hover",
  "gap and padding-left animated on rows",
  "13 type sizes, while claiming 5",
];

export const SceneSelfCatch: React.FC = () => (
  <Shell>
    <AbsoluteFill style={{ padding: "108px 128px", justifyContent: "center" }}>
      <Rise>
        <H1 size={76} style={{ maxWidth: 1480 }}>
          Then we ran the gate on our own rebuild.
        </H1>
      </Rise>
      <div style={{ height: 18 }} />
      <Rise delay={14}>
        <div style={{ fontSize: 76, fontWeight: 700, color: C.red, letterSpacing: "-0.032em" }}>It failed.</div>
      </Rise>
      <div style={{ height: 46 }} />
      {CAUGHT.map((t, i) => (
        <Rise key={t} delay={30 + i * 9} distance={16}>
          <div style={{ display: "flex", gap: 22, alignItems: "center", marginBottom: 22 }}>
            <span style={{ color: C.red, fontSize: 30, fontFamily: F.mono }}>&times;</span>
            <span style={{ fontSize: 33, color: C.dim, letterSpacing: "-0.012em" }}>{t}</span>
          </div>
        </Rise>
      ))}
    </AbsoluteFill>
    <Caption delay={64}>All three fixed, not argued away.</Caption>
  </Shell>
);

/* ============ 8. End card. ============ */
export const SceneEnd: React.FC = () => {
  const frame = useCurrentFrame();
  const glow = clamped(frame, [0, 50], [0, 0.5]);
  const CMDS = ["/dstack", "/design-review", "/design-improve", "/design-motion", "/design-system", "/design-ship"];
  return (
    <Shell>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 60% at 50% 44%, rgba(224,27,56,${glow * 0.34}) 0%, rgba(11,16,32,0) 70%)`,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Rise>
          <div style={{ fontSize: 168, fontWeight: 700, letterSpacing: "-0.05em", color: C.text, lineHeight: 1 }}>
            dstack
          </div>
        </Rise>
        <div style={{ height: 22 }} />
        <Rise delay={10}>
          <div style={{ fontSize: 36, color: C.dim, letterSpacing: "-0.012em" }}>
            The design stack for Claude Code
          </div>
        </Rise>
        <div style={{ height: 56 }} />
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center", maxWidth: 1400 }}>
          {CMDS.map((c, i) => (
            <Rise key={c} delay={22 + i * 6} distance={12}>
              <div
                style={{
                  fontFamily: F.mono,
                  fontSize: 26,
                  color: C.dim,
                  border: `1px solid ${C.line}`,
                  borderRadius: 6,
                  padding: "13px 22px",
                }}
              >
                {c}
              </div>
            </Rise>
          ))}
        </div>
        <div style={{ height: 64 }} />
        <Rise delay={58}>
          <div style={{ fontFamily: F.mono, fontSize: 30, color: C.text }}>
            github.com/AnimaEcho/<span style={{ color: C.red }}>dstack</span>
          </div>
        </Rise>
      </AbsoluteFill>
    </Shell>
  );
};
