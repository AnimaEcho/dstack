import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { C } from "./theme";
import {
  SceneHook, SceneFindings, SceneH1, SceneIntent,
  SceneReveal, SceneScore, SceneSelfCatch, SceneEnd,
} from "./scenes/Scenes";
import { SceneMapOpen, SceneSignature } from "./scenes/JapanMap";

/** Durations in seconds. Frame counts are always derived from fps. */
export const PLAN: { comp: React.FC; secs: number }[] = [
  { comp: SceneMapOpen,   secs: 3.4 },   // cold open: the map draws itself
  { comp: SceneHook,      secs: 3.4 },   // the verdict, over the real site
  { comp: SceneFindings,  secs: 5.4 },
  { comp: SceneH1,        secs: 4.6 },
  { comp: SceneIntent,    secs: 4.6 },
  { comp: SceneSignature, secs: 4.8 },   // why the map is the hero
  { comp: SceneReveal,    secs: 4.2 },
  { comp: SceneScore,     secs: 5.0 },
  { comp: SceneSelfCatch, secs: 4.6 },
  { comp: SceneEnd,       secs: 4.8 },
];

export const totalFrames = (fps: number) =>
  PLAN.reduce((sum, s) => sum + Math.round(s.secs * fps), 0);

export const DstackJetro: React.FC = () => {
  const { fps } = useVideoConfig();
  let at = 0;
  return (
    <AbsoluteFill style={{ background: C.ink900 }}>
      {PLAN.map(({ comp: Comp, secs }, i) => {
        const dur = Math.round(secs * fps);
        const from = at;
        at += dur;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Comp />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
