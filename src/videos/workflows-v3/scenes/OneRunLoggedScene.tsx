import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_FAN, CAM_RUN, camMix} from "../layout";
import {pulseWindow, ramp, Stage} from "./_rig";

// Scene 5 — one run, logged. Opens on scene 4's exit (settled green chain, grid
// below at CAM_FAN). The grid fades out as the OutputBundle run-inspector fades
// in (same band 2), and the camera eases to the two-band run framing. Selecting
// the Agent log row rings it AND the Agent block above (two surfaces in sync, no
// connector line); the Output tree shows category/tokens/toolCalls. Replays the
// same run as data — nothing fresh conjured.
export const OneRunLoggedScene: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;

	// Ease from scene 4's framing out to the two-band run framing.
	const cam = camMix(CAM_FAN, CAM_RUN, ramp(t, 0.4, 2.0, EASING.inOut));

	// Crossfade the grid (inherited) out, the inspector in (same band).
	const gridIn = 1 - ramp(t, 0.6, 1.4);
	const inspectorIn = ramp(t, 1.5, 2.4);

	// Select the Agent log row — rings it + the Agent block, holds, releases.
	const agentSel = pulseWindow(t, 3.2, 3.6, 7.8, 8.2);

	return (
		<Stage
			cam={cam}
			start={{state: "ok"}}
			agent={{state: "ok", highlighted: agentSel > 0.5}}
			slack={{state: "ok"}}
			table={{state: "ok"}}
			resp={{state: "ok"}}
			inputMix={1}
			categoryResolve={1}
			gridIn={gridIn}
			writeMix={1}
			writeTint={0.35}
			inspectorIn={inspectorIn}
			agentLogSel={agentSel}
		/>
	);
};
