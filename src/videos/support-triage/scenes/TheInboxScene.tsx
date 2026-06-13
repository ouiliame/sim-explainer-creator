import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {CAM_TABLE} from "../layout";
import {Stage, pulseWindow, ramp} from "./_rig";

// Scene 1 — the-inbox [assemble]. Static CAM_TABLE, the inbox hero-framed.
// Chrome + headers fade in; five rows stagger in (ticket + subject only;
// category/urgency empty). Row 1 takes a brief product range selection and
// releases — "each row is one ticket," shown.
// Exit: table assembled, selection released, CAM_TABLE.
export const TheInboxScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const rowText = (r: number) => ramp(t, 1.1 + r * 0.35, 1.7 + r * 0.35);

	// Row 1 (index 0) range selection, every cell, up then released.
	const sel = pulseWindow(t, 4.6, 5.0, 6.2, 6.6);
	const cellHi = (_c: number, r: number) => (r === 0 ? sel : 0);

	return (
		<Stage
			cam={CAM_TABLE}
			tableIn={ramp(t, 0.2, 0.9)}
			rowTextReveal={rowText}
			cellHi={cellHi}
			sched={{hidden: true}}
			tickets={{hidden: true}}
			cont={{hidden: true}}
			lanes={{2: {cls: {hidden: true}, rec: {hidden: true}}}}
		/>
	);
};
