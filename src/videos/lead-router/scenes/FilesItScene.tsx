import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_CHAIN, CAM_FORK} from "../layout";
import {Stage, camMix, ramp} from "./_rig";
import {LEAD1} from "../data";

// Scene 6 — files-it [freeze-cut continuation: the write]. Enter: CAM_FORK,
// Condition live, If matched, others dimmed, Insert Hot live (matches scene
// 5 exit). The Insert Hot block's Insert Row / hot-leads rows glow with the
// green output tint and the block settles ok; the Condition settles ok; the
// hot branch keeps its green; the two un-taken Tables stay dimmed. The
// camera eases back out to the whole graph.
// Exit: routed settled — Insert Hot ok, hot branch green, others dim,
// Condition ok; CAM_CHAIN.
export const FilesItScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_FORK, CAM_CHAIN, ramp(t, 1.6, 3.2, EASING.inOut));

	// The write: the Insert rows glow green, then the block settles ok.
	const write = ramp(t, 0.6, 1.4) * (1 - 0.55 * ramp(t, 2.2, 3.0));
	const tableOk = t >= 1.6;
	const condOk = t >= 2.0;

	return (
		<Stage
			cam={cam}
			leadText={LEAD1}
			startSwap={1}
			start={{state: "ok"}}
			agent={{state: "ok"}}
			cond={{state: condOk ? "ok" : "none", highlighted: !condOk}}
			inputTag={{resolve: 1}}
			branches={{
				0: {match: 1, handleGlow: 1, edge: {hi: 0.35}},
				1: {dim: 0.85},
				2: {dim: 0.85},
			}}
			tables={{
				0: {state: tableOk ? "ok" : "none", highlighted: !tableOk},
				1: {dim: 0.85},
				2: {dim: 0.85},
			}}
			tableWrite={{0: write}}
		/>
	);
};
