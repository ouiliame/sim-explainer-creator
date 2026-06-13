import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_CHAIN, type BranchId} from "../layout";
import {traverse, edgeHeat} from "../../../motion/timing";
import {RUNS} from "../data";
import {Stage, camMix, pulseWindow, ramp, type BranchState} from "./_rig";

// Scene 3 — classify [run, scale 1]. Camera leans CAM_ALL → CAM_CHAIN. A lead
// arrives (pulse Start→Agent); the Agent goes live then ok; its Messages
// reference resolves <start.input> to the hot lead and the classification
// surfaces (<agent.tier> → "hot" in the branch values). Pulse Agent→Condition;
// the Condition goes live and HOLDS through the cut.
// Enter: full router idle, CAM_ALL. Exit (freeze-cut): Condition live,
// classified, Agent ok, CAM_CHAIN.
export const ClassifyScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_ALL, CAM_CHAIN, ramp(t, 0.4, 2.0, EASING.inOut));

	// The lead enters at Start and crosses to the Agent.
	const pulseSA = traverse(t, 1.6);
	const edgeSAHi = edgeHeat(t, 1.6);

	// Agent works: live, then ok; the classification resolves in its Messages.
	const agentLive = t >= 2.4 && t < 4.6;
	const agentOk = t >= 4.6;
	const classifyGlow = pulseWindow(t, 2.8, 3.1, 3.9, 4.2);
	const classifyResolve = ramp(t, 4.2, 4.7);

	// The classified tier crosses to the Condition, which goes live (held).
	const pulseAC = traverse(t, 5.0);
	const edgeACHi = edgeHeat(t, 5.0);
	const condLive = t >= 5.8;

	const branches: Partial<Record<BranchId, BranchState>> = {
		0: {},
		1: {},
		2: {},
	};

	return (
		<Stage
			cam={cam}
			start={{opacity: 1, highlighted: pulseSA > 0 && pulseSA < 1}}
			agent={{opacity: 1, highlighted: agentLive, state: agentOk ? "ok" : "none"}}
			cond={{opacity: 1, highlighted: condLive}}
			classifyGlow={classifyGlow}
			classifyResolve={classifyResolve}
			leadValue={RUNS.run1.lead}
			edgeSA={{hi: edgeSAHi}}
			edgeAC={{hi: edgeACHi}}
			pulseSA={pulseSA}
			pulseAC={pulseAC}
			branches={branches}
			destKey="hot"
			destIn={1}
			appendMix={0}
		/>
	);
};
