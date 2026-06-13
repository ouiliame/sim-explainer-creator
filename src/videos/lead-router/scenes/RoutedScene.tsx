import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_CHAIN, CAM_OUT} from "../layout";
import {Stage, camMix, ramp} from "./_rig";
import {LEAD1} from "../data";

// Scene 7 — routed [settle / bookend of run 1]. The settled routed state
// holds: Start/Agent/Condition ok, the `If` branch green + matched, the hot
// edge warm, Insert Hot ok, the else if/else branches and their Tables dim.
// Camera eases back ~5%. Latched (extend-safe).
// Enter: matches scene 6 exit (CAM_CHAIN, settled). Exit: same settled
// state for the coda's frame-0 boundary.
export const RoutedScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_CHAIN, CAM_OUT, ramp(t, 0.6, 2.2, EASING.inOut));

	return (
		<Stage
			cam={cam}
			leadText={LEAD1}
			startSwap={1}
			start={{state: "ok"}}
			agent={{state: "ok"}}
			cond={{state: "ok"}}
			inputTag={{resolve: 1}}
			branches={{
				0: {match: 1, handleGlow: 1, edge: {hi: 0.35}},
				1: {dim: 0.85},
				2: {dim: 0.85},
			}}
			tables={{
				0: {state: "ok"},
				1: {dim: 0.85},
				2: {dim: 0.85},
			}}
			tableWrite={{0: 0.45}}
		/>
	);
};
