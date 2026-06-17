import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_AGENT, CAM_ALL, camMix} from "../layout";
import {pulseWindow, ramp, Stage} from "./_rig";

// Scene 3 — data flows by reference. The run starts: input dips into Start, a
// pulse crosses to the Agent, the Agent goes live and produces its `category`.
// The SAME <agent.category> reference then resolves DOWNSTREAM — glowing in the
// Slack Text, Table Data, and Response Data rows at once. One output, referenced
// in three places. Ends on the live Agent + resolved refs (freeze into scene 4).
export const DataFlowsScene: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;

	// Camera eases back from the Agent close-up (scene 2's exit) to the home
	// framing so the downstream references are all in frame.
	const cam = camMix(CAM_AGENT, CAM_ALL, ramp(t, 0.2, 1.6, EASING.inOut));

	// Scene 2 left the surrounding blocks dimmed (0.35) with the Agent focal —
	// inherit that and release it as the camera pulls back to the whole flow.
	const undim = 1 - ramp(t, 0.2, 1.4, EASING.inOut);

	// Input lands.
	const inputMix = ramp(t, 1.4, 1.8);
	const startBlip = t >= 1.7 && t < 2.2;
	const pStartAgent = ramp(t, 2.1, 2.75, EASING.inOut);

	// Agent goes live and stays live (freeze carry).
	const agentLive = t >= 2.75;

	// The category output resolves at the Agent, then the same reference
	// resolves downstream. Glow rises as the resolution lands.
	const categoryGlow = pulseWindow(t, 3.6, 3.9, 5.6, 5.9);
	const categoryResolve = ramp(t, 3.9, 4.5);

	return (
		<Stage
			cam={cam}
			start={{highlighted: startBlip, dim: undim}}
			agent={{highlighted: agentLive}}
			slack={{dim: undim}}
			table={{dim: undim}}
			resp={{dim: undim}}
			inputMix={inputMix}
			categoryGlow={categoryGlow}
			categoryResolve={categoryResolve}
			pStartAgent={pStartAgent}
		/>
	);
};
