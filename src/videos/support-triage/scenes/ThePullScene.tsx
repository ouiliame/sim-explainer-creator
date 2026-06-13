import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL} from "../layout";
import {SUBJECT_COL} from "../data";
import {Stage, pulseWindow, ramp} from "./_rig";

// Scene 5 — the-pull [run, freeze]. The Schedule ring lights ON ITS OWN (no
// incoming pulse — that's the point); in sync the pill's Next dip-swaps
// 3:15 → 3:30 PM (fired and re-armed). A pulse crosses edge 1; Tickets goes
// live and IN SYNC the five ticket+subject rows light as one product
// selection range (the read confirming the inbox). The range releases as the
// pulse crosses edge 2; the container's live ring latches and HOLDS the cut.
// Exit (freeze-cut): container live ring ON; pill 3:30 PM; range released.
export const ThePullScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// The self-fire: ring with no incoming pulse + the pill re-arming.
	const schedRing = t >= 1.0 && t < 2.5;
	const pillSwap = ramp(t, 1.3, 1.8);

	const pulse1 = ramp(t, 2.2, 2.9, EASING.inOut);
	const edge1Hi = pulseWindow(t, 2.2, 2.6, 4.0, 4.5);
	const ticketsLive = t >= 2.8 && t < 5.5;
	const ticketsOk = t >= 5.5 && t < 7.2;

	// The read confirms the inbox: the five ticket+subject cells sweep lit
	// (only the pre-seeded columns: c <= SUBJECT_COL), 0.14s stagger.
	const rangeHi = (r: number) =>
		Math.min(ramp(t, 3.1 + r * 0.14, 3.6 + r * 0.14), 1 - ramp(t, 5.5, 6.1));
	const cellHi = (c: number, r: number) => (c <= SUBJECT_COL ? rangeHi(r) : 0);

	const pulse2 = ramp(t, 5.6, 6.3, EASING.inOut);
	const edge2Hi = pulseWindow(t, 5.6, 6.0, 7.3, 7.8);
	const contLive = t >= 6.2;

	return (
		<Stage
			cam={CAM_ALL}
			cellHi={cellHi}
			sched={{highlighted: schedRing}}
			tickets={{highlighted: ticketsLive, state: ticketsOk ? "ok" : "none"}}
			cont={{highlighted: contLive}}
			pill={{reveal: 1, swap: pillSwap}}
			edge1={{hi: edge1Hi}}
			edge2={{hi: edge2Hi}}
			pulse1={pulse1}
			pulse2={pulse2}
			lanes={{2: {}}}
		/>
	);
};
