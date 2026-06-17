import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {BackgroundMusic, ScratchVO} from "../../components";
import {TheWorkflowScene} from "./scenes/TheWorkflowScene";
import {ABlockUpCloseScene} from "./scenes/ABlockUpCloseScene";
import {DataFlowsScene} from "./scenes/DataFlowsScene";
import {TheFanScene} from "./scenes/TheFanScene";
import {OneRunLoggedScene} from "./scenes/OneRunLoggedScene";
import {ItScalesScene} from "./scenes/ItScalesScene";
import {VO_TIMING} from "./vo-timing";

export const COMP_ID = "workflows-v3";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// workflows-v3 (script-v1.md) — "Workflows: where AI systems become executable."
// ONE set piece (Start → Agent → {Slack, Table} → Response, a fan A→{B,C}→D);
// scenes render <Stage/> and differ only in camera + state props. ONE run shown
// three ways (handoff → fan execution → logged record), then a brief scale-up
// outro. Authored durations are visual minimums; vo-sync re-times each scene to
// its narration (extend-only).
const BASE_SCENES: SceneDef[] = [
	{name: "the-workflow", durationSec: 9, Component: TheWorkflowScene},
	{name: "a-block-up-close", durationSec: 9, Component: ABlockUpCloseScene},
	{name: "data-flows", durationSec: 10, Component: DataFlowsScene},
	{name: "the-fan", durationSec: 9, Component: TheFanScene},
	{name: "one-run-logged", durationSec: 10, Component: OneRunLoggedScene},
	{name: "it-scales", durationSec: 9, Component: ItScalesScene},
];

export const SCENES: SceneDef[] = BASE_SCENES.map((s) => ({
	...s,
	durationSec: Math.max(s.durationSec, VO_TIMING[s.name] ?? 0),
}));

export const TOTAL_SECONDS = SCENES.reduce((acc, s) => acc + s.durationSec, 0);

export const WorkflowsVideo: React.FC = () => {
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
