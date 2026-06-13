import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {FOLLOWED_ROW} from "../data";
import {InstanceChat, Stage, camMix, pulseWindow, ramp, type LaneState} from "./_rig";

// Scene 7 — inside-one-instance [camera lean-in + ChatPanel interior]. The
// lesson IS the Agent classifying, so this scene opens the chat (case-19
// grammar): the camera pushes onto the followed lane; the lane dims and
// the ChatPanel aside slides in BESIDE it (no connector lines — synchrony
// carries the link). The chat plays — the ticket as the user message →
// thinking dots → the assistant's {category, urgency} answer. The Agent
// flips ok the same frame the assistant bubble lands; pulse → Update
// Inbox; the camera eases back out to the full frame just in time to see
// the lane close its loop: row 0's category dips in `billing`, urgency
// `high` — a green pulse decaying to the residue (the high-urgency cell
// keeps it strong). The chat fades as the lane finishes.
// Exit (freeze-cut): fan 1, followed lane ok, row 0 filled + residue, tag
// reverted, chat gone, four ghost Agents still live, container live,
// CAM_ALL.
export const InsideOneInstanceScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane (chat plays here) → full frame (the row fill
	// lands after the ease back out).
	const inMix = ramp(t, 0.5, 1.8, EASING.inOut);
	const outMix = ramp(t, 8.6, 10.0, EASING.inOut);
	const cam =
		t < 8.6 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// The chat aside — slides in once the camera has arrived, fades out as
	// the camera leaves to watch the consequence.
	const chatOp = pulseWindow(t, 1.9, 2.4, 8.4, 8.9);
	const chatSlide = ramp(t, 1.9, 2.4);
	const userReveal = ramp(t, 2.6, 3.0);
	const thinkReveal = pulseWindow(t, 3.6, 3.9, 5.6, 5.9);
	const answerReveal = ramp(t, 5.8, 6.2);

	// The dim on the world so the chat reads as the focal aside (lane stays
	// lit underneath — it's the subject the chat narrates).
	const dimW = pulseWindow(t, 1.9, 2.4, 8.4, 8.9);

	// The agent flips ok the same frame the answer bubble lands (6.0±).
	const anaLive = t < 6.0;
	const anaOk = t >= 6.0;

	const pulseA = ramp(t, 6.4, 7.0, EASING.inOut);
	const edgeAHi = pulseWindow(t, 6.4, 6.8, 8.4, 8.9);
	const updLive = t >= 6.9 && t < 10.1;
	const updOk = t >= 10.1;

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 10.2, 10.8);
	const tint = fill * (1 - 0.65 * ramp(t, 11.4, 12.0));
	const urgency = ramp(t, 10.4, 11.0);

	// The reference reverts as the lane finishes.
	const tagResolve = 1 - ramp(t, 10.8, 11.3);

	const ghostLane = (): LaneState => ({ana: {highlighted: true}});
	const ghosts: Partial<Record<LaneId, LaneState>> = {
		0: ghostLane(),
		1: ghostLane(),
		3: ghostLane(),
		4: ghostLane(),
	};

	return (
		<AbsoluteFill>
			<Stage
				cam={cam}
				dim={dimW}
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
						ana: {highlighted: anaLive, state: anaOk ? "ok" : "none"},
						upd: {highlighted: updLive, state: updOk ? "ok" : "none"},
						edgeA: {hi: edgeAHi},
						pulseA,
					},
				}}
			/>
			<InstanceChat
				opacity={chatOp}
				slide={chatSlide}
				phase={t * 0.9}
				userReveal={userReveal}
				thinkReveal={thinkReveal}
				answerReveal={answerReveal}
			/>
		</AbsoluteFill>
	);
};
