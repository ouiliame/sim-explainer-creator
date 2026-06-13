import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_OUT} from "../layout";
import {isUrgent} from "../data";
import {Stage, camMix, ramp} from "./_rig";

// Scene 9 — the-desk-at-rest [settle / bookend]. The settled frame holds:
// every row classified + recorded, the urgent rows flagged by color, the
// chain green, the pill armed for the next hour. The camera eases back ~6%
// and holds. All finals latched (extend-safe for any downstream VO).
// Enter: settled (matches scene 8 exit), CAM_ALL → CAM_OUT.
export const DeskAtRestScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_ALL, CAM_OUT, ramp(t, 0.8, 2.4, EASING.inOut));

	return (
		<Stage
			cam={cam}
			fan={0}
			cont={{state: "ok"}}
			sched={{state: "ok"}}
			read={{state: "ok"}}
			pill={{reveal: 1, swap: 1}}
			fillMix={() => 1}
			fillTint={() => 0.35}
			urgencyTint={(r) => (isUrgent(r) ? 1 : 0)}
			lanes={{2: {}}}
		/>
	);
};
