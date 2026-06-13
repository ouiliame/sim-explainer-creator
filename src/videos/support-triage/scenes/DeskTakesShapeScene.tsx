import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_TABLE} from "../layout";
import {Stage, camMix, ramp} from "./_rig";
import {cameraEase} from "../../../motion/timing";

// Scene 2 — the-desk-takes-shape [assemble + camera ease]. The camera
// eases out (the table glides to the top of frame — same layout, camera
// move only) while the workflow assembles in flow order: Schedule → edge
// → the Triage container — and inside it, ONE lane: inner wire → Classify
// → Record.
// Enter: scene 1's exit (table only, CAM_TABLE). Exit: chain assembled
// idle, CAM_ALL.
export const DeskTakesShapeScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_TABLE, CAM_ALL, cameraEase(t, 0.3, 2.1));

	// Assembly in flow order (the clock → the container → the lane's two
	// blocks).
	const schedIn = ramp(t, 2.0, 2.6, EASING.out);
	const edge1 = ramp(t, 3.2, 3.8);
	const contIn = ramp(t, 4.4, 5.2, EASING.out);
	const edgeIn = ramp(t, 6.0, 6.6);
	const clsIn = ramp(t, 6.6, 7.2, EASING.out);
	const edgeA = ramp(t, 8.0, 8.5);
	const recIn = ramp(t, 8.5, 9.1, EASING.out);

	return (
		<Stage
			cam={cam}
			sched={{opacity: schedIn}}
			cont={{opacity: contIn}}
			edge1={{progress: edge1}}
			lanes={{
				2: {
					cls: {opacity: clsIn},
					rec: {opacity: recIn},
					edgeIn: {progress: edgeIn},
					edgeA: {progress: edgeA},
				},
			}}
		/>
	);
};
