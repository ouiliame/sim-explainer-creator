import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {BackgroundMusic, ScratchVO} from "../../components";
import {TheWorkflowScene} from "../workflows-v3/scenes/TheWorkflowScene";
import {ABlockUpCloseScene} from "../workflows-v3/scenes/ABlockUpCloseScene";
import {DataFlowsScene} from "../workflows-v3/scenes/DataFlowsScene";
import {TheFanScene} from "../workflows-v3/scenes/TheFanScene";
import {OneRunLoggedScene} from "../workflows-v3/scenes/OneRunLoggedScene";
import {GrowOutroScene} from "./scenes/GrowOutroScene";
import {VO_TIMING} from "./vo-timing";

export const COMP_ID = "workflows-final-a";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// workflows-final-a — THE FINAL workflows video.
//
// The accepted workflows-v3 teaching BODY (beats 1–5: the workflow → a block up
// close → data flows → the fan → one run logged), playing in order, then its old
// scale-up outro REPLACED by a growing-workflow inspirational OUTRO. The outro
// SEEDS from v3's own end-state (the support-triage fan, green-settled with the
// run inspector below — pixel-identical to beat 5's exit) and GROWS it bigger
// while the camera zooms out: a Condition splices in, a Loop forms, a subworkflow
// and parallel agents accrete — construction only, no runs. Seam is SEAMLESS.
//
// Authored durations are visual minimums; vo-sync re-times each scene to its
// narration (extend-only).
const BASE_SCENES: SceneDef[] = [
	{name: "the-workflow", durationSec: 9, Component: TheWorkflowScene},
	{name: "a-block-up-close", durationSec: 9, Component: ABlockUpCloseScene},
	{name: "data-flows", durationSec: 10, Component: DataFlowsScene},
	{name: "the-fan", durationSec: 9, Component: TheFanScene},
	{name: "one-run-logged", durationSec: 10, Component: OneRunLoggedScene},
	{name: "growing-outro", durationSec: 21, Component: GrowOutroScene},
];

export const SCENES: SceneDef[] = BASE_SCENES.map((s) => ({
	...s,
	durationSec: Math.max(s.durationSec, VO_TIMING[s.name] ?? 0),
}));

export const TOTAL_SECONDS = SCENES.reduce((acc, s) => acc + s.durationSec, 0);

export const WorkflowsFinalVideo: React.FC = () => {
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
