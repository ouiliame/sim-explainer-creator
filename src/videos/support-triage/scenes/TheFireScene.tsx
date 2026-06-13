import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, TABLE_ROWS} from "../layout";
import {URGENCY_COL} from "../data";
import {Stage, pulseWindow, ramp} from "./_rig";

// Scene 5 — the-fire [run, freeze]. Nothing arrives from anywhere: the
// Schedule ring lights ON ITS OWN and the pill's Next dips forward
// (3:00 PM → 4:00 PM — fired and instantly re-armed). IN SYNC the five
// table rows light as one product selection range (the run reading the
// inbox; synchrony only). The range releases as the pulse crosses the
// edge into the container; the container's live ring comes on — and HOLDS
// through the cut.
// Enter: armed (swap 0). Exit (freeze-cut): container live, pill swap 1,
// everything else template, CAM_ALL.
export const TheFireScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// The self-fire.
	const schedLive = t >= 1.0 && t < 2.8;
	const pillSwap = ramp(t, 1.3, 1.8);

	// The run reads the whole inbox — live ring and the range, in sync.
	// The full row (all four columns) lights: the run takes every ticket.
	const rangeHi = (r: number) =>
		Math.min(ramp(t, 2.2 + r * 0.14, 2.7 + r * 0.14), 1 - ramp(t, 4.4, 5.0));
	const cellHi = (c: number, r: number) =>
		c <= URGENCY_COL && r < TABLE_ROWS ? rangeHi(r) : 0;

	// The batch enters the desk — and the moment holds.
	const pulse1 = ramp(t, 4.5, 5.4, EASING.inOut);
	const edge1Hi = pulseWindow(t, 4.5, 4.9, 6.2, 6.7);
	const contLive = t >= 5.4;

	return (
		<Stage
			cam={CAM_ALL}
			cellHi={cellHi}
			sched={{highlighted: schedLive}}
			cont={{highlighted: contLive}}
			edge1={{hi: edge1Hi}}
			pulse1={pulse1}
			pill={{reveal: 1, swap: pillSwap}}
			lanes={{2: {}}}
		/>
	);
};
