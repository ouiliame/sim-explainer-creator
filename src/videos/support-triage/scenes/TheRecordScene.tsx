import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, type LaneId} from "../layout";
import {FOLLOWED_ROW, ROW_FOR_LANE, isFlagged} from "../data";
import {Stage, ramp, type LaneState} from "./_rig";

// Scene 8 — the-record [the money shot]. Full frame, steady CAM_ALL. The
// remaining four instances finish in scramble order (parallel result order
// not guaranteed). Each finish is a triplet keyed to its time f: the Classify
// flips ok at f, a pulse crosses to Record, Record blips live then ok, and the
// lane's ROW fills 0.7s later — cause then effect, four times, overlapping.
// The high-urgency rows land with a full-strength flag residue. Then the fan
// folds to ONE lane, the container settles ok, and the chain settles green in
// causal order — Schedule, Tickets, Triage.
// Exit: settled — fan folded, all rows filled + residue, chain green, pill armed.

// Spatial lanes 0,3,1,4 finish at 0.6 + i*1.4 — the scrambled order, drawn.
const SPATIAL_ORDER: LaneId[] = [0, 3, 1, 4];
const FINISH_AT: Partial<Record<LaneId, number>> = {};
SPATIAL_ORDER.forEach((lane, i) => {
	FINISH_AT[lane] = 0.6 + i * 1.4;
});

export const TheRecordScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Per-row fill / tint / flag from the finishing lane that owns that row.
	const rowFinish = (row: number): number | null => {
		if (row === FOLLOWED_ROW) return -Infinity; // already filled (carried in)
		const lane = ROW_FOR_LANE.findIndex((r) => r === row) as LaneId;
		return FINISH_AT[lane] ?? null;
	};

	const fillMix = (row: number) => {
		if (row === FOLLOWED_ROW) return 1;
		const f = rowFinish(row);
		return f == null ? 0 : ramp(t, f + 0.7, f + 1.2);
	};
	const fillTint = (row: number) => {
		if (row === FOLLOWED_ROW) return 0.35; // residue carried in
		const f = rowFinish(row);
		if (f == null) return 0;
		return ramp(t, f + 0.7, f + 1.2) * (1 - 0.65 * ramp(t, f + 1.7, f + 2.7));
	};
	const flagTint = (row: number) => {
		if (!isFlagged(row)) return 0;
		if (row === FOLLOWED_ROW) return 1; // carried in
		const f = rowFinish(row);
		return f == null ? 0 : ramp(t, f + 0.9, f + 1.5);
	};

	// The settle, in causal order.
	const fan = 1 - ramp(t, 7.6, 8.6, EASING.inOut);
	const schedOk = ramp(t, 8.9, 9.1) > 0.5;
	const ticketsOk = ramp(t, 9.15, 9.35) > 0.5;
	const contOk = ramp(t, 9.4, 9.6) > 0.5;

	const lane = (laneId: LaneId): LaneState => {
		const f = FINISH_AT[laneId] ?? 0;
		const clsOk = t >= f;
		const pulseA = ramp(t, f, f + 0.35, EASING.inOut);
		const edgeAHi = Math.min(ramp(t, f, f + 0.2), 1 - ramp(t, f + 0.6, f + 0.9));
		const recLive = t >= f + 0.45 && t < f + 0.6;
		const recOk = t >= f + 0.6;
		return {
			cls: {highlighted: !clsOk, state: clsOk ? "ok" : "none"},
			rec: {state: recOk ? "ok" : recLive ? "none" : "none", highlighted: recLive},
			edgeA: {hi: edgeAHi},
			pulseA,
		};
	};

	// The followed lane (already done — ok, no new motion).
	const followed: LaneState = {
		cls: {state: "ok"},
		rec: {state: "ok"},
	};

	return (
		<Stage
			cam={CAM_ALL}
			fan={fan}
			cont={{highlighted: !contOk, state: contOk ? "ok" : "none"}}
			pill={{reveal: 1, swap: 1}}
			sched={{state: schedOk ? "ok" : "none"}}
			tickets={{state: ticketsOk ? "ok" : "none"}}
			fillMix={fillMix}
			fillTint={fillTint}
			flagTint={flagTint}
			lanes={{
				0: lane(0),
				1: lane(1),
				2: followed,
				3: lane(3),
				4: lane(4),
			}}
		/>
	);
};
