import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {CAM_ALL, CAM_OUT} from "../layout";
import {isFlagged} from "../data";
import {Stage, camMix} from "./_rig";
import {cameraEase} from "../../../motion/timing";

// Scene 9 — the-desk-at-rest [settle / bookend]. The settled frame holds:
// every row triaged, two high flags burning, the chain green, the pill
// still armed for the next hour. The camera eases back ~6% and holds the
// balanced frame for VO. Enter: scene 8's exit, CAM_ALL.
export const DeskAtRestScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_ALL, CAM_OUT, cameraEase(t, 0.8, 1.6));

	return (
		<Stage
			cam={cam}
			fan={0}
			sched={{state: "ok"}}
			cont={{state: "ok"}}
			pill={{reveal: 1, swap: 1}}
			fillMix={() => 1}
			fillTint={() => 0.35}
			urgencyTint={(r) => (isFlagged(r) ? 1 : 0)}
			lanes={{2: {}}}
		/>
	);
};
