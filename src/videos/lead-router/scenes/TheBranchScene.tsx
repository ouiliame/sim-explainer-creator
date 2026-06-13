import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {CAM_CHAIN, CAM_FORK, type BranchId} from "../layout";
import {EASING} from "../../../theme";
import {traverse, edgeHeat} from "../../../motion/timing";
import {RUNS} from "../data";
import {Stage, camMix, pulseWindow, ramp, type BranchState} from "./_rig";

// Scene 4 — the-branch [freeze-cut, scale 2: selection — THE money beat].
// Opens inside the held live Condition (CAM_CHAIN). The three branches are
// CHECKED top → bottom: If hot glows then MATCHES (green) — its handle lights,
// its edge heats, a pulse crosses to the hot Table block, which runs. The two
// unmatched branches (warm, cold) DIM to 0.35; their edges + Table blocks stay
// dark. Exactly one branch runs.
// Enter: scene 3's exit (Condition live, classified, CAM_CHAIN).
// Exit (freeze-cut): If-hot matched, hot edge live + hot Table running, warm/
// cold dimmed + dark, CAM_CHAIN.
export const TheBranchScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Lean from the chain framing onto the fork to watch the selection.
	const cam = camMix(CAM_CHAIN, CAM_FORK, ramp(t, 0.3, 1.6, EASING.inOut));

	// Each branch is checked in order (glow sweeps down), 0.5s apart.
	const check = (i: number) => pulseWindow(t, 0.8 + i * 0.55, 1.0 + i * 0.55, 1.5 + i * 0.55, 1.7 + i * 0.55);

	// Hot matches: the green tint latches after its check; warm/cold dim after
	// theirs (checked, failed, set aside). Cold (the else) is reached only
	// because hot/warm both pass through — but here hot matches first, so warm
	// and cold are the not-taken branches.
	const matchOn = ramp(t, 1.7, 2.1);
	const dimWarm = ramp(t, 2.2, 2.7); // warm dims (not matched)
	const dimCold = ramp(t, 2.6, 3.1); // cold dims (never reached)

	// The matched branch fires: handle lights, edge heats, pulse to the Table.
	const handle = ramp(t, 2.1, 2.5);
	const edgeHi = edgeHeat(t, 2.8);
	const pulse = traverse(t, 2.8);
	const tableLive = t >= 3.6;

	const branches: Partial<Record<BranchId, BranchState>> = {
		0: {
			glow: check(0),
			match: matchOn,
			handleGlow: handle,
			edge: {hi: edgeHi},
			pulse,
			table: {opacity: 1, highlighted: tableLive},
		},
		1: {glow: check(1), dim: dimWarm, table: {opacity: 1}},
		2: {glow: check(2), dim: dimCold, table: {opacity: 1}},
	};

	return (
		<Stage
			cam={cam}
			start={{opacity: 1}}
			agent={{opacity: 1, state: "ok"}}
			cond={{opacity: 1, highlighted: true}}
			classifyResolve={1}
			leadValue={RUNS.run1.lead}
			branches={branches}
			destKey="hot"
			destIn={1}
			appendMix={0}
		/>
	);
};
