import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {CAM_ALL} from "../layout";
import {BRANCHES} from "../data";
import {Stage, pulseWindow, ramp, type BranchState, type LaneState} from "./_rig";
import {edgeHeat, traverse} from "../../../motion/timing";

// Scene 4 — the-lead-arrives [run, freeze]. The Start block fires on its own
// (blue ring, no incoming pulse — the inbound lead). Pulse crosses edge 1;
// Classify goes live and IN SYNC its Messages <start.input> resolves to the
// lead. Classify settles ok; pulse crosses edge 2 into the Condition;
// Condition live ring latches and HOLDS through the cut.
// Exit (freeze-cut): Classify ok, Condition live, Messages resolved, CAM_ALL.
export const TheLeadArrivesScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// The self-fire: Start ring with NO incoming pulse — the lead arrives.
	const startRing = t >= 0.8 && t < 2.4;
	const startOk = t >= 2.4; // Start ran; settles green (carries to scene 5)

	const pulse1 = traverse(t, 2.2);
	const e1Heat = edgeHeat(t, 2.2);
	const classifyLive = t >= 2.8 && t < 5.2;
	const classifyOk = t >= 5.2;
	// Messages <start.input> resolves to the lead as Classify goes live.
	const classifyResolve = ramp(t, 3.2, 3.7);

	const pulse2 = traverse(t, 5.6);
	const e2Heat = edgeHeat(t, 5.6);
	const condLive = t >= 6.2; // latches, holds through the cut

	const branches: Record<number, BranchState> = {};
	const lanes: Record<number, LaneState> = {};
	BRANCHES.forEach((_, i) => {
		branches[i] = {};
		lanes[i] = {tbl: {}};
	});

	return (
		<Stage
			cam={CAM_ALL}
			start={{highlighted: startRing, state: startOk ? "ok" : "none"}}
			classify={{highlighted: classifyLive, state: classifyOk ? "ok" : "none"}}
			cond={{highlighted: condLive}}
			edge1={{hi: e1Heat}}
			edge2={{hi: e2Heat}}
			pulse1={pulse1}
			pulse2={pulse2}
			classifyResolve={classifyResolve}
			classifyGlow={pulseWindow(t, 3.0, 3.3, 3.5, 3.8)}
			branches={branches}
			lanes={lanes}
		/>
	);
};
