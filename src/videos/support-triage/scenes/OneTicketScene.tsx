import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_CONT, CAM_LANE_CHAT, type LaneId} from "../layout";
import {FOLLOWED_ROW} from "../data";
import {Stage, camMix, pulseWindow, ramp, type LaneState} from "./_rig";

// Scene 7 — one-ticket [camera lean-in + agent chat interior]. Opens
// inside the held moment; the camera pushes onto the followed lane,
// framed LEFT so the ChatPanel has room on the right. The lane dims and
// the chat rises: the TICKET as the user message → thinking dots (synced
// to the Classifier's live ring) → the assistant's answer `category bug ·
// urgency high` (synced same-frame to the Classifier flipping ok). The
// agent's decision is the chat, not a tool ring — classification is a
// model decision. The chat fades, the lane undims, a pulse runs to Update
// Table, and the camera eases back to the full frame just in time to see
// row 1 close its loop: category dips in `bug`, urgency `high` — a green
// tint pulse decaying to the provenance residue. It classifies and
// records; it never replies.
// Exit (freeze-cut): fan 1, followed lane ok, row 1 filled + residue,
// tag reverted, four ghost Classifiers still live, container live, chat
// gone, CAM_ALL.
export const OneTicketScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane-with-chat → full frame (each move inOut).
	const inMix = ramp(t, 0.5, 1.8, EASING.inOut);
	const outMix = ramp(t, 8.4, 9.8, EASING.inOut);
	const cam =
		t < 8.4 ? camMix(CAM_CONT, CAM_LANE_CHAT, inMix) : camMix(CAM_LANE_CHAT, CAM_ALL, outMix);

	// The followed lane dims while the chat is open (the chat is the focal
	// surface; the lane is its context). Undims as the chat leaves.
	const laneDim = pulseWindow(t, 1.4, 1.9, 6.6, 7.1) * 0.45;

	// The chat interior. The ticket reveals, the agent thinks (live), the
	// answer lands (ok) — each row synced to the Classifier's state.
	const chatOpacity = pulseWindow(t, 1.2, 1.7, 6.7, 7.2);
	const chatSlide = ramp(t, 1.2, 1.7);
	const userReveal = ramp(t, 1.7, 2.1);
	const thinkingReveal = pulseWindow(t, 2.3, 2.6, 5.0, 5.3);
	const answerReveal = ramp(t, 5.0, 5.4);

	// The Classifier's state mirrors the chat: it enters LIVE (scene 6 left
	// all five lanes live, freeze-cut) and stays live through the thinking,
	// flipping ok when the answer lands (same frame as answerReveal at 5.0).
	const anaLive = t < 5.0;
	const anaOk = t >= 5.0;

	// Handoff to the write block (after the chat closes).
	const pulseA = ramp(t, 6.8, 7.4, EASING.inOut);
	const edgeAHi = pulseWindow(t, 6.8, 7.2, 8.2, 8.7);
	const updLive = t >= 7.3 && t < 9.9;
	const updOk = t >= 9.9;

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 10.0, 10.6);
	const tint = fill * (1 - 0.65 * ramp(t, 11.2, 11.8));

	// The reference reverts as the lane finishes its work.
	const tagResolve = 1 - ramp(t, 10.6, 11.1);

	const ghostLane = (): LaneState => ({ana: {highlighted: true}});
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
			laneTag={{glow: 0, resolve: tagResolve}}
			chat={{
				opacity: chatOpacity,
				slide: chatSlide,
				phase: t * 0.9,
				userReveal,
				thinkingReveal,
				answerReveal,
			}}
			lanes={{
				...ghosts,
				2: {
					ana: {highlighted: anaLive, state: anaOk ? "ok" : "none", dim: laneDim},
					upd: {highlighted: updLive, state: updOk ? "ok" : "none", dim: laneDim},
					edgeA: {hi: edgeAHi},
					pulseA,
				},
			}}
		/>
	);
};
