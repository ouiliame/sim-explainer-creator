import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_TABLE} from "../layout";
import {Stage, camMix, ramp, type LaneState} from "./_rig";

// Scene 2 — the-desk-takes-shape [assemble + camera ease]. The camera
// eases out from the hero table to the home framing as the chain
// assembles underneath in flow order: Schedule → edge → Read Tickets →
// edge → the Triage container → inner pill wire → Classifier → lane edge
// → Record. Camera move only; nothing relayouts.
// Exit: chain assembled idle, CAM_ALL.
export const DeskTakesShapeScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_TABLE, CAM_ALL, ramp(t, 0.3, 2.4, EASING.inOut));

	const schedIn = ramp(t, 2.0, 2.6, EASING.out);
	const edge1 = ramp(t, 3.0, 3.6);
	const readIn = ramp(t, 4.0, 4.6, EASING.out);
	const edge2 = ramp(t, 5.2, 5.8);
	const contIn = ramp(t, 6.2, 7.0, EASING.out);
	const pillEdgeIn = ramp(t, 7.8, 8.4);
	const clsIn = ramp(t, 8.4, 9.0, EASING.out);
	const laneEdgeIn = ramp(t, 9.8, 10.3);
	const recIn = ramp(t, 10.3, 10.9, EASING.out);

	const midLane: LaneState = {
		cls: {opacity: clsIn},
		rec: {opacity: recIn},
		edgeIn: {progress: pillEdgeIn, opacity: pillEdgeIn > 0 ? 1 : 0},
		edgeA: {progress: laneEdgeIn, opacity: laneEdgeIn > 0 ? 1 : 0},
	};

	return (
		<Stage
			cam={cam}
			sched={{opacity: schedIn}}
			read={{opacity: readIn}}
			cont={{opacity: contIn}}
			edge1={{progress: edge1, opacity: edge1 > 0 ? 1 : 0}}
			edge2={{progress: edge2, opacity: edge2 > 0 ? 1 : 0}}
			lanes={{2: midLane}}
		/>
	);
};
