import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {
	FOLLOWED_ROW,
	FOLLOWED_TICKET,
	FOLLOWED_CATEGORY,
	FOLLOWED_URGENCY,
} from "../data";
import {Stage, camMix, ramp, type ChatItem, type LaneState} from "./_rig";

// Scene 7 — one-classifier [camera lean-in, ChatPanel interior]. The
// REQUIRED grammar for an agent-deciding beat: the camera pushes onto the
// followed lane, the world dims, and a ChatPanel rises beside the lit
// Classifier block — the ticket as the user message, thinking dots, then
// the assistant's answer (category + urgency). The SAME FRAME the answer
// lands, the lane's Record block goes live; the camera eases back out to
// the full frame in time to see the followed row close its loop: row 1's
// category dips in "Billing", urgency flags "high" — green tint pulse
// decaying to residue (the high-urgency cell keeps it strong). The
// reference reverts and the chat fades as the lane finishes.
// Exit (freeze-cut): fan 1, followed lane ok, row 1 filled + residue, chat
// gone, four ghost Classifiers still live, container live, CAM_ALL.
export const OneClassifierScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane (chat plays here) → full frame (row lands).
	const inMix = ramp(t, 0.5, 1.8, EASING.inOut);
	const outMix = ramp(t, 9.0, 10.4, EASING.inOut);
	const cam = t < 9.0 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// The chat aside: rises with the lean-in, fades on the ease-out.
	const chatOpacity = Math.min(ramp(t, 1.4, 2.0), 1 - ramp(t, 9.0, 9.8));
	const chatSlide = ramp(t, 1.4, 2.2, EASING.out);
	// The world dims under the chat so the conversation reads as the focal
	// element (the lit Classifier block stays visible through the dim — it is
	// the thing the chat is the interior OF).
	const worldDim = Math.min(ramp(t, 1.4, 2.0), 1 - ramp(t, 9.0, 9.8)) * 0.8;

	// The conversation, frame-derived reveals (rows rise in as they land).
	const userR = ramp(t, 2.2, 2.8);
	const thinkR = Math.min(ramp(t, 3.4, 3.8), 1 - ramp(t, 6.0, 6.4));
	const answerR = ramp(t, 6.2, 6.8);

	const chatItems: ChatItem[] = [
		{kind: "user", content: FOLLOWED_TICKET, reveal: userR},
		{kind: "thinking", reveal: thinkR},
		{
			kind: "assistant",
			reveal: answerR,
			content: (
				<span>
					<span style={{color: "#787878"}}>category</span> {FOLLOWED_CATEGORY}
					{"  ·  "}
					<span style={{color: "#787878"}}>urgency</span> {FOLLOWED_URGENCY}
				</span>
			),
		},
	];

	// The Classifier works while the chat plays; settles ok as the answer
	// lands (same frame the assistant bubble reveals: 6.2–6.8).
	const clsLive = t < 6.4;
	const clsOk = t >= 6.4;

	// Record goes live the SAME beat the answer lands, then settles ok.
	const pulseA = ramp(t, 6.6, 7.2, EASING.inOut);
	const edgeAHi = Math.min(ramp(t, 6.6, 7.0), 1 - ramp(t, 8.2, 8.7));
	const recLive = t >= 7.1 && t < 9.9;
	const recOk = t >= 9.9;

	// The followed row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 10.2, 10.8);
	const tint = fill * (1 - 0.65 * ramp(t, 11.4, 12.0));
	const urgency = ramp(t, 10.4, 11.0); // high-urgency residue, never decays

	// The reference reverts as the lane finishes.
	const tagResolve = 1 - ramp(t, 10.8, 11.3);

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
			chat={{opacity: chatOpacity, slide: chatSlide, phase: t * 0.9, items: chatItems}}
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
