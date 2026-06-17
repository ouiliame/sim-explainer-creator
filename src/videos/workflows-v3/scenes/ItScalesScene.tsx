import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_OUT, CAM_RUN, camMix} from "../layout";
import {pulseWindow, ramp, Stage} from "./_rig";

// Scene 6 — it scales (the brief HYPE beat). Opens on scene 5's exit (chain
// settled green, inspector below, refs resolved); the inspector fades, the green
// clears, the camera eases back to frame the whole board smaller — "one node in
// a bigger system." Two new blocks grow into the workflow (a Knowledge source
// the Agent can call, a second Agent after the Response), edges drawing to them:
// the same simple primitives compose into a richer system. A compressed run blip
// sweeps the enlarged graph once. Hold on the balanced, fuller workflow.
export const ItScalesScene: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;

	// Ease back from the run framing to the smaller whole-board framing.
	const cam = camMix(CAM_RUN, CAM_OUT, ramp(t, 0.4, 2.2, EASING.inOut));

	// Inherit scene 5's exit, then release it.
	const inspectorIn = 1 - ramp(t, 0.4, 1.2); // inspector fades out
	const green = t < 1.0; // green clears
	const categoryResolve = 1 - ramp(t, 0.6, 1.2); // refs revert to tags

	// New blocks grow in (fade + edges draw to them).
	const kbEdge = ramp(t, 2.0, 2.6);
	const kbNode = ramp(t, 2.3, 2.9, EASING.out);
	const a2Edge = ramp(t, 2.6, 3.2);
	const a2Node = ramp(t, 2.9, 3.5, EASING.out);

	// A compressed run blip sweeps the enlarged graph once (recap energy).
	const sweep = (start: number) => pulseWindow(t, start, start + 0.25, start + 0.45, start + 0.7);
	const b0 = 4.0;
	const startBlip = sweep(b0);
	const agentBlip = sweep(b0 + 0.45);
	const kbBlip = sweep(b0 + 0.45); // KB pulses with the Agent (a tool call)
	const slackBlip = sweep(b0 + 0.9);
	const tableBlip = sweep(b0 + 0.9);
	const respBlip = sweep(b0 + 1.35);
	const a2Blip = sweep(b0 + 1.8);

	return (
		<Stage
			cam={cam}
			start={{highlighted: startBlip > 0.5, state: green ? "ok" : "none"}}
			agent={{highlighted: agentBlip > 0.5, state: green ? "ok" : "none"}}
			slack={{highlighted: slackBlip > 0.5, state: green ? "ok" : "none"}}
			table={{highlighted: tableBlip > 0.5, state: green ? "ok" : "none"}}
			resp={{highlighted: respBlip > 0.5, state: green ? "ok" : "none"}}
			kb={{opacity: kbNode, highlighted: kbBlip > 0.5}}
			agent2={{opacity: a2Node, highlighted: a2Blip > 0.5}}
			eAgentKb={{progress: kbEdge, opacity: kbNode > 0 ? 1 : 0}}
			eRespAgent2={{progress: a2Edge, opacity: a2Node > 0 ? 1 : 0}}
			inputMix={1}
			categoryResolve={categoryResolve}
			inspectorIn={inspectorIn}
			agentLogSel={0}
		/>
	);
};
