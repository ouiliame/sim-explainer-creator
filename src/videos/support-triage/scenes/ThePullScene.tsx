import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, TABLE_ROWS} from "../layout";
import {SUBJECT_COL} from "../data";
import {Stage, pulseWindow, ramp} from "./_rig";

// Scene 5 — the-pull [run, freeze]. Nothing arrives from anywhere: the
// Schedule ring lights ON ITS OWN and the pill's Next dips forward
// (2:15 PM → 2:30 PM — fired and instantly re-armed). A pulse crosses the
// edge into the container; IN SYNC the five ticket+subject rows light as
// one product selection range (the run reading the inbox; synchrony only).
// The range releases as the pulse reaches the container; the container's
// live ring comes on — and HOLDS through the cut.
// Enter: armed (swap 0). Exit (freeze-cut): container live, pill swap 1,
// everything else template, CAM_ALL.
export const ThePullScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// The self-fire.
	const schedLive = t >= 1.0 && t < 2.6;
	const pillSwap = ramp(t, 1.3, 1.8);

	const pulse1 = ramp(t, 2.4, 3.4, EASING.inOut);
	const edge1Hi = pulseWindow(t, 2.4, 2.8, 4.6, 5.1);

	// The run reads the inbox — a product selection range sweeps the five
	// ticket+subject rows (only the pre-seeded columns), released as one.
	const rangeHi = (r: number) =>
		Math.min(ramp(t, 2.0 + r * 0.14, 2.5 + r * 0.14), 1 - ramp(t, 4.6, 5.2));
	const cellHi = (c: number, r: number) =>
		c <= SUBJECT_COL && r < TABLE_ROWS ? rangeHi(r) : 0;

	// The whole batch enters the desk — and the moment holds.
	const contLive = t >= 4.4;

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
