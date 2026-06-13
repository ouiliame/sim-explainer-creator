import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_CONT, CAM_LANE, type LaneId} from "../layout";
import {FOLLOWED_ROW} from "../data";
import {ClassifierChat, Stage, camMix, pulseWindow, ramp, type LaneState} from "./_rig";

// Scene 7 — one-ticket [camera lean-in + agent-chat aside, same run].
// THE AGENT-ANATOMY BEAT (the delta from market-desk): the lesson here is
// the Agent block itself — what it DECIDES — so a ChatPanel aside shows
// the interior beside the dimmed Classifier. The camera inherits the
// container framing and pushes onto the followed lane (left-shifted so the
// chat sits to its right); the chat reveals: the ticket subject as the
// user message → thinking dots → the assistant returns the structured
// { category: "billing", urgency: "high" }, synced same-frame to the
// Classifier settling ok. A pulse runs to Update Ticket; the camera eases
// back out to the full frame just in time to see the lane close its loop —
// row 1 (#4827) fills category `billing`, urgency `high`, a green pulse
// decaying to the residue (the urgency cell keeps it strong). The chat
// fades to nothing and the reference reverts as the lane finishes.
// Exit (freeze-cut): fan 1, followed lane ok, row 1 filled + residue, tag
// reverted, chat opacity 0, four ghosts still live, container live,
// CAM_ALL.
export const OneTicketScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Camera: container → lane (left-shifted, chat room on the right) →
	// full frame. The classify plays at lane framing; the row fill lands
	// after the ease back out.
	const inMix = ramp(t, 0.5, 1.8, EASING.inOut);
	const outMix = ramp(t, 9.0, 10.4, EASING.inOut);
	const cam =
		t < 9.0 ? camMix(CAM_CONT, CAM_LANE, inMix) : camMix(CAM_LANE, CAM_ALL, outMix);

	// The agent-chat aside (the interior). Reveals after the camera lands
	// on the lane; fully faded before the camera leaves so it never touches
	// the boundary frame.
	const chatIn = pulseWindow(t, 1.9, 2.4, 8.4, 9.0);
	const chatSlide = 1 - ramp(t, 1.9, 2.4);
	const userReveal = ramp(t, 2.6, 3.1);
	// Thinking dots appear after the prompt, hold, and release as the
	// answer lands.
	const thinkReveal = pulseWindow(t, 3.4, 3.8, 5.6, 6.0);
	const answerReveal = ramp(t, 6.0, 6.5);
	const resultReveal = ramp(t, 6.6, 7.1);
	const chatPhase = t * 0.9;

	// The Classifier settles ok AS the answer lands in the chat (synchrony
	// is the link — no connector line).
	const clsLive = t < 6.2;
	const clsOk = t >= 6.2;

	const pulseA = ramp(t, 6.6, 7.2, EASING.inOut);
	const edgeAHi = pulseWindow(t, 6.6, 7.0, 8.6, 9.1);
	const updLive = t >= 7.1 && t < 10.5;
	const updOk = t >= 10.5;

	// The lane's row closes its loop (visible at the eased-out framing).
	const fill = ramp(t, 10.6, 11.2);
	const tint = fill * (1 - 0.65 * ramp(t, 11.8, 12.4));
	const urgent = ramp(t, 10.8, 11.4);

	// The reference reverts as the lane finishes its work.
	const tagResolve = 1 - ramp(t, 11.2, 11.7);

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
						cls: {highlighted: clsLive, state: clsOk ? "ok" : "none"},
						upd: {highlighted: updLive, state: updOk ? "ok" : "none"},
						edgeA: {hi: edgeAHi},
						pulseA,
					},
				}}
			/>
			<ClassifierChat
				opacity={chatIn}
				slide={chatSlide}
				phase={chatPhase}
				userReveal={userReveal}
				thinkReveal={thinkReveal}
				answerReveal={answerReveal}
				resultReveal={resultReveal}
			/>
		</AbsoluteFill>
	);
};
