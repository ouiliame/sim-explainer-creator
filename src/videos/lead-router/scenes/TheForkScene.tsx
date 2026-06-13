import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_CHAIN, type BranchId} from "../layout";
import {Stage, camMix, ramp, type BranchState} from "./_rig";

// Scene 2 — the-fork [assemble, fork-framed]. Camera eases CAM_CHAIN →
// CAM_ALL. The three branch edges draw on (one per branch), fanning to three
// Table blocks (Insert Row → hot-leads / warm-leads / cold-leads) that grow
// in. The destination surface appears, seeded + captioned hot-leads. Nothing
// has run yet.
// Enter: scene 1's exit (chain assembled, branches present, CAM_CHAIN).
// Exit: full router idle (3 Table blocks, dest seeded), CAM_ALL.
export const TheForkScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_CHAIN, CAM_ALL, ramp(t, 0.3, 2.2, EASING.inOut));

	// Branch edges + their Table blocks assemble top → bottom (0.5s stagger).
	const edgeProg = (i: number) => ramp(t, 2.2 + i * 0.5, 2.8 + i * 0.5);
	const tableIn = (i: number) => ramp(t, 2.7 + i * 0.5, 3.3 + i * 0.5, EASING.out);
	// The branch handles light (wire → blue) briefly as their edge draws, then
	// settle back to plain wire — they're just connection points here.
	const handle = (i: number) =>
		Math.min(ramp(t, 2.2 + i * 0.5, 2.5 + i * 0.5), 1 - ramp(t, 4.4 + i * 0.5, 4.9 + i * 0.5));

	const destIn = ramp(t, 4.6, 5.4, EASING.out);

	const branches: Partial<Record<BranchId, BranchState>> = {};
	([0, 1, 2] as BranchId[]).forEach((i) => {
		branches[i] = {
			handleGlow: handle(i),
			edge: {progress: edgeProg(i)},
			table: {opacity: tableIn(i)},
		};
	});

	return (
		<Stage
			cam={cam}
			start={{opacity: 1}}
			agent={{opacity: 1}}
			cond={{opacity: 1}}
			branches={branches}
			destKey="hot"
			destIn={destIn}
			appendMix={0}
		/>
	);
};
