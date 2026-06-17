import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_AGENT, CAM_ALL, camMix} from "../layout";
import {pulseWindow, ramp, Stage} from "./_rig";

// Scene 2 — the Agent block up close. The camera eases to the Agent; its three
// config rows are read under a selection ring (Model → Messages → Format), the
// <start.input> reference glows (a live reference, not literal text). Everything
// else dimmed. One idea: a block is a configured unit; its fields are its program.
export const ABlockUpCloseScene: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;

	// Camera eases from the home framing to the Agent over the first beat.
	const camM = ramp(t, 0.3, 1.7, EASING.inOut);
	const cam = camMix(CAM_ALL, CAM_AGENT, camM);

	// The other blocks dim away (Agent stays full) as we focus.
	const dimOthers = ramp(t, 0.6, 1.6, EASING.inOut);

	// Selection ring while reading the rows.
	const editing = t >= 1.9 && t < 6.6;
	// Per-row read: Messages glow (the focal reference fact) then the input tag.
	const msgGlow = pulseWindow(t, 3.4, 3.7, 4.7, 5.0);
	const startInputGlow = pulseWindow(t, 4.6, 4.9, 5.9, 6.2);

	return (
		<Stage
			cam={cam}
			start={{dim: dimOthers}}
			agent={{highlighted: editing}}
			slack={{dim: dimOthers}}
			table={{dim: dimOthers}}
			resp={{dim: dimOthers}}
			agentMsgGlow={msgGlow}
			startInputGlow={startInputGlow}
		/>
	);
};
