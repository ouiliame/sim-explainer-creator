import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_COND, CAM_TABLE} from "../layout";
import {BRANCHES, MATCHED_LANE} from "../data";
import {Stage, camMix, ramp, type BranchState, type LaneState} from "./_rig";
import {cellFill, cellTint} from "../../../motion/timing";

// Scene 6 — the-write [run continuation + table fill]. The camera eases from
// the Condition out to frame the Hot leads block beside its table. The hot
// lane's pulse already reached the Hot leads Table block (freeze-cut in); it
// goes live then ok (Insert Row), and 0.7s later the destination table's empty
// row fills with the routed lead — green output tint pulsing to residue. The
// two dark lanes/tables stay untouched.
// Exit: hot Table ok, destination row filled with residue, warm/cold dark.
export const TheWriteScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Ease from the Condition framing out to the table framing — leave the
	// detail to watch the consequence land (market-desk scene-7 idiom).
	const cam = camMix(CAM_COND, CAM_TABLE, ramp(t, 0.4, 2.0, EASING.inOut));

	// The hot Table block: live as the write runs, then ok.
	const tblLive = t >= 1.0 && t < 2.6;
	const tblOk = t >= 2.6;
	// The destination row fills 0.7s after the write lands (cause→effect).
	const fillMix = cellFill(t, 3.3);
	const fillTint = cellTint(t, 3.3);
	// The Condition settles green once the write has landed (the run is done).
	const condOk = t >= 5.0;

	const tableIn = ramp(t, 0.3, 1.0, EASING.out);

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
		lanes[i] = {
			tbl: matched
				? {highlighted: tblLive, state: tblOk ? "ok" : "none"}
				: {dim: 1},
			edge: matched ? {hi: 0} : {},
		};
	});

	return (
		<Stage
			cam={cam}
			start={{state: "ok"}}
			classify={{state: "ok"}}
			cond={{highlighted: !condOk, state: condOk ? "ok" : "none"}}
			classifyResolve={1}
			branches={branches}
			lanes={lanes}
			tableIn={tableIn}
			hotFillMix={fillMix}
			hotFillTint={fillTint}
		/>
	);
};
