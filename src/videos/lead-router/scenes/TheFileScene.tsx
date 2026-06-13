import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_FORK, type BranchId} from "../layout";
import {RUNS} from "../data";
import {Stage, camMix, ramp, type BranchState} from "./_rig";

// Scene 5 — the-file [freeze-cut, scale 3: the write]. Opens at CAM_FORK
// (hot matched, hot Table running). The camera eases out to CAM_ALL so the
// destination surface is in frame as the write lands: the hot Table block goes
// ok and a row appends to hot-leads (Hyperion AI | hot) — a green tint pulse
// decaying to a residue. The hot path settles green; the two dark branches
// hold. Sim is not realtime: the table changes ONLY because the Table block
// ran.
// Enter: scene 4's exit (If-hot matched, hot Table running, warm/cold dark,
// CAM_FORK). Exit: hot path settled green, hot-leads row appended, CAM_ALL.
export const TheFileScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Ease out so the full router (with the destination table) is in frame just
	// before the row lands — the camera leaves the detail to watch the effect.
	const cam = camMix(CAM_FORK, CAM_ALL, ramp(t, 0.5, 2.2, EASING.inOut));

	// The hot Table block runs then settles ok.
	const tableLive = t < 2.6;
	const tableOk = t >= 2.6;

	// The write lands AFTER the camera is out (cause→effect offset): the lead
	// row appends, tint pulses then decays to the 0.35 residue.
	const append = ramp(t, 2.8, 3.5);
	const tint = ramp(t, 2.8, 3.4) * (1 - 0.65 * ramp(t, 4.2, 4.9));

	// The hot path settles green in causal order once the write lands.
	const startOk = t >= 3.6;
	const condOk = t >= 3.85;

	// The matched branch handle stays lit from scene 4 (the freeze-cut carry)
	// and releases as the path settles.
	const handleGlow = 1 - ramp(t, 3.0, 3.5);
	const branches: Partial<Record<BranchId, BranchState>> = {
		0: {match: 1, handleGlow, table: {opacity: 1, highlighted: tableLive, state: tableOk ? "ok" : "none"}},
		1: {dim: 1, table: {opacity: 1}},
		2: {dim: 1, table: {opacity: 1}},
	};

	return (
		<Stage
			cam={cam}
			start={{opacity: 1, state: startOk ? "ok" : "none"}}
			agent={{opacity: 1, state: "ok"}}
			cond={{opacity: 1, highlighted: !condOk, state: condOk ? "ok" : "none"}}
			classifyResolve={1}
			leadValue={RUNS.run1.lead}
			branches={branches}
			destKey="hot"
			destIn={1}
			appendMix={append}
			appendTint={tint}
		/>
	);
};
