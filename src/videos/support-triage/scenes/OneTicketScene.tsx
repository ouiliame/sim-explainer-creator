import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {FOLLOWED_ROW} from "../data";
import {Stage, camMix, ramp, type LaneState} from "./_rig";

// Scene 7 — one-ticket [camera lean-in, same run]. Opens inside the held
// moment; the camera pushes onto the followed lane. The Classify agent
// works (live → ok); a pulse fires into Record, and the camera eases back
// out to the full frame just in time to see the lane close its own loop:
// the followed row's category dips in `bug`, urgency `urgent` — a green
// pulse decaying to the provenance residue (the urgent cell keeps it
// strong). The reference reverts as the lane finishes.
// Exit (freeze-cut): fan 1, followed lane ok, followed row filled +
// residue, tag reverted, four ghost agents still live, container live,
// CAM_ALL.
export const OneTicketScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane → full frame (each move EASING.inOut) — the
	// agent's work plays at lane framing, the row fill lands after the ease
	// back out.
	const inMix = ramp(t, 0.5, 1.8, EASING.inOut);
	const outMix = ramp(t, 8.4, 9.8, EASING.inOut);
	const cam =
		t < 8.4 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// The agent classifies (no tools — pure reasoning over the ticket).
	const anaLive = t < 6.4;
	const anaOk = t >= 6.4;

	const pulseA = ramp(t, 6.6, 7.2, EASING.inOut);
	const edgeAHi = (() => {
		const up = ramp(t, 6.6, 7.0);
		const down = 1 - ramp(t, 8.2, 8.7);
		return Math.min(up, down);
	})();
	const recLive = t >= 7.1 && t < 9.9;
	const recOk = t >= 9.9;

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 10.0, 10.6);
	const tint = fill * (1 - 0.65 * ramp(t, 11.2, 11.8));
	const urgency = ramp(t, 10.2, 10.8);

	// The reference reverts as the lane finishes its work.
	const tagResolve = 1 - ramp(t, 10.6, 11.1);

	const ghostLane = (): LaneState => ({classify: {highlighted: true}});
	const ghosts: Partial<Record<LaneId, LaneState>> = {
		0: ghostLane(),
		1: ghostLane(),
		3: ghostLane(),
		4: ghostLane(),
	};

	return (
		<Stage
			cam={cam}
			fan={1}
			cont={{highlighted: true}}
			pill={{reveal: 1, swap: 1}}
			fillMix={(r) => (r === FOLLOWED_ROW ? fill : 0)}
			fillTint={(r) => (r === FOLLOWED_ROW ? tint : 0)}
			urgencyTint={(r) => (r === FOLLOWED_ROW ? urgency : 0)}
			laneTag={{glow: 0, resolve: tagResolve}}
			lanes={{
				...ghosts,
				2: {
					classify: {highlighted: anaLive, state: anaOk ? "ok" : "none"},
					rec: {highlighted: recLive, state: recOk ? "ok" : "none"},
					edgeA: {hi: edgeAHi},
					pulseA,
				},
			}}
		/>
	);
};
