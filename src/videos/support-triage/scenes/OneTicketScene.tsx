import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {
	FOLLOWED_ROW,
	FOLLOWED_SUBJECT,
	FOLLOWED_BODY,
	FOLLOWED_CATEGORY,
	FOLLOWED_URGENCY,
} from "../data";
import {ClassifierChatAside, Stage, camMix, ramp, type LaneState} from "./_rig";

// Scene 7 — one-ticket [zoom-aside: the agent interior]. The lesson here
// is the AGENT — it classifies — so this beat shows what happens INSIDE
// the Classifier (CLAUDE.md hard rule: agent-behavior beats use the chat
// interior). The camera leans onto the followed lane; the world dims
// around the lit Classifier; the ChatPanel rises beside it: the ticket
// arrives as the user message → thinking dots → the structured
// classification (category billing / urgency urgent) comes back the SAME
// FRAME the block flips ok (synchrony carries the link, no connector
// lines). The Classifier has no tools, so there are no tool-call rows.
// Then the pulse runs Record, the chat leaves, the camera eases back out,
// and the followed row closes its loop: category dips in `billing`,
// urgency fills `urgent` — a green tint decaying to the residue (the
// urgency cell keeps it strong).
// Exit (freeze-cut): fan 1, followed lane ok, row 4 filled + residue,
// chat gone, four ghost Classifiers still live, container live, CAM_ALL.
export const OneTicketScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane (with the chat beside it) → full frame.
	const inMix = ramp(t, 0.5, 1.8, EASING.inOut);
	const outMix = ramp(t, 9.4, 10.8, EASING.inOut);
	const cam =
		t < 9.4 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// The chat aside (viewport-space; rises beside the lit block).
	const chatOpacity = Math.min(ramp(t, 1.6, 2.2), 1 - ramp(t, 8.9, 9.4));
	const chatSlide = ramp(t, 1.6, 2.2);
	const userReveal = ramp(t, 2.4, 2.9);
	const thinkingReveal = Math.min(ramp(t, 3.3, 3.7), 1 - ramp(t, 6.2, 6.5));
	const answerReveal = ramp(t, 6.5, 7.0);

	// The world dims while we're inside the agent (lit Classifier exempt).
	const dimW = Math.min(ramp(t, 1.4, 2.0), 1 - ramp(t, 8.9, 9.5));

	// The Classifier flips live→ok the same frame the answer lands (6.5).
	const anaLive = t < 6.5;
	const anaOk = t >= 6.5;

	// Record runs after the classification is produced.
	const pulseA = ramp(t, 7.4, 8.0, EASING.inOut);
	const edgeAHi = ramp(t, 7.4, 7.8) * (1 - ramp(t, 9.0, 9.6));
	const updLive = t >= 7.9 && t < 11.0;
	const updOk = t >= 11.0;

	// The followed row closes its loop (visible at the eased-out framing).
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

	return (
		<AbsoluteFill>
			<Stage
				cam={cam}
				fan={1}
				dim={dimW}
				cont={{highlighted: true}}
				pill={{reveal: 1, swap: 1}}
				fillMix={(r) => (r === FOLLOWED_ROW ? fill : 0)}
				fillTint={(r) => (r === FOLLOWED_ROW ? tint : 0)}
				urgencyTint={(r) => (r === FOLLOWED_ROW ? urgency : 0)}
				laneTag={{glow: 0, resolve: tagResolve}}
				lanes={{
					...ghosts,
					2: {
						ana: {highlighted: anaLive, state: anaOk ? "ok" : "none"},
						upd: {highlighted: updLive, state: updOk ? "ok" : "none"},
						edgeA: {hi: edgeAHi},
						pulseA,
					},
				}}
			/>
			<ClassifierChatAside
				opacity={chatOpacity}
				slide={chatSlide}
				phase={t * 0.9}
				userReveal={userReveal}
				thinkingReveal={thinkingReveal}
				answerReveal={answerReveal}
				subject={FOLLOWED_SUBJECT}
				body={FOLLOWED_BODY}
				category={FOLLOWED_CATEGORY}
				urgency={FOLLOWED_URGENCY}
			/>
		</AbsoluteFill>
	);
};
