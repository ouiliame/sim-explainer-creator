import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL} from "../layout";
import {Stage, ramp} from "./_rig";

// Scene 4 — armed [morph at state level]. A blue editing ring lands on
// Schedule (deploying is an act you perform ON the workflow); the armed
// pill rises above it — green dot + "Every hour · Next: Jun 13, 3:00 PM".
// The ring releases; the pill STAYS (the scene's residue, persists to the
// final frame).
// Enter: idle. Exit: armed — pill at 3:00 PM (swap 0), CAM_ALL.
export const ArmedScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const editing = t >= 0.6 && t < 2.6;
	const pillReveal = ramp(t, 1.5, 2.1, EASING.out);

	return (
		<Stage
			cam={CAM_ALL}
			sched={{highlighted: editing}}
			pill={{reveal: pillReveal, swap: 0}}
			lanes={{2: {}}}
		/>
	);
};
