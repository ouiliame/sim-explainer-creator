import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {CAM_ALL, CAM_TABLE} from "../layout";
import {BRANCHES} from "../data";
import {Stage, camMix, pulseWindow, type BranchState, type LaneState} from "./_rig";

// Scene 2 — the-empty-table [zoom-aside]. World dims; the camera leans toward
// the Hot leads block, and beside it the hot-leads destination table reveals:
// columns lead/company/tier, prior rows seeded, the last row empty — the
// surface the hot branch writes to. Reverts before the cut.
// Exit: chain + three lanes assembled idle, table aside gone, CAM_ALL.
export const EmptyTableScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Lean in, hold on the table, lean back out — all reverts before the cut.
	const lean = pulseWindow(t, 0.3, 1.7, 5.0, 6.4);
	const cam = camMix(CAM_ALL, CAM_TABLE, lean);
	const dim = pulseWindow(t, 0.3, 1.0, 5.4, 6.1) * 0.65;
	const tableIn = pulseWindow(t, 0.9, 1.6, 5.6, 6.3);

	const branches: Record<number, BranchState> = {};
	const lanes: Record<number, LaneState> = {};
	BRANCHES.forEach((_, i) => {
		branches[i] = {};
		lanes[i] = {tbl: {}};
	});

	return (
		<Stage
			cam={cam}
			dim={dim}
			start={{}}
			classify={{}}
			cond={{}}
			branches={branches}
			lanes={lanes}
			tableIn={tableIn}
			hotFillMix={0}
		/>
	);
};
