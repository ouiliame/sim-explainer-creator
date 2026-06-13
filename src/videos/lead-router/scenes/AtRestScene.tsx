import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, type BranchId, type Cam} from "../layout";
import {RUNS} from "../data";
import {Stage, camMix, ramp, type BranchState} from "./_rig";

// Scene 7 — at-rest [settle / bookend]. CAM_ALL eases back ~6%. The settled
// router holds: chain green, the `else` path green to cold-leads (one row
// filed, residue), the two un-taken branches (hot, warm) at rest dark. Latched,
// extend-safe for VO.
// Enter: scene 6's exit (cold filed, CAM_ALL). No motion after the camera.
const CAM_OUT: Cam = {...CAM_ALL, s: CAM_ALL.s * 0.94};

export const AtRestScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_ALL, CAM_OUT, ramp(t, 0.6, 2.2, EASING.inOut));

	// All finals latched (cold path filed, hot/warm dark).
	const branches: Partial<Record<BranchId, BranchState>> = {
		0: {dim: 1, table: {opacity: 1}},
		1: {dim: 1, table: {opacity: 1}},
		2: {match: 1, table: {opacity: 1, state: "ok"}},
	};

	return (
		<Stage
			cam={cam}
			start={{opacity: 1, state: "ok"}}
			agent={{opacity: 1, state: "ok"}}
			cond={{opacity: 1, state: "ok"}}
			classifyResolve={1}
			leadValue={RUNS.run2.lead}
			branches={branches}
			destKey="cold"
			destIn={1}
			appendMix={1}
			appendTint={0.35}
		/>
	);
};
