import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {ChatPanel, type ChatItem} from "../../../components";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {
	CLASSIFY_CATEGORY,
	CLASSIFY_URGENCY,
	FOLLOWED_ROW,
	FOLLOWED_TICKET,
} from "../data";
import {Stage, camMix, pulseWindow, ramp, type LaneState} from "./_rig";

// Scene 7 — one-classifier [camera lean-in + agent interior, same run]. Opens
// inside the held moment; the camera pushes onto the followed lane. THIS is the
// agent-anatomy beat (CLAUDE.md hard rule: agent behavior requires the chat
// interior): the Classifier takes the blue live ring, the world dims, and a
// ChatPanel rises beside it — the ticket as the user message → thinking dots →
// the assistant's answer (category + urgency). As the answer lands the panel
// leaves, the agent settles ok, a pulse runs into Record (live), and the camera
// eases back out to see the lane close its loop: row 1's category dips in
// `billing`, urgency `high` — a green pulse decaying to the provenance residue
// (the urgency cell keeps it strong). The reference reverts as the lane
// finishes.
// Exit (freeze-cut): fan 1, followed lane ok, row 0 filled + residue, tag
// reverted, ChatPanel gone, four ghost Classifiers still live, container live,
// CAM_ALL.

// The classify chat: user = the ticket the agent must read; assistant = the two
// classified fields. No tool rows — classifying is pure-LLM, no integration.
const CHAT_ITEMS = (reveal: {ticket: number; think: number; answer: number}): ChatItem[] => [
	{
		kind: "user",
		reveal: reveal.ticket,
		content: (
			<span>
				{FOLLOWED_TICKET.ticket}
				<br />
				<span style={{opacity: 0.6, fontSize: 17}}>from {FOLLOWED_TICKET.from}</span>
			</span>
		),
	},
	{kind: "thinking", reveal: reveal.think},
	{
		kind: "assistant",
		reveal: reveal.answer,
		content: (
			<span>
				category{" "}
				<span style={{color: "#e6e6e6", fontWeight: 600}}>{CLASSIFY_CATEGORY}</span>
				{"  ·  "}
				urgency{" "}
				<span style={{color: "#7ee0a8", fontWeight: 600}}>{CLASSIFY_URGENCY}</span>
			</span>
		),
	},
];

export const OneClassifierScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane (the chat plays at lane framing) → full frame
	// (the row fill lands after the ease back out).
	const inMix = ramp(t, 0.5, 1.8, EASING.inOut);
	const outMix = ramp(t, 9.4, 10.8, EASING.inOut);
	const cam =
		t < 9.4 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// The agent interior: the world dims while the chat is up; the Classifier
	// keeps its live ring (it's the focal block, exempt from the dim's full
	// strength but ringed).
	const chatIn = ramp(t, 2.0, 2.5, EASING.out);
	const chatOut = 1 - ramp(t, 7.6, 8.1);
	const chatOpacity = Math.min(chatIn, chatOut);
	const worldDim = 0.6 * chatOpacity; // partial dim — the lane stays readable

	// Conversation reveals (each rises as it appears; thinking pulses).
	const ticketReveal = ramp(t, 2.4, 2.8, EASING.out);
	const thinkReveal = pulseWindow(t, 3.4, 3.7, 5.0, 5.3);
	const answerReveal = ramp(t, 5.2, 5.7, EASING.out);

	// The agent settles once it has answered; hands off to Record.
	const clsLive = t < 6.6;
	const clsOk = t >= 6.6;

	const pulseA = ramp(t, 8.4, 9.0, EASING.inOut);
	const edgeAHi = pulseWindow(t, 8.4, 8.8, 10.0, 10.5);
	const recLive = t >= 8.9 && t < 10.9;
	const recOk = t >= 10.9;

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 11.0, 11.6);
	const tint = fill * (1 - 0.65 * ramp(t, 12.2, 12.8));
	const urgency = ramp(t, 11.2, 11.8);

	// The reference reverts as the lane finishes its work.
	const tagResolve = 1 - ramp(t, 11.6, 12.1);

	const ghostLane = (): LaneState => ({cls: {highlighted: true}});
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
				dim={worldDim}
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
						cls: {highlighted: clsLive, state: clsOk ? "ok" : "none"},
						rec: {highlighted: recLive, state: recOk ? "ok" : "none"},
						edgeA: {hi: edgeAHi},
						pulseA,
					},
				}}
			/>
			{chatOpacity > 0 ? (
				<ChatPanel
					x={1180}
					y={300}
					w={620}
					opacity={chatOpacity}
					slide={chatIn}
					phase={t * 0.9}
					title="Classifier"
					items={CHAT_ITEMS({
						ticket: ticketReveal,
						think: thinkReveal,
						answer: answerReveal,
					})}
				/>
			) : null}
		</AbsoluteFill>
	);
};
