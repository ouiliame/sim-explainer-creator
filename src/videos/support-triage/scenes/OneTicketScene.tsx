import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {COLORS} from "../../../theme";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {
	CHAT_CATEGORY,
	CHAT_TICKET,
	CHAT_URGENCY,
	FOLLOWED_ROW,
} from "../data";
import {Stage, camMix, pulseWindow, ramp, type LaneState} from "./_rig";
import type {ChatItem} from "../../../components";

// Scene 7 — one-ticket [camera lean-in + ChatPanel interior, same run].
// The agent-anatomy beat: the lesson is the Agent block DECIDING. The
// camera pushes onto the followed lane, the lane dims, and a ChatPanel
// rises beside it. The ticket arrives as the user message → thinking dots
// → the assistant classifies (category: billing · urgency: high). SAME
// FRAME the chat answers, the Update Row block goes live and the lane's
// row closes its loop: row 1's category dips in `billing`, urgency `high`
// — a green tint pulse decaying to the provenance residue (the urgency
// cell keeps it strong). Synchrony carries the link, no connector lines.
// Exit (freeze-cut): fan 1, followed lane ok, row 1 filled + residue, chat
// gone, four ghost Classify still live, container live, CAM_ALL.
export const OneTicketScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane → full frame. Tool-less agent, so the work
	// plays in the chat aside at lane framing, the row fill lands after the
	// ease back out.
	const inMix = ramp(t, 0.5, 1.8, EASING.inOut);
	const outMix = ramp(t, 9.2, 10.6, EASING.inOut);
	const cam =
		t < 9.2 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// The chat aside (agent decides). It dims the rest of the lane while
	// open; reverts before the cut.
	const chatIn = ramp(t, 1.6, 2.2, EASING.out);
	const chatOut = ramp(t, 8.0, 8.8); // fades as the lane finishes
	const chatOp = chatIn * (1 - chatOut);

	// The world dims toward the chat while it's open (the chat is the focal
	// element; it renders un-dimmed above the dimmed set piece). Reverts
	// before the cut so the exit frame matches scene 8's full-strength enter.
	const worldDim = 0.55 * chatOp;

	// Chat row reveals (rise in order): ticket → thinking → answer.
	const userReveal = ramp(t, 2.2, 2.7);
	const thinkingReveal = pulseWindow(t, 3.0, 3.4, 5.6, 6.0); // thinking, then gone
	const answerReveal = ramp(t, 5.8, 6.4);

	const chatItems: ChatItem[] = [
		{kind: "user", content: CHAT_TICKET, reveal: userReveal},
		{kind: "thinking", reveal: thinkingReveal},
		{
			kind: "assistant",
			reveal: answerReveal,
			content: (
				<span>
					category:{" "}
					<span style={{color: COLORS.text, fontWeight: 600}}>{CHAT_CATEGORY}</span>
					{"  ·  "}urgency:{" "}
					<span style={{color: "#22c55e", fontWeight: 600}}>{CHAT_URGENCY}</span>
				</span>
			),
		},
	];

	// The agent settles ok as it answers; the write follows.
	const clsLive = t < 6.0;
	const clsOk = t >= 6.0;

	const pulseA = ramp(t, 6.2, 6.8, EASING.inOut);
	const edgeAHi = pulseWindow(t, 6.2, 6.6, 7.8, 8.3);
	const updLive = t >= 6.7 && t < 8.6;
	const updOk = t >= 8.6;

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 10.6, 11.2);
	const tint = fill * (1 - 0.65 * ramp(t, 11.8, 12.4));
	const urgency = ramp(t, 10.8, 11.4);

	// The reference reverts as the lane finishes its work.
	const tagResolve = 1 - ramp(t, 8.0, 8.5);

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
			dim={worldDim}
			fan={1}
			cont={{highlighted: true}}
			pill={{reveal: 1, swap: 1}}
			fillMix={(r) => (r === FOLLOWED_ROW ? fill : 0)}
			fillTint={(r) => (r === FOLLOWED_ROW ? tint : 0)}
			urgencyTint={(r) => (r === FOLLOWED_ROW ? urgency : 0)}
			laneTag={{glow: 0, resolve: tagResolve}}
			chat={{opacity: chatOp, slide: chatIn, phase: t * 0.9, items: chatItems}}
			lanes={{
				...ghosts,
				2: {
					cls: {highlighted: clsLive, state: clsOk ? "ok" : "none"},
					upd: {highlighted: updLive, state: updOk ? "ok" : "none"},
					edgeA: {hi: edgeAHi},
					pulseA,
				},
			}}
		/>
	);
};
