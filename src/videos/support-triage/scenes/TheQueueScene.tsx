import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {CAM_TABLE} from "../layout";
import {Stage, ramp} from "./_rig";
import {rowReveal, selectionPulse} from "../../../motion/timing";

// Scene 1 — the-queue [assemble]. Table-centered camera. The `tickets`
// grid assembles: chrome + headers fade in, then the five rows stagger in
// — subject + body filled, category/urgency empty. Row 1 takes a brief
// product range selection (one record of the queue) and releases before
// the cut.
// Exit state: table assembled, no selection, chain absent, CAM_TABLE.
export const TheQueueScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const tableIn = ramp(t, 0.2, 0.9);
	const rowTextReveal = (r: number) => rowReveal(t, r, 1.1);

	// Row 1 = one ticket (product row selection), released before exit.
	const rowHi = selectionPulse(t, 4.6);
	const cellHi = (_c: number, r: number) => (r === 0 ? rowHi : 0);

	return (
		<Stage
			cam={CAM_TABLE}
			tableIn={tableIn}
			rowTextReveal={rowTextReveal}
			cellHi={cellHi}
			sched={{hidden: true}}
			cont={{hidden: true}}
			edge1={{opacity: 0}}
		/>
	);
};
