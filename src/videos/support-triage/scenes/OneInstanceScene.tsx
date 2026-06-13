import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {EASING, COLORS} from "../../../theme";
import {ChatPanel, type ChatItem} from "../../../components";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {
	FOLLOWED_ROW,
	FOLLOWED_CATEGORY,
	FOLLOWED_URGENCY,
	CURRENT_ITEM_VALUE,
} from "../data";
import {Stage, camMix, ramp, type LaneState} from "./_rig";

// Scene 7 — one-instance [camera lean-in + ChatPanel agent-anatomy]. Opens
// inside the held moment; the camera pushes onto the followed lane. The lane
// dims and a ChatPanel rises beside it (the agent-anatomy archetype — the
// Classify agent is the lesson, so we open its interior): the ticket subject
// as the user message → thinking dots → the assistant's classification
// (category + urgency). Same-frame, the Classify block settles ok. The chat
// closes; the camera eases back out to the full frame just in time to see the
// lane close its own loop: row 1's category dips in `billing`, urgency `high`
// — a green pulse decaying to the provenance residue (the urgency cell keeps
// it strong). The reference reverts as the lane finishes.
// Exit (freeze-cut): fan 1, followed lane ok, row 1 filled + residue, tag
// reverted, four ghost agents still live, container live, CAM_ALL.
export const OneInstanceScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane (chat plays here) → full frame (the row fill
	// lands after the ease back out).
	const inMix = ramp(t, 0.4, 1.6, EASING.inOut);
	const outMix = ramp(t, 9.0, 10.4, EASING.inOut);
	const cam =
		t < 9.0 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// The chat aside: dims the world while open; the panel rises in, the
	// classification resolves, then it leaves before the camera pulls out.
	const chatUp = t >= 1.8 && t < 8.4;
	const chatSlide = ramp(t, 1.8, 2.4, EASING.out) * (1 - ramp(t, 8.0, 8.4));
	const chatOpacity = ramp(t, 1.8, 2.2) * (1 - ramp(t, 8.0, 8.4));
	const worldDim = chatUp ? 0.4 * Math.min(ramp(t, 1.8, 2.4), 1 - ramp(t, 8.0, 8.4)) : 0;

	// Conversation reveals: ticket in → thinking → the answer.
	const userReveal = ramp(t, 2.4, 2.9, EASING.out);
	const thinkReveal = ramp(t, 3.4, 3.7) * (1 - ramp(t, 5.6, 5.9));
	const answerReveal = ramp(t, 6.0, 6.6, EASING.out);

	const items: ChatItem[] = [
		{kind: "user", content: CURRENT_ITEM_VALUE.replace(/^\[|\]$/g, ""), reveal: userReveal},
		{kind: "thinking", reveal: thinkReveal},
		{
			kind: "assistant",
			reveal: answerReveal,
			content: (
				<span>
					{"category: "}
					<span style={{color: COLORS.accent}}>{FOLLOWED_CATEGORY}</span>
					{"  ·  urgency: "}
					<span style={{color: COLORS.accent}}>{FOLLOWED_URGENCY}</span>
				</span>
			),
		},
	];

	// The agent settles ok as the classification lands (same frame the answer
	// resolves) — the chat IS the agent's run.
	const anaLive = t < 6.6;
	const anaOk = t >= 6.6;

	const pulseA = ramp(t, 8.6, 9.2, EASING.inOut);
	const edgeAHi = ramp(t, 8.6, 9.0) * (1 - ramp(t, 10.2, 10.7));
	const updLive = t >= 9.1 && t < 10.5;
	const updOk = t >= 10.5;

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 10.8, 11.4);
	const tint = fill * (1 - 0.65 * ramp(t, 12.0, 12.6));
	const urgent = ramp(t, 11.0, 11.6);

	// The reference reverts as the lane finishes its work.
	const tagResolve = 1 - ramp(t, 11.4, 11.9);

	const ghostLane = (): LaneState => ({agent: {highlighted: true}});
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
				urgentTint={(r) => (r === FOLLOWED_ROW ? urgent : 0)}
				laneTag={{glow: 0, resolve: tagResolve}}
				lanes={{
					...ghosts,
					2: {
						agent: {highlighted: anaLive, state: anaOk ? "ok" : "none"},
						upd: {highlighted: updLive, state: updOk ? "ok" : "none"},
						edgeA: {hi: edgeAHi},
						pulseA,
					},
				}}
			/>
			{chatOpacity > 0 ? (
				<ChatPanel
					x={1140}
					y={300}
					w={620}
					phase={t * 0.9}
					opacity={chatOpacity}
					slide={chatSlide}
					title="Classify"
					items={items}
				/>
			) : null}
		</AbsoluteFill>
	);
};
