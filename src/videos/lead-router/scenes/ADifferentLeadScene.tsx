import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, type BranchId} from "../layout";
import {traverse, edgeHeat} from "../../../motion/timing";
import {RUNS} from "../data";
import {Stage, pulseWindow, ramp, type BranchState} from "./_rig";

// Scene 6 — a-different-lead [second run — the contrast that proves it].
// CAM_ALL throughout. Opens EXACTLY on scene 5's exit (hot lead filed: hot path
// green, hot-leads row appended + residue). Then it resets to idle and runs a
// NEW lead end to end: Start → Agent (classify → "cold") → Condition. This time
// If-hot and else-if-warm are checked and FAIL (dim); the `else` branch matches
// (green), its Table block runs, and the destination surface (now cold-leads)
// appends Dorne Bakery | cold. The hot/warm branches stay dark.
// Enter: scene 5's exit (hot filed, CAM_ALL). Exit: cold path settled green,
// cold-leads row appended, hot/warm dark, CAM_ALL.
export const ADifferentLeadScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// ── Phase A (0–1.4s): hold scene-5's exit (hot filed). ──
	// ── Phase B (1.4–2.6s): reset to idle — hot residue/match clear, branches
	//    un-dim, blocks neutral, the destination surface fades out and swaps to
	//    cold-leads (the fade hides the content swap). ──
	const reset = ramp(t, 1.4, 2.6, EASING.inOut); // 0 = hot-filed, 1 = idle
	// Hot run-1 residue, fading out during the reset.
	const hotMatch = 1 - reset;
	const hotTint = (1 - 0.65 * 1) * (1 - reset); // 0.35 residue → 0
	const hotAppend = t < 2.0 ? 1 : 0; // row present until the surface fades

	// Destination surface: hot-leads visible, fades out mid-reset, swaps to
	// cold-leads, fades back in (idle, seeded).
	const destKey: "hot" | "cold" = t < 2.0 ? "hot" : "cold";
	const destIn = t < 2.0 ? 1 - ramp(t, 1.6, 2.0) : ramp(t, 2.0, 2.5);

	// The Agent's Messages resolution: phase A holds run-1's resolved lead
	// ("Hyperion AI"); the reset dips it back to the bare <start.input> tag;
	// phase C re-resolves to run-2's lead ("Dorne Bakery"). The lead value
	// swaps under the dip (resolve < 0.5), so no text ever pops.
	const lead = t < 1.7 ? RUNS.run1.lead : RUNS.run2.lead;

	// ── Phase C (2.9s+): the cold lead runs the whole chain. ──
	const RUN = 2.9; // run start

	const pulseSA = traverse(t, RUN + 0.2);
	const edgeSAHi = edgeHeat(t, RUN + 0.2);
	const agentLive = t >= RUN + 1.0 && t < RUN + 2.4;
	const agentOk = t >= RUN + 2.4;
	const classifyGlow = pulseWindow(t, RUN + 1.3, RUN + 1.6, RUN + 2.1, RUN + 2.4);
	const coldResolve = ramp(t, RUN + 2.0, RUN + 2.5);
	// Combined resolution across the scene: 1 (phase A) → 0 (reset) → 1 (cold).
	const classifyResolve = t < 1.4 ? 1 : t < RUN ? 1 - ramp(t, 1.4, 1.9) : coldResolve;
	const pulseAC = traverse(t, RUN + 2.7);
	const edgeACHi = edgeHeat(t, RUN + 2.7);
	const condLive = t >= RUN + 3.4 && t < RUN + 5.4;
	const condOk = t >= RUN + 5.4;

	// The branches check top → bottom; hot + warm fail (dim), cold matches.
	const check = (i: number) =>
		pulseWindow(t, RUN + 3.7 + i * 0.5, RUN + 3.9 + i * 0.5, RUN + 4.3 + i * 0.5, RUN + 4.5 + i * 0.5);
	const dimHot = ramp(t, RUN + 4.3, RUN + 4.8);
	const dimWarm = ramp(t, RUN + 4.8, RUN + 5.3);
	const coldMatch = ramp(t, RUN + 5.3, RUN + 5.7);
	// The handle lights as the branch fires, then releases as the path settles
	// (so the scene ends with a plain wire handle, matching scene 7's at-rest).
	const coldHandle = pulseWindow(t, RUN + 5.5, RUN + 5.9, RUN + 8.6, RUN + 9.1);
	const coldEdgeHi = edgeHeat(t, RUN + 5.9);
	const coldPulse = traverse(t, RUN + 5.9);
	const coldTableLive = t >= RUN + 6.6 && t < RUN + 8.2;
	const coldTableOk = t >= RUN + 8.2;
	const coldAppend = ramp(t, RUN + 8.4, RUN + 9.0);
	const coldTint = ramp(t, RUN + 8.4, RUN + 9.0) * (1 - 0.65 * ramp(t, RUN + 9.8, RUN + 10.5));

	// Chain settle (cold path) once the write lands.
	const startOk = t >= RUN + 8.3;

	// preRun = before the cold lead starts (phases A + B: hold then reset).
	const preRun = t < RUN;
	// During the reset, run-1's hot ok-state and warm/cold dim both clear at
	// the same instant the surface fades (t≈2.0) — neutral by the time the
	// cold run starts at 2.9s.
	const cleared = t >= 2.0;

	const branches: Partial<Record<BranchId, BranchState>> = {
		0: preRun
			? {match: hotMatch, table: {opacity: 1, state: cleared ? "none" : "ok"}}
			: {glow: check(0), dim: dimHot, table: {opacity: 1}},
		1: preRun
			? {dim: 1 - reset, table: {opacity: 1}}
			: {glow: check(1), dim: dimWarm, table: {opacity: 1}},
		2: preRun
			? {dim: 1 - reset, table: {opacity: 1}}
			: {
					glow: check(2),
					match: coldMatch,
					handleGlow: coldHandle,
					edge: {hi: coldEdgeHi},
					pulse: coldPulse,
					table: {opacity: 1, highlighted: coldTableLive, state: coldTableOk ? "ok" : "none"},
				},
	};

	// Block states: phase A holds hot-run ok; reset clears to neutral; phase C
	// runs the cold lead.
	const startState = preRun ? (cleared ? "none" : "ok") : startOk ? "ok" : "none";
	const agentState = preRun ? (cleared ? "none" : "ok") : agentOk ? "ok" : "none";
	const condHi = preRun ? false : condLive;
	const condState = preRun ? (cleared ? "none" : "ok") : condOk ? "ok" : "none";

	return (
		<Stage
			cam={CAM_ALL}
			start={{opacity: 1, highlighted: pulseSA > 0 && pulseSA < 1, state: startState}}
			agent={{opacity: 1, highlighted: agentLive, state: agentState}}
			cond={{opacity: 1, highlighted: condHi, state: condState}}
			classifyGlow={classifyGlow}
			classifyResolve={classifyResolve}
			leadValue={lead}
			edgeSA={{hi: edgeSAHi}}
			edgeAC={{hi: edgeACHi}}
			pulseSA={pulseSA}
			pulseAC={pulseAC}
			branches={branches}
			destKey={destKey}
			destIn={destIn}
			appendMix={t < 2.0 ? hotAppend : coldAppend}
			appendTint={t < 2.0 ? hotTint : coldTint}
		/>
	);
};
