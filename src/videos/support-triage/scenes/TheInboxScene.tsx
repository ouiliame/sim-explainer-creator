import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {CAM_TABLE, TABLE_COLS} from "../layout";
import {Stage, pulseWindow, ramp} from "./_rig";

// Scene 1 — the-inbox [assemble]. Table-centered camera. The `tickets`
// grid assembles: header row (ticket/category/urgency with type icons),
// five rows stagger in — ticket text only (category/urgency empty until
// a run writes them). Row 1 takes a brief product range selection and
// releases.
// Exit: table assembled, selection released, chain hidden, CAM_TABLE.
export const TheInboxScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const tableIn = ramp(t, 0.2, 0.9);
	const rowTextReveal = (r: number) => ramp(t, 1.1 + r * 0.35, 1.7 + r * 0.35);

	// One record briefly selected, then released — "a row is one ticket."
	const rowHi = pulseWindow(t, 4.6, 5.0, 6.2, 6.6);
	const cellHi = (_c: number, r: number) => (r === 0 ? rowHi : 0);

	return (
		<Stage
			cam={CAM_TABLE}
			tableIn={tableIn}
			rowTextReveal={rowTextReveal}
			cellHi={(c, r) => (c < TABLE_COLS ? cellHi(c, r) : 0)}
			sched={{hidden: true}}
			read={{hidden: true}}
			cont={{hidden: true}}
			edge1={{opacity: 0}}
			edge2={{opacity: 0}}
		/>
	);
};
