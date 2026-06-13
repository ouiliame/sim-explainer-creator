import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL} from "../layout";
import {BRANCHES} from "../data";
import {Stage, ramp, type BranchState, type LaneState} from "./_rig";
import {D, assembleStagger} from "../../../motion/timing";

const edgeDrawAt = (t: number, start: number) => ramp(t, start, start + D.edgeDraw);

// Scene 1 — the-router-assembles [assemble]. The workflow builds in flow
// order: Start → edge → Classify → edge → Condition (three branch rows
// reveal) → three branch fan edges → three Table blocks. Static CAM_ALL.
// Exit: chain + three lanes assembled idle, CAM_ALL.
export const RouterAssemblesScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Flow-order assembly (assembleStagger: ~1s gaps, EASING.out reveals).
	const start = assembleStagger(t, 0);
	const e1 = edgeDrawAt(t, 0.7);
	const classify = assembleStagger(t, 1);
	const e2 = edgeDrawAt(t, 1.7);
	const cond = assembleStagger(t, 2);
	// Three branch rows reveal in sequence after the Condition appears.
	const branchReveal = (i: number) => ramp(t, 3.0 + i * 0.45, 3.0 + i * 0.45 + 0.5, EASING.out);
	// Branch fan edges draw after the rows, then the Table blocks appear.
	const branchEdgeP = (i: number) => ramp(t, 4.6 + i * 0.4, 4.6 + i * 0.4 + 0.6);
	const tableReveal = (i: number) => assembleStagger(t, 0, 1.0, 5.6 + i * 0.5);

	const branches: Record<number, BranchState> = {};
	const lanes: Record<number, LaneState> = {};
	BRANCHES.forEach((_, i) => {
		branches[i] = {reveal: branchReveal(i)};
		lanes[i] = {
			edge: {progress: branchEdgeP(i)},
			tbl: {opacity: tableReveal(i)},
		};
	});

	return (
		<Stage
			cam={CAM_ALL}
			start={{opacity: start}}
			classify={{opacity: classify}}
			cond={{opacity: cond}}
			edge1={{progress: e1}}
			edge2={{progress: e2}}
			branches={branches}
			lanes={lanes}
		/>
	);
};
