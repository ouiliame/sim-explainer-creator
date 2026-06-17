import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {BackgroundMusic, ScratchVO} from "../../components";
import {GrowScene} from "./scenes/GrowScene";
import {VO_TIMING} from "./vo-timing";

export const COMP_ID = "grow-c";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// grow-c — ONE standalone "growing workflow" outro: the workflows video's hero
// inspirational closer. A single continuous shot opens on the simplest legal
// chain (Start ▶ Triage ▶ Response), COMPACT and adjacent, the camera zoomed IN
// so it fills the frame. As each primitive is inserted, the existing blocks
// SLIDE apart to open a gap the newcomer drops into — a Condition splices in
// between Triage and Response; arms splay into newly opened vertical space; a
// Loop forms and fills; a subworkflow folds in; parallel agents complete the
// system. Construction only — NO runs. The camera fits the revealed bbox at
// every frame, so the zoom is one monotone pull-back. Authored duration is the
// visual minimum; vo-sync extends the hold to fit its narration.
const BASE_SCENES: SceneDef[] = [{name: "growing-outro", durationSec: 24, Component: GrowScene}];

export const SCENES: SceneDef[] = BASE_SCENES.map((s) => ({
	...s,
	durationSec: Math.max(s.durationSec, VO_TIMING[s.name] ?? 0),
}));

export const TOTAL_SECONDS = SCENES.reduce((acc, s) => acc + s.durationSec, 0);

export const GrowCVideo: React.FC = () => {
	let cursor = 0;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.bg, color: COLORS.text}}>
			{SCENES.map((scene) => {
				const from = cursor;
				const durationInFrames = seconds(scene.durationSec);
				cursor += durationInFrames;
				const Scene = scene.Component;
				return (
					<Sequence
						key={scene.name}
						from={from}
						durationInFrames={durationInFrames}
						layout="none"
						name={scene.name}
					>
						<Scene />
					</Sequence>
				);
			})}
			<ScratchVO compId={COMP_ID} />
			<BackgroundMusic src="music/soft-explainer-loop.mp3" />
		</AbsoluteFill>
	);
};
