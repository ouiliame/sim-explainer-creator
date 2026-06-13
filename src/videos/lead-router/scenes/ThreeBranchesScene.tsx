import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {Stage, pulseWindow} from "./_rig";
import {CAM_CHAIN} from "../layout";

// Scene 2 — three-branches [zoom-aside on the Condition]. World dims 0.35
// except the Condition (the focal object stays lit). Blue editing ring on
// the Condition; the three branch rows are READ one at a time (glow sweeps
// If → else if → else), each JS value visible. Ring releases, world undims.
// Exit: chain assembled idle, branches un-glowed, world undimmed, CAM_CHAIN.
export const ThreeBranchesScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Selective dim of the world (everything but the Condition) on one window.
	const dimW = pulseWindow(t, 0.4, 0.9, 5.6, 6.1) * 0.55;
	const editing = t >= 0.5 && t < 5.8;

	// Read each branch in turn — a glow sweep down the three rows.
	const glow = (i: number) => pulseWindow(t, 1.4 + i * 0.9, 1.7 + i * 0.9, 2.5 + i * 0.9, 2.9 + i * 0.9);

	return (
		<Stage
			cam={CAM_CHAIN}
			start={{dim: dimW}}
			agent={{dim: dimW}}
			cond={{highlighted: editing}}
			edge1={{opacity: 1 - dimW}}
			edge2={{opacity: 1 - dimW}}
			branches={{
				0: {glow: glow(0), edge: {opacity: 1 - dimW}},
				1: {glow: glow(1), edge: {opacity: 1 - dimW}},
				2: {glow: glow(2), edge: {opacity: 1 - dimW}},
			}}
			tables={{
				0: {dim: dimW},
				1: {dim: dimW},
				2: {dim: dimW},
			}}
		/>
	);
};
