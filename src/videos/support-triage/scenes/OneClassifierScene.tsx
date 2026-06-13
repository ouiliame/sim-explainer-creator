import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {EASING, COLORS} from "../../../theme";
import {ChatPanel, type ChatItem} from "../../../components";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {
	FOLLOWED_ROW,
	FOLLOWED_TICKET_TEXT,
	FOLLOWED_CATEGORY,
	FOLLOWED_URGENCY,
} from "../data";
import {Stage, camMix, pulseWindow, ramp, type LaneState} from "./_rig";

// Scene 7 — one-classifier [camera lean-in + ChatPanel interior, same
// run]. Opens inside the held moment; the camera pushes onto the followed
// lane. The Classify block takes the blue ring and the world dims as the
// ChatPanel interior opens beside it (agent-anatomy beat — the classify
// decision IS the lesson): the ticket arrives as the user message
// (<parallel.currentItem>), thinking dots, then the assistant answers with
// the structured {category, urgency}. The answer lands the SAME FRAME the
// Classify ring settles ok — synchrony carries the link, no connector
// lines. Chat recedes, world undims; pulse → Update Inbox goes live; the
// camera eases back out to the full frame in time to see the lane close
// its loop: row 0's category dips in `billing`, urgency `high` — a green
// pulse decaying to residue (the urgency cell keeps it strong). The
// reference reverts as the lane finishes.
// Exit (freeze-cut): fan 1, followed lane ok, row 0 filled + residue, chat
// gone, tag reverted, four ghost Classify still live, container live,
// CAM_ALL.

const MONO =
	'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

export const OneClassifierScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane → full frame (each move EASING.inOut). The
	// chat plays at lane framing; the row fill lands after the ease back.
	const inMix = ramp(t, 0.5, 1.8, EASING.inOut);
	const outMix = ramp(t, 10.4, 11.8, EASING.inOut);
	const cam =
		t < 10.4 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// The chat interior aside: opens after the camera lands on the lane,
	// recedes as the lane settles. World dims while it's open (zoom-aside).
	const chatIn = pulseWindow(t, 2.0, 2.6, 8.6, 9.2);
	const chatSlide = ramp(t, 2.0, 2.6);
	const dimW = pulseWindow(t, 2.0, 2.6, 8.6, 9.2);

	// Conversation reveal cadence: user msg → thinking → assistant answer.
	const userReveal = ramp(t, 2.8, 3.3);
	const thinkingReveal = pulseWindow(t, 3.6, 4.0, 6.0, 6.4);
	const answerReveal = ramp(t, 6.2, 6.8);

	// The Classify block settles ok the SAME beat the answer lands (6.4) —
	// synchrony is the link between the chat and the block.
	const clsLive = t < 6.4;
	const clsOk = t >= 6.4;

	const pulseA = ramp(t, 9.4, 10.0, EASING.inOut);
	const edgeAHi = pulseWindow(t, 9.4, 9.8, 11.0, 11.5);
	const updLive = t >= 9.9 && t < 11.9;
	const updOk = t >= 11.9;

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 12.0, 12.6);
	const tint = fill * (1 - 0.65 * ramp(t, 13.2, 13.8));
	const urgency = ramp(t, 12.2, 12.8);

	// The reference reverts as the lane finishes its work.
	const tagResolve = 1 - ramp(t, 12.6, 13.1);

	const ghostLane = (): LaneState => ({cls: {highlighted: true}});
	const ghosts: Partial<Record<LaneId, LaneState>> = {
		0: ghostLane(),
		1: ghostLane(),
		3: ghostLane(),
		4: ghostLane(),
	};

	const chatItems: ChatItem[] = [
		{kind: "user", content: FOLLOWED_TICKET_TEXT, reveal: userReveal},
		{kind: "thinking", reveal: thinkingReveal},
		{
			kind: "assistant",
			reveal: answerReveal,
			content: (
				<span style={{fontFamily: MONO, fontSize: 19, color: COLORS.text}}>
					{`{ "category": "${FOLLOWED_CATEGORY}", "urgency": "${FOLLOWED_URGENCY}" }`}
				</span>
			),
		},
	];

	return (
		<AbsoluteFill>
			<Stage
				cam={cam}
				dim={dimW}
				fan={1}
				cont={{highlighted: true}}
				pill={{reveal: 1, swap: 1, dimmed: dimW}}
				fillMix={(r) => (r === FOLLOWED_ROW ? fill : 0)}
				fillTint={(r) => (r === FOLLOWED_ROW ? tint : 0)}
				urgencyTint={(r) => (r === FOLLOWED_ROW ? urgency : 0)}
				laneTag={{glow: 0, resolve: tagResolve}}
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
			<ChatPanel
				x={1150}
				y={372}
				w={620}
				opacity={chatIn}
				slide={chatSlide}
				phase={t * 0.9}
				title="Classify"
				items={chatItems}
			/>
		</AbsoluteFill>
	);
};
