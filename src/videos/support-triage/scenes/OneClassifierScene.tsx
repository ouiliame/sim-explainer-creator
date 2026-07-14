import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {ChatPanel, type ChatItem} from "../../../components";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {CHAT_CATEGORY, CHAT_TICKET, CHAT_URGENCY, FOLLOWED_ROW} from "../data";
import {Stage, camMix, pulseWindow, ramp, type LaneState} from "./_rig";

// Scene 7 — one-classifier [camera lean-in + ChatPanel aside, same run].
// Opens inside the held moment; the camera pushes onto the followed lane and
// the world dims as the ChatPanel aside rises beside it (the agent-anatomy
// grammar — the Agent block's lesson is it DECIDING). The chat plays: the
// ticket as the user message → thinking dots → the structured result
// (category: billing / urgency: high) → the assistant bubble, synced
// same-frame to the Classifier settling ok. Pulse → Record goes live, the
// chat fades, and the camera eases back out to the full frame to see the
// lane close its loop: row 1's category dips in `billing`, urgency flags
// `high` — a green pulse decaying to the residue (the high-urgency cell
// keeps it strong). The reference reverts as the lane finishes.
// Exit (freeze-cut): fan 1, followed lane ok, row 1 filled + residue, chat
// gone, tag reverted, four ghost Classifiers still live, container live,
// CAM_ALL.

const RESULT_MONO =
	'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

export const OneClassifierScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane → full frame. The classification plays at lane
	// framing; the row fill lands after the ease back out.
	const inMix = ramp(t, 0.5, 1.8, EASING.inOut);
	const outMix = ramp(t, 8.4, 9.8, EASING.inOut);
	const cam =
		t < 8.4 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// The chat aside: the world dims while it's up; it rises in, plays the
	// classification, and clears before the camera pulls out.
	const chatIn = pulseWindow(t, 1.8, 2.4, 6.9, 7.6);
	const worldDim = 0.55 * chatIn;
	const phase = t * 0.9;

	// Chat content reveals, in order.
	const userR = ramp(t, 2.4, 2.9);
	const thinkR = pulseWindow(t, 3.2, 3.6, 4.4, 4.7); // dots clear as the result lands
	const resultR = ramp(t, 4.6, 5.1);
	const assistR = ramp(t, 5.8, 6.3);

	const chatItems: ChatItem[] = [
		{kind: "user", content: CHAT_TICKET, reveal: userR},
		{kind: "thinking", reveal: thinkR},
		{
			kind: "result",
			content: (
				<span style={{fontFamily: RESULT_MONO, fontSize: 18}}>
					{"category: "}
					<span style={{color: "#33c482"}}>{CHAT_CATEGORY}</span>
					{"   urgency: "}
					<span style={{color: "#33c482"}}>{CHAT_URGENCY}</span>
				</span>
			),
			reveal: resultR,
		},
		{kind: "assistant", content: "Classified and recorded.", reveal: assistR},
	];

	// The Classifier settles ok the same frame the structured result lands.
	const clsLive = t < 4.7;
	const clsOk = t >= 4.7;

	// Hand off to Record after the classifier settles.
	const pulseA = ramp(t, 4.9, 5.5, EASING.inOut);
	const edgeAHi = pulseWindow(t, 4.9, 5.3, 8.2, 8.7);
	const recLive = t >= 5.4 && t < 9.9;
	const recOk = t >= 9.9;

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 10.0, 10.6);
	const tint = fill * (1 - 0.65 * ramp(t, 11.2, 11.8));
	const urgency = ramp(t, 10.2, 10.8);

	// The reference reverts as the lane finishes its work.
	const tagResolve = 1 - ramp(t, 10.6, 11.1);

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
			{chatIn > 0 ? (
				<ChatPanel
					x={110}
					y={310}
					w={560}
					minBodyH={210}
					title="Classifier"
					opacity={chatIn}
					slide={ramp(t, 1.8, 2.4)}
					phase={phase}
					items={chatItems}
				/>
			) : null}
		</AbsoluteFill>
	);
};
