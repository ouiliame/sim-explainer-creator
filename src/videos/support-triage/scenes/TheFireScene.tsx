import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {CAM_ALL, TABLE_ROWS} from "../layout";
import {BODY_COL} from "../data";
import {Stage, ramp} from "./_rig";
import {traverse, edgeHeat} from "../../../motion/timing";

// Scene 5 — the-fire [run, freeze]. Nothing arrives from outside: the
// Schedule ring lights ON ITS OWN and the pill's Next dips forward
// (3:00 PM → 4:00 PM — fired and instantly re-armed). A pulse crosses the
// single edge into the Triage container; the container's live ring comes
// on, and IN SYNC the five subject+body rows light as one product
// selection range (the queue handed to the run; synchrony only). The range
// releases; the container live ring HOLDS through the cut.
// Enter: armed (swap 0). Exit (freeze-cut): container live, pill swap 1,
// everything else template, CAM_ALL.
export const TheFireScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// The self-fire.
	const schedLive = t >= 1.0 && t < 2.6;
	const pillSwap = ramp(t, 1.3, 1.8);

	const pulse1 = traverse(t, 2.4);
	const edge1Hi = edgeHeat(t, 2.4);

	// The container goes live as the pulse lands, and confirms its queue:
	// the subject + body cells (the input columns) light as one range.
	const contLive = t >= 3.4;
	const rangeHi = (r: number) =>
		Math.min(ramp(t, 3.5 + r * 0.14, 4.0 + r * 0.14), 1 - ramp(t, 6.0, 6.6));
	const cellHi = (c: number, r: number) =>
		c <= BODY_COL && r < TABLE_ROWS ? rangeHi(r) : 0;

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
