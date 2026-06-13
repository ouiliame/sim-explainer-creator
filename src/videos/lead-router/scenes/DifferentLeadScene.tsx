import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {traverse, edgeHeat} from "../../../motion/timing";
import {CAM_CHAIN, CAM_OUT} from "../layout";
import {Stage, camMix, pulseWindow, ramp, type BranchState, type StageProps} from "./_rig";
import {LEAD1, LEAD2, LEAD2_CHAT, LEAD2_CLASS, LEAD2_MATCH} from "../data";

// Scene 8 — a-different-lead [coda: contrast, same set piece]. Enter:
// matches scene 7 exit (the settled HOT routed state at CAM_OUT). Over a
// brief beat the graph RESETS to idle (hot match released, dims lift), the
// camera returns to CAM_CHAIN, then a SECOND lead runs: Start live → Agent
// (the Messages tag resolves to the new lead; a small chat says "warm") →
// Condition checks the branches → this time `else if` MATCHES (warm), If
// and else dim → Insert Warm runs → settle. The fork picked the MIDDLE path.
export const DifferentLeadScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// ── reset (carry scene 7's hot state, then lift it) ──
	const reset = ramp(t, 0.4, 1.4, EASING.inOut); // 0 = hot state, 1 = idle
	const cam = camMix(CAM_OUT, CAM_CHAIN, ramp(t, 0.4, 1.8, EASING.inOut));

	// Old hot state decays as `reset` rises; the new lead's identity swaps in
	// after the reset (Start shows LEAD1 until reset, then LEAD2).
	const lead = reset < 0.5 ? LEAD1 : LEAD2;

	// ── run 2 (the warm lead) ──
	const t2 = t - 2.2; // run-2 local clock
	const startLive = t2 >= 0 && t2 < 1.6;
	const startOk = t2 >= 1.6;
	const startSwap = t < 1.4 ? 1 : ramp(t, 1.6, 2.2); // re-resolve the new lead

	const pulseA = t2 >= 0 ? traverse(t, 2.2 + 1.6) : 0;
	const e1hi = t2 >= 0 ? edgeHeat(t, 2.2 + 1.6) : 0;

	const agentLive = t2 >= 2.2 && t2 < 3.6;
	const agentOk = t2 >= 3.6;
	const inputResolve = ramp(t, 2.2 + 1.9, 2.2 + 2.4);

	// small chat re-opens for the classification (agent-anatomy, brief)
	const chatIn = pulseWindow(t, 4.4, 5.0, 6.6, 7.2);
	const chat: StageProps["chat"] = {
		opacity: chatIn,
		slide: ramp(t, 4.4, 5.0, EASING.out),
		phase: t * 0.9,
		items: [
			{kind: "user", content: LEAD2_CHAT, reveal: ramp(t, 4.9, 5.4)},
			{kind: "thinking", reveal: pulseWindow(t, 5.4, 5.8, 6.0, 6.3)},
			{
				kind: "assistant",
				content: (
					<span>
						Class: <strong>{LEAD2_CLASS}</strong>
					</span>
				),
				reveal: ramp(t, 6.2, 6.6),
			},
		],
	};

	const pulse2 = traverse(t, 7.4);
	const e2hi = edgeHeat(t, 7.4);
	const condLive = t2 >= 5.6;

	// the branch check + warm match (run 2)
	const matched = LEAD2_MATCH; // 1 (warm)
	const checkGlow = (i: number) =>
		pulseWindow(t, 8.6 + i * 0.4, 8.8 + i * 0.4, 9.3 + i * 0.4, 9.6 + i * 0.4);
	const match = ramp(t, 10.2, 10.7);
	const otherDimNew = ramp(t, 10.2, 10.8) * 0.85;
	const handleGlow = ramp(t, 10.2, 10.7);
	const warmEdgeHi = Math.max(edgeHeat(t, 10.8), 0.35 * ramp(t, 10.8, 11.2));
	const warmPulse = traverse(t, 11.0);
	const warmWrite = ramp(t, 11.8, 12.6) * (1 - 0.55 * ramp(t, 13.4, 14.2));
	const warmTableOk = t >= 12.6;

	// ── compose: blend OLD hot residue (×(1-reset)) with NEW warm run ──
	const oldDim = (1 - reset) * 0.85; // hot run's dims fade out
	const oldHotMatch = (1 - reset) * 1; // hot match fades out

	const branch = (i: number): BranchState => {
		// new warm-run state
		const isMatched = i === matched;
		const newGlow = checkGlow(i);
		const newMatch = isMatched ? match : 0;
		const newDim = isMatched ? 0 : otherDimNew;
		const newHandle = isMatched ? handleGlow : 0;
		const newEdge = isMatched ? warmEdgeHi : 0;
		const newPulse = isMatched ? warmPulse : 0;

		// old hot-run residue (branch 0 was matched in run 1)
		const oldMatch = i === 0 ? oldHotMatch : 0;
		const oldHandle = i === 0 ? (1 - reset) : 0;
		const oldDimI = i === 0 ? 0 : oldDim;
		const oldEdge = i === 0 ? 0.35 * (1 - reset) : 0;

		return {
			glow: newGlow,
			match: Math.max(newMatch, oldMatch),
			dim: Math.max(newDim, oldDimI),
			handleGlow: Math.max(newHandle, oldHandle),
			edge: {hi: Math.max(newEdge, oldEdge)},
			pulse: newPulse,
		};
	};

	const tableVis = (i: number) => {
		const isMatched = i === matched;
		const newDim = isMatched ? 0 : otherDimNew;
		const oldDimI = i === 0 ? 0 : oldDim;
		const oldOk = i === 0 ? reset < 0.5 : false; // hot table ok before reset
		const state: "none" | "ok" =
			isMatched && warmTableOk ? "ok" : oldOk ? "ok" : "none";
		const highlighted = isMatched && condLive && !warmTableOk && t2 >= 6.4;
		return {state, highlighted, dim: Math.max(newDim, oldDimI)};
	};

	return (
		<Stage
			cam={cam}
			leadText={lead}
			startSwap={startSwap}
			start={{
				highlighted: startLive,
				state: startOk ? "ok" : reset < 0.5 ? "ok" : "none",
			}}
			agent={{highlighted: agentLive, state: agentOk ? "ok" : reset < 0.5 ? "ok" : "none"}}
			cond={{
				highlighted: condLive,
				state: reset < 0.5 ? "ok" : "none",
			}}
			inputTag={{resolve: reset < 0.5 ? 1 : inputResolve}}
			edge1={{hi: e1hi}}
			edge2={{hi: e2hi}}
			pulse1={pulseA}
			pulse2={pulse2}
			branches={{0: branch(0), 1: branch(1), 2: branch(2)}}
			tables={{0: tableVis(0), 1: tableVis(1), 2: tableVis(2)}}
			tableWrite={{0: reset < 0.5 ? 0.45 : 0, 1: warmWrite}}
			chat={chat}
		/>
	);
};
