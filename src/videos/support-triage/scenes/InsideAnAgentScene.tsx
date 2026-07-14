import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_CONT, type LaneId} from "../layout";
import {
	FOLLOWED_ROW,
	CHAT_TICKET_SUBJECT,
	CHAT_TICKET_CUSTOMER,
	CHAT_ANSWER_CATEGORY,
	CHAT_ANSWER_URGENCY,
} from "../data";
import {
	ChatPanel,
	Stage,
	camMix,
	classifierChatItems,
	pulseWindow,
	ramp,
	type LaneState,
} from "./_rig";

// Scene 7 — inside-an-agent [agent-anatomy ChatPanel aside, case-19].
// market-desk ran its agent exterior-only; here the Agent IS the taught
// primitive, so we open the ChatPanel beside the dimmed lane (no connector
// lines — synchrony carries the link). The camera leans onto the lane; the
// chat plays: the ticket as the user message → thinking dots → the
// assistant's structured {category, urgency} answer. As the answer lands,
// the Record block's Row Data resolves to it AND — as the camera eases
// back out — the lane's table row closes its loop: row 1's category dips in
// `Billing`, urgency `high`, green tint decaying to residue (urgency cell
// keeps it strong). Chat fades; lane settles ok; four ghosts still live.
// Exit (freeze-cut): fan 1, followed lane ok, row 1 filled + residue, chat
// gone, four ghosts live, container live, CAM_ALL.
export const InsideAnAgentScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: hold on the container (CAM_CONT) while the agent's chat plays
	// beside the dimmed lane, then ease out to the full frame so the row
	// fill lands in view. The chat is the hero; it occludes the (dimmed)
	// followed Record cleanly, with the followed Classifier visible at left.
	const outMix = ramp(t, 9.6, 11.0, EASING.inOut);
	const cam = camMix(CAM_CONT, CAM_ALL, outMix);

	// The ChatPanel aside (viewport space). Slides in as the camera lands
	// on the lane; fades out as the camera leaves to watch the row.
	const chatIn = pulseWindow(t, 1.8, 2.4, 9.4, 9.9);
	const chatSlide = ramp(t, 1.8, 2.4);
	const userReveal = ramp(t, 2.6, 3.1);
	const thinkReveal = pulseWindow(t, 3.4, 3.8, 6.2, 6.6); // thinking, then resolves
	const answerReveal = ramp(t, 6.4, 6.9);

	// The agent settles once the answer is produced.
	const anaLive = t < 6.6;
	const anaOk = t >= 6.6;

	// The write: pulse → Record live → ok. The Record block's Row Data
	// resolves to the agent's answer as the pulse lands.
	const pulseA = ramp(t, 6.9, 7.5, EASING.inOut);
	const edgeAHi = pulseWindow(t, 6.9, 7.3, 8.4, 8.9);
	const recLive = t >= 7.4 && t < 9.5;
	const recOk = t >= 9.5;
	const rowDataResolve = ramp(t, 7.0, 7.6);

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 11.2, 11.8);
	const tint = fill * (1 - 0.65 * ramp(t, 12.4, 13.0));
	const urgency = ramp(t, 11.4, 12.0);

	// The reference reverts as the lane finishes its work.
	const tagResolve = 1 - ramp(t, 11.8, 12.3);

	const ghostLane = (): LaneState => ({ana: {highlighted: true}});
	const ghosts: Partial<Record<LaneId, LaneState>> = {
		0: ghostLane(),
		1: ghostLane(),
		3: ghostLane(),
		4: ghostLane(),
	};

	// Record Row Data: the agent's answer resolving in (structured write).
	const recordRowData =
		rowDataResolve > 0 ? (
			<span style={{opacity: Math.min(1, Math.abs(rowDataResolve - 0.5) * 4)}}>
				{rowDataResolve < 0.5
					? '{"category": "Billing", …}'
					: `{"category": "${CHAT_ANSWER_CATEGORY}", "urgency": "${CHAT_ANSWER_URGENCY}"}`}
			</span>
		) : (
			'{"category": "Billing", …}'
		);

	return (
		<AbsoluteFill>
			<Stage
				cam={cam}
				fan={1}
				dim={0.9 * pulseWindow(t, 1.8, 2.4, 9.2, 9.7)}
				cont={{highlighted: true}}
				pill={{reveal: 1, swap: 1}}
				fillMix={(r) => (r === FOLLOWED_ROW ? fill : 0)}
				fillTint={(r) => (r === FOLLOWED_ROW ? tint : 0)}
				urgencyTint={(r) => (r === FOLLOWED_ROW ? urgency : 0)}
				laneTag={{glow: 0, resolve: tagResolve}}
				recordRowData={recordRowData}
				lanes={{
					...ghosts,
					2: {
						ana: {highlighted: anaLive, state: anaOk ? "ok" : "none"},
						upd: {highlighted: recLive, state: recOk ? "ok" : "none"},
						edgeA: {hi: edgeAHi},
						pulseA,
					},
				}}
			/>
			{chatIn > 0 ? (
				<ChatPanel
					x={1055}
					y={205}
					w={660}
					minBodyH={400}
					opacity={chatIn}
					slide={chatSlide}
					title="Classifier"
					phase={t * 0.9}
					items={classifierChatItems({
						user: userReveal,
						thinking: thinkReveal,
						answer: answerReveal,
						answerCategory: CHAT_ANSWER_CATEGORY,
						answerUrgency: CHAT_ANSWER_URGENCY,
						ticketSubject: CHAT_TICKET_SUBJECT,
						ticketCustomer: CHAT_TICKET_CUSTOMER,
					})}
				/>
			) : null}
		</AbsoluteFill>
	);
};
