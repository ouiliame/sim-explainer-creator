import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_OUT, type LaneId} from "../layout";
import {isFlagged} from "../data";
import {Stage, camMix, ramp, type LaneState} from "./_rig";

// Scene 9 — the-desk-at-rest [settle / bookend]. The settled frame holds:
// every row classified, the high-urgency flags burning, the chain green, the
// pill armed for the next tick. The camera eases back ~6% and holds. All
// finals latched (fillMix=1, residue everywhere, flag on the high rows) —
// extend-safe for any VO retiming.
export const DeskAtRestScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_ALL, CAM_OUT, ramp(t, 0.8, 2.4, EASING.inOut));

	const ok = (): LaneState => ({cls: {state: "ok"}, rec: {state: "ok"}});
	const lanes: Partial<Record<LaneId, LaneState>> = {2: ok()};

	return (
		<Stage
			cam={cam}
			fan={0}
			cont={{state: "ok"}}
			sched={{state: "ok"}}
			tickets={{state: "ok"}}
			pill={{reveal: 1, swap: 1}}
			fillMix={() => 1}
			fillTint={() => 0.35}
			flagTint={(r) => (isFlagged(r) ? 1 : 0)}
			lanes={lanes}
		/>
	);
};
