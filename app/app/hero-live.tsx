"use client";

import { SceneStage, type Frame, type Shot } from "@/components/scene/stage";

const shot = (time: number): Shot => ({ target: [0, 0, 0], distance: 17, yaw: .3 + time * .02, pitch: .15 + Math.sin(time * .09) * .04, roll: -.16, focal: 1.7 });
const draw = ({ scene, time }: Frame) => scene.hole({ at: [0, 0, 0], radius: 1, time: time + 40, steps: 220 });

export default function HeroLive({ paused, onStop }: Readonly<{ paused: boolean; onStop: () => void }>) {
  return <SceneStage label="A black hole." shot={shot} shotKey="hero" draw={draw} paused={paused} onSlow={onStop} onFail={onStop} />;
}
