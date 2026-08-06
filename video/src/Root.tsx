import React from "react";
import { Composition } from "remotion";
import { DstackJetro, totalFrames } from "./Video";

const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="DstackJetro"
      component={DstackJetro}
      durationInFrames={totalFrames(FPS)}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="DstackJetroSquare"
      component={DstackJetro}
      durationInFrames={totalFrames(FPS)}
      fps={FPS}
      width={1080}
      height={1080}
    />
  </>
);
