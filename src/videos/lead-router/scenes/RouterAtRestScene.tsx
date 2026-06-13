import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_TABLE} from "../layout";
import {BRANCHES, MATCHED_LANE} from "../data";
import {Stage, camMix, ramp, type BranchState, type LaneState} from "./_rig";

// Scene 7 — the-router-at-rest [settle / bookend]. Opens on the settled table
// framing (freeze-cut from scene 6) and eases back to the home framing: the
// whole router at rest. Chain green, hot lane green with its row filled, the
// warm/cold branches + Tables still dimmed and dark. Holds for VO.
// Everything is latched (no oscillators) — extend-safe.
export const RouterAtRestScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Ease back from the table framing to the home framing.
	const cam = camMix(CAM_TABLE, CAM_ALL, ramp(t, 0.6, 2.4, EASING.inOut));

	const branches: Record<number, BranchState> = {};
	const lanes: Record<number, LaneState> = {};
	BRANCHES.forEach((_, i) => {
		const matched = i === MATCHED_LANE;
		branches[i] = {
			match: matched ? 1 : 0,
			handleGlow: matched ? 1 : 0,
			resolve: matched ? 1 : 0,
			dim: matched ? 0 : 1,
		};
		lanes[i] = {tbl: matched ? {state: "ok"} : {dim: 1}};
	});

	return (
		<Stage
			cam={cam}
			start={{state: "ok"}}
			classify={{state: "ok"}}
			cond={{state: "ok"}}
			classifyResolve={1}
			branches={branches}
			lanes={lanes}
			tableIn={1}
			hotFillMix={1}
			hotFillTint={0.35}
		/>
	);
};
