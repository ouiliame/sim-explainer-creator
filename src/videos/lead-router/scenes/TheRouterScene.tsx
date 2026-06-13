import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {assembleStagger} from "../../../motion/timing";
import {CAM_CHAIN} from "../layout";
import {Stage, ramp, type EdgeVis} from "./_rig";

// Scene 1 — the-router [assemble]. CAM_CHAIN. The graph assembles in flow
// order: Start → edge → Agent (Classifier) → edge → Condition (three
// branches) → three branch edges → three Table blocks (hot/warm/cold).
// Everything idle. Exit: chain assembled idle, CAM_CHAIN.
export const TheRouterScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Flow-order assembly: Start(0) → e1 → Agent(1) → e2 → Cond(2) → branch
	// edges → Tables. Use the tuned assemble cadence (1.0s gap) for blocks,
	// edges drawn just after their upstream block.
	const start = assembleStagger(t, 0);
	const agent = assembleStagger(t, 1);
	const cond = assembleStagger(t, 2);
	const e1: EdgeVis = {progress: ramp(t, 0.7, 1.3)};
	const e2: EdgeVis = {progress: ramp(t, 1.7, 2.3)};

	// Branch edges + Tables come last, fanning out (top/mid/bottom).
	const tStagger = (i: number) => assembleStagger(t, 3 + i, 0.4, 0);
	const bedge = (i: number): EdgeVis => ({progress: ramp(t, 3.0 + i * 0.3, 3.5 + i * 0.3)});

	return (
		<Stage
			cam={CAM_CHAIN}
			start={{opacity: start}}
			agent={{opacity: agent}}
			cond={{opacity: cond}}
			edge1={{progress: e1.progress}}
			edge2={{progress: e2.progress}}
			branches={{
				0: {edge: bedge(0)},
				1: {edge: bedge(1)},
				2: {edge: bedge(2)},
			}}
			tables={{
				0: {opacity: tStagger(0)},
				1: {opacity: tStagger(1)},
				2: {opacity: tStagger(2)},
			}}
		/>
	);
};
