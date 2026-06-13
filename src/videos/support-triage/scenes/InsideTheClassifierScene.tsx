import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {
	CHAT_CATEGORY,
	CHAT_TICKET,
	CHAT_TICKET_BODY,
	CHAT_URGENCY,
	FOLLOWED_ROW,
} from "../data";
import type {ChatItem} from "../../../components";
import {Stage, camMix, ramp, type LaneState} from "./_rig";

// Scene 7 — inside-the-classifier [camera lean-in + ChatPanel interior]. The
// camera pushes onto the followed lane and the rest of the world dims. The
// ChatPanel rises beside the dimmed Classify block: the ticket as the user
// message → thinking dots → the classification as the assistant's structured
// answer (category: Billing, urgency: high) landing the SAME FRAME the
// Classify block flips ok — synchrony carries the link, no connector line.
// Then Record goes live; the camera eases back out in time to see the lane
// close its loop on the board: row 0's category dips in Billing, urgency
// high, a green tint decaying to residue (the urgency cell keeps it strong).
// Exit (freeze-cut): fan 1, followed lane ok, row 0 filled + residue, chat
// gone, tag reverted, four ghosts live, container live, CAM_ALL.
export const InsideTheClassifierScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane (the chat plays beside the dimmed Classify
	// block at lane framing) → full frame just before the row fill lands.
	const inMix = ramp(t, 0.5, 1.8, EASING.inOut);
	const outMix = ramp(t, 9.0, 10.4, EASING.inOut);
	const cam = t < 9.0 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// Whole-world dim while the chat is open — the agent-anatomy grammar: the
	// chat sits BESIDE the dimmed Classify block (synchrony, no connector).
	const dim = Math.min(ramp(t, 1.2, 2.0), 1 - ramp(t, 8.4, 9.0));

	// The chat: user msg → thinking → assistant answer (synced to ok at 6.4).
	const userIn = ramp(t, 2.2, 2.8);
	const thinking = Math.min(ramp(t, 3.2, 3.6), 1 - ramp(t, 6.2, 6.5));
	const answerIn = ramp(t, 6.4, 7.0);
	const chatOp = Math.min(ramp(t, 1.6, 2.2), 1 - ramp(t, 8.4, 9.0));
	const chatSlide = ramp(t, 1.6, 2.2);

	const chatItems: ChatItem[] = [
		{kind: "user", content: CHAT_TICKET, reveal: userIn},
		{kind: "user", content: CHAT_TICKET_BODY, reveal: userIn},
		{kind: "thinking", reveal: thinking},
		{
			kind: "assistant",
			reveal: answerIn,
			content: (
				<span>
					category: <b>{CHAT_CATEGORY}</b> · urgency: <b>{CHAT_URGENCY}</b>
				</span>
			),
		},
	];

	const clsLive = t < 6.4;
	const clsOk = t >= 6.4;

	const pulseA = ramp(t, 6.6, 7.2, EASING.inOut);
	const edgeAHi = Math.min(ramp(t, 6.6, 7.0), 1 - ramp(t, 8.2, 8.7));
	const recLive = t >= 7.1 && t < 9.9;
	const recOk = t >= 9.9;

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 10.4, 11.0);
	const tint = fill * (1 - 0.65 * ramp(t, 11.6, 12.2));
	const flag = ramp(t, 10.6, 11.2);

	// The reference reverts as the lane finishes its work.
	const tagResolve = 1 - ramp(t, 11.0, 11.5);

	const ghostLane = (): LaneState => ({cls: {highlighted: true}});
	const ghosts: Partial<Record<LaneId, LaneState>> = {
		0: ghostLane(),
		1: ghostLane(),
		3: ghostLane(),
		4: ghostLane(),
	};

	return (
		<Stage
			cam={cam}
			dim={dim}
			fan={1}
			cont={{highlighted: true}}
			pill={{reveal: 1, swap: 1}}
			fillMix={(r) => (r === FOLLOWED_ROW ? fill : 0)}
			fillTint={(r) => (r === FOLLOWED_ROW ? tint : 0)}
			flagTint={(r) => (r === FOLLOWED_ROW ? flag : 0)}
			laneTag={{glow: 0, resolve: tagResolve}}
			chat={{opacity: chatOp, slide: chatSlide, phase: t * 0.9, items: chatItems}}
			lanes={{
				...ghosts,
				2: {
					cls: {highlighted: clsLive, state: clsOk ? "ok" : "none"},
					rec: {highlighted: recLive, state: recOk ? "ok" : "none"},
					edgeA: {hi: edgeAHi},
					pulseA,
				},
			}}
		/>
	);
};
