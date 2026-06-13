import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {traverse, edgeHeat} from "../../../motion/timing";
import {CAM_CHAIN, CAM_FORK} from "../layout";
import {Stage, camMix, pulseWindow, ramp, type BranchState} from "./_rig";
import {LEAD1, LEAD1_MATCH} from "../data";

// Scene 5 — the-fork [the run, the money beat: exactly one branch]. Enter:
// Condition live, Agent ok (matches scene 4 exit). The camera leans toward
// the fork. The three branches are CHECKED top-down (glow sweeps If →
// else if → else), then `If` MATCHES (green) — its handle lights, its edge
// heats, a pulse crosses to Insert Hot — while `else if`/`else` DIM (not
// taken). HOLDS through the cut.
// Exit (freeze-cut): Condition live, If matched + handle glowing, others
// dimmed 0.35, hot pulse ABSORBED, Insert Hot live ring on; CAM_FORK.
export const TheForkScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_CHAIN, CAM_FORK, ramp(t, 0.5, 1.9, EASING.inOut));

	// Check each branch in turn (the Condition evaluates in order).
	const checkGlow = (i: number) =>
		pulseWindow(t, 2.0 + i * 0.5, 2.25 + i * 0.5, 2.9 + i * 0.5, 3.2 + i * 0.5);

	// After the sweep, the matched branch latches green; the others dim.
	const matched = LEAD1_MATCH; // 0 (hot)
	const match = ramp(t, 4.0, 4.5);
	const otherDim = ramp(t, 4.0, 4.6) * 0.85;
	const handleGlow = ramp(t, 4.0, 4.5);

	// The matched branch's edge heats under the crossing pulse, then settles
	// to a 0.35 residue (the taken path stays warm). By the cut the pulse is
	// absorbed and Insert Hot's live ring has come on.
	const hotEdgeHi = Math.max(edgeHeat(t, 4.6), 0.35 * ramp(t, 4.6, 5.0));
	const hotPulse = traverse(t, 4.8);
	const hotTableLive = t >= 5.5;

	const branch = (i: number): BranchState => {
		if (i === matched) {
			return {
				glow: checkGlow(i),
				match,
				handleGlow,
				edge: {hi: hotEdgeHi},
				pulse: hotPulse,
			};
		}
		return {glow: checkGlow(i), dim: otherDim};
	};

	return (
		<Stage
			cam={cam}
			leadText={LEAD1}
			startSwap={1}
			start={{state: "ok"}}
			agent={{state: "ok"}}
			cond={{highlighted: true}}
			inputTag={{resolve: 1}}
			branches={{0: branch(0), 1: branch(1), 2: branch(2)}}
			tables={{
				0: {highlighted: hotTableLive},
				1: {dim: otherDim},
				2: {dim: otherDim},
			}}
		/>
	);
};
