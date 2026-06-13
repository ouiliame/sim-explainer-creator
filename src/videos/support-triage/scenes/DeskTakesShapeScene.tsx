import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_TABLE} from "../layout";
import {Stage, camMix, ramp} from "./_rig";

// Scene 2 — the-desk-takes-shape [assemble + camera ease]. The camera eases
// out (CAM_TABLE → CAM_ALL); the table glides up. Below, the workflow
// assembles in flow order: Schedule → edge → Tickets → edge → the Triage
// container → inner pill wire → Classify → lane edge → Record.
// Exit: chain assembled idle, CAM_ALL.
export const DeskTakesShapeScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_TABLE, CAM_ALL, ramp(t, 0.3, 2.4, EASING.inOut));

	const sched = ramp(t, 2.0, 2.6, EASING.out);
	const edge1 = ramp(t, 3.0, 3.6);
	const tickets = ramp(t, 4.0, 4.6, EASING.out);
	const edge2 = ramp(t, 5.2, 5.8);
	const cont = ramp(t, 6.2, 7.0, EASING.out);
	const innerWire = ramp(t, 7.8, 8.4);
	const cls = ramp(t, 8.4, 9.0, EASING.out);
	const laneE = ramp(t, 9.8, 10.3);
	const rec = ramp(t, 10.3, 10.9, EASING.out);

	return (
		<Stage
			cam={cam}
			sched={{opacity: sched}}
			tickets={{opacity: tickets}}
			cont={{opacity: cont}}
			edge1={{progress: edge1}}
			edge2={{progress: edge2}}
			lanes={{
				2: {
					cls: {opacity: cls},
					rec: {opacity: rec},
					edgeIn: {progress: innerWire},
					edgeA: {progress: laneE},
				},
			}}
		/>
	);
};
