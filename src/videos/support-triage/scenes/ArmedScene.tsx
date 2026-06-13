import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL} from "../layout";
import {Stage, ramp} from "./_rig";

// Scene 4 — armed [morph at state level]. A blue editing ring lands on
// Schedule (deploying is an act you perform on the workflow); the pill rises
// above the block — green dot + "Every 15 min · Next: Jun 13, 3:15 PM". The
// ring releases; the pill STAYS (the armed state persists to the final frame).
// Exit: armed — pill Next 3:15 PM, CAM_ALL.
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
