import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {traverse, edgeHeat} from "../../../motion/timing";
import {CAM_CHAIN} from "../layout";
import {Stage, pulseWindow, ramp, type StageProps} from "./_rig";
import {LEAD1, LEAD1_CHAT, LEAD1_CLASS} from "../data";

// Scene 4 — classify [agent-anatomy: ChatPanel interior, freeze-cut
// continuation]. Enter: Start ok, lead resolved, Agent live (matches scene
// 3 exit). The Agent dims; the ChatPanel opens beside it: user(lead) →
// thinking → assistant("hot"). Synced SAME FRAME: the Agent's
// <start.input> Messages tag resolves to the lead, then the Agent flips
// live→ok as the assistant bubble lands. Chat closes; Agent ok ring HOLDS;
// a pulse leaves toward the Condition.
// Exit (freeze-cut): Agent ok, chat gone, pulse2 absorbed; CAM_CHAIN.
export const ClassifyScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// The chat aside is open across the middle; the world dims under it.
	const chatIn = pulseWindow(t, 0.5, 1.1, 7.4, 8.0);
	const dim = chatIn * 0.6;
	const agentDim = chatIn; // the focal block dims fully behind its own chat

	// Chat items reveal in sequence (the conversation plays out).
	const userR = ramp(t, 1.2, 1.7);
	const thinkR = pulseWindow(t, 2.0, 2.4, 4.4, 4.8);
	const assistantR = ramp(t, 4.8, 5.3);

	// Synchrony: the Agent's <start.input> tag resolves as the user message
	// lands; the Agent flips live→ok the same frame the assistant answers.
	const inputResolve = ramp(t, 1.5, 2.0);
	const agentOk = t >= 4.9;

	// After the chat closes, a pulse leaves the Agent for the Condition.
	const pulse2 = traverse(t, 8.4);
	const e2hi = edgeHeat(t, 8.4);
	const condLive = t >= 9.1;

	const chat: StageProps["chat"] = {
		opacity: chatIn,
		slide: ramp(t, 0.5, 1.1, EASING.out),
		phase: t * 0.9,
		items: [
			{kind: "user", content: LEAD1_CHAT, reveal: userR},
			{kind: "thinking", reveal: thinkR},
			{
				kind: "assistant",
				content: (
					<span>
						Class: <strong>{LEAD1_CLASS}</strong>
					</span>
				),
				reveal: assistantR,
			},
		],
	};

	return (
		<Stage
			cam={CAM_CHAIN}
			dim={dim}
			leadText={LEAD1}
			startSwap={1}
			start={{state: "ok"}}
			agent={{dim: agentDim, highlighted: !agentOk, state: agentOk ? "ok" : "none"}}
			cond={{highlighted: condLive}}
			inputTag={{resolve: inputResolve}}
			edge2={{hi: e2hi}}
			pulse2={pulse2}
			branches={{0: {}, 1: {}, 2: {}}}
			tables={{0: {}, 1: {}, 2: {}}}
			chat={chat}
		/>
	);
};
