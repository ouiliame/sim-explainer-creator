import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, type LaneId} from "../layout";
import {FOLLOWED_ROW, GHOST_FINISH_ORDER, ROW_FOR_LANE, isFlagged} from "../data";
import {Stage, pulseWindow, ramp, type LaneState} from "./_rig";

// Scene 8 — the-batch [the money shot]. Full frame, steady camera. The
// remaining four instances finish in scramble order (parallel result order
// isn't guaranteed — the docs' sentence, drawn): each finish is a pair —
// the lane settles ok, then category + urgency fill with the green output
// tint decaying to the residue, and the urgency cell lands (a strong
// residue on the urgent/high rows; quiet on the rest). The inbox becomes a
// fully triaged board with the priority flags burning. Then the fan folds
// back into ONE lane, the container settles ok, and the chain settles green
// in causal order.
// Exit: fan 0, chain green, all rows filled + residue, lane template,
// CAM_ALL.

// Per-ROW finish start times, in GHOST_FINISH_ORDER — cadenced so the
// fills land row after row.
const FINISH_AT: Record<number, number> = {};
GHOST_FINISH_ORDER.forEach((row, i) => {
	FINISH_AT[row] = 0.6 + i * 1.4;
});

export const TheBatchScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const fan = 1 - ramp(t, 7.6, 8.6, EASING.inOut);

	// Chain settles green in causal order after the work is done.
	const schedOk = t >= 8.9;
	const contOk = t >= 9.2;

	const ghostLane = (lane: LaneId): LaneState => {
		const f = FINISH_AT[ROW_FOR_LANE[lane]];
		return {
			ana: {highlighted: t < f, state: t >= f ? "ok" : "none"},
			upd: {highlighted: t >= f + 0.45 && t < f + 0.6, state: t >= f + 0.6 ? "ok" : "none"},
			edgeA: {hi: pulseWindow(t, f, f + 0.2, f + 0.6, f + 0.9)},
			pulseA: ramp(t, f, f + 0.35, EASING.inOut),
		};
	};

	// Row fills: the followed row done since scene 7 (held residue); ghost
	// rows fill at their lane's finish, pulse, and decay to the same residue.
	const fillMix = (r: number) => {
		if (r === FOLLOWED_ROW) return 1;
		const f = FINISH_AT[r];
		return f === undefined ? 0 : ramp(t, f + 0.7, f + 1.2);
	};
	const fillTint = (r: number) => {
		if (r === FOLLOWED_ROW) return 0.35;
		const f = FINISH_AT[r];
		if (f === undefined) return 0;
		return ramp(t, f + 0.7, f + 1.2) * (1 - 0.65 * ramp(t, f + 1.7, f + 2.7));
	};
	// The urgent/high rows keep a full-strength urgency residue — the flag
	// reads as color. (The followed row 3 is urgent, held since scene 7.)
	const urgencyTint = (r: number) => {
		if (r === FOLLOWED_ROW) return 1;
		if (!isFlagged(r)) return 0;
		const f = FINISH_AT[r];
		if (f === undefined) return 0;
		return ramp(t, f + 0.7, f + 1.3);
	};

	// The inner lane's ok rings release as the container absorbs them.
	const laneSettled = t < 9.2;

	return (
		<Stage
			cam={CAM_ALL}
			fan={fan}
			cont={{highlighted: !contOk, state: contOk ? "ok" : "none"}}
			sched={{state: schedOk ? "ok" : "none"}}
			pill={{reveal: 1, swap: 1}}
			fillMix={fillMix}
			fillTint={fillTint}
			urgencyTint={urgencyTint}
			lanes={{
				0: ghostLane(0),
				1: ghostLane(1),
				3: ghostLane(3),
				4: ghostLane(4),
				2: {
					ana: {state: laneSettled ? "ok" : "none"},
					upd: {state: laneSettled ? "ok" : "none"},
				},
			}}
		/>
	);
};
