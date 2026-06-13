import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {
	FOLLOWED_ROW,
	CHAT_TICKET_SUBJECT,
	CHAT_TICKET_BODY,
	CHAT_ANSWER_CATEGORY,
	CHAT_ANSWER_URGENCY,
} from "../data";
import {Stage, camMix, ramp, type LaneState, type ChatState} from "./_rig";
import {cameraEase, traverse, cellFill, cellTint, tagResolve} from "../../../motion/timing";

// Scene 7 — one-classifier [camera lean-in + chat interior, same run].
// Opens inside the held moment; the camera pushes onto the followed lane.
// The world dims and the ChatPanel aside opens beside the dimmed Classify
// block: the ticket arrives as the user message → thinking dots → the
// assistant answers `billing · high` — landing the SAME FRAME the Classify
// block settles ok (synchrony carries the link; no connector lines). The
// chat closes, the world undims; pulse → Record goes live; the camera eases
// back out to the full frame in time to see the lane close its loop: row
// 1's category dips in `billing`, urgency fills `high` — green tint pulse
// decaying to residue (the high-urgency cell keeps it strong). The
// reference reverts as the lane finishes.
// Exit (freeze-cut): fan 1, followed lane ok, row 1 filled + residue, tag
// reverted, four ghost Classify still live, container live, CAM_ALL.
export const OneClassifierScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane → full frame. The chat plays at lane framing;
	// the row fill lands after the ease back out.
	const inMix = cameraEase(t, 0.5, 1.3);
	const outMix = cameraEase(t, 9.4, 1.6);
	const cam =
		t < 9.4 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// The chat aside — the agent interior. The world dims while it's open.
	const chatOpen = t >= 1.6 && t < 8.6;
	const chatOp = Math.min(ramp(t, 1.6, 2.1), 1 - ramp(t, 8.1, 8.6));
	const chatSlide = ramp(t, 1.6, 2.2);
	const dim = chatOpen ? chatOp : 0;

	// Conversation beats: ticket in → thinking → answer out.
	const userReveal = ramp(t, 2.2, 2.7);
	const thinkingReveal = Math.min(ramp(t, 3.2, 3.6), 1 - ramp(t, 5.6, 6.0));
	const answerReveal = ramp(t, 6.0, 6.6);

	// The Classify block settles ok the SAME FRAME the answer lands (6.0).
	const clsLive = t < 6.0;
	const clsOk = t >= 6.0;

	// After the chat closes: pulse to Record, the row records the labels.
	const pulseA = traverse(t, 8.8);
	const recLive = t >= 9.3 && t < 11.0;
	const recOk = t >= 11.0;

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = cellFill(t, 10.8);
	const tint = cellTint(t, 10.8);
	const urgency = ramp(t, 11.0, 11.6);

	// The reference reverts as the lane finishes its work.
	const tResolve = 1 - tagResolve(t, 11.0);

	const ghostLane = (): LaneState => ({cls: {highlighted: true}});
	const ghosts: Partial<Record<LaneId, LaneState>> = {
		0: ghostLane(),
		1: ghostLane(),
		3: ghostLane(),
		4: ghostLane(),
	};

	const chat: ChatState = {
		opacity: chatOp,
		slide: chatSlide,
		phase: t * 0.9,
		items: [
			{
				kind: "user",
				reveal: userReveal,
				content: (
					<>
						<div style={{fontWeight: 600, marginBottom: 4}}>{CHAT_TICKET_SUBJECT}</div>
						<div style={{opacity: 0.75}}>{CHAT_TICKET_BODY}</div>
					</>
				),
			},
			{kind: "thinking", reveal: thinkingReveal},
			{
				kind: "assistant",
				reveal: answerReveal,
				content: (
					<span>
						{CHAT_ANSWER_CATEGORY}
						<span style={{opacity: 0.45}}> · </span>
						{CHAT_ANSWER_URGENCY}
					</span>
				),
			},
		],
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
			urgencyTint={(r) => (r === FOLLOWED_ROW ? urgency : 0)}
			laneTag={{glow: 0, resolve: tResolve}}
			chat={chat}
			lanes={{
				...ghosts,
				2: {
					cls: {highlighted: clsLive, state: clsOk ? "ok" : "none"},
					rec: {highlighted: recLive, state: recOk ? "ok" : "none"},
					pulseA,
				},
			}}
		/>
	);
};
