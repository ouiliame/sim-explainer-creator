import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_COND} from "../layout";
import {BRANCHES, MATCHED_LANE} from "../data";
import {Stage, camMix, ramp, pulseWindow, type BranchState, type LaneState} from "./_rig";
import {edgeHeat, traverse} from "../../../motion/timing";

// Scene 5 — the-fork [THE MONEY SHOT]. The camera leans onto the Condition.
// It evaluates top to bottom: the if (hot) branch's <classify.tier> resolves
// to 'hot', the row takes a green match tint and its handle glows; the warm
// and else rows dim to 0.35 (checked-not-matched / not reached). ONE pulse
// leaves the matched handle down the hot lane; the other two lanes stay dark;
// their Table blocks dim. Exactly one branch — shown as color, no word.
// Exit (freeze-cut): hot matched (green + handle glow), warm/cold dimmed,
// hot lane pulse done, two Tables dimmed, Condition live; camera at CAM_COND.
export const TheForkScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_ALL, CAM_COND, ramp(t, 0.4, 1.8, EASING.inOut));

	// The Condition reads the tier on each branch in turn (top to bottom): the
	// if row glows + resolves to 'hot' and MATCHES; warm is checked (glows
	// briefly) but doesn't match → dims; else is never reached → dims.
	const evalGlow = (i: number) => {
		if (i === 0) return pulseWindow(t, 2.0, 2.3, 3.0, 3.4);
		if (i === 1) return pulseWindow(t, 2.6, 2.9, 3.4, 3.8);
		return 0;
	};
	// The hot branch resolves its <classify.tier> to 'hot' and stays resolved.
	const hotResolve = ramp(t, 2.8, 3.3);
	// The hot branch matches (green tint) and its handle glows.
	const hotMatch = ramp(t, 3.2, 3.8, EASING.out);
	const hotHandle = ramp(t, 3.6, 4.2, EASING.out);
	// Warm + else dim once the match lands (not matched / not reached).
	const unmatchedDim = ramp(t, 3.6, 4.4);
	// One pulse leaves the matched handle down the hot lane.
	const hotPulse = traverse(t, 4.6);
	const hotEdgeHeat = edgeHeat(t, 4.6);

	const branches: Record<number, BranchState> = {};
	const lanes: Record<number, LaneState> = {};
	BRANCHES.forEach((_, i) => {
		const matched = i === MATCHED_LANE;
		branches[i] = {
			glow: evalGlow(i),
			resolve: matched ? hotResolve : 0,
			match: matched ? hotMatch : 0,
			handleGlow: matched ? hotHandle : 0,
			dim: matched ? 0 : unmatchedDim,
		};
		lanes[i] = {
			tbl: matched ? {} : {dim: unmatchedDim},
			edge: matched ? {hi: hotEdgeHeat} : {},
			pulse: matched ? hotPulse : 0,
		};
	});

	return (
		<Stage
			cam={cam}
			start={{state: "ok"}}
			classify={{state: "ok"}}
			cond={{highlighted: true}}
			classifyResolve={1}
			branches={branches}
			lanes={lanes}
		/>
	);
};
