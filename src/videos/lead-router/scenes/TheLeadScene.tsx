import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {traverse, edgeHeat} from "../../../motion/timing";
import {CAM_CHAIN} from "../layout";
import {Stage, ramp} from "./_rig";
import {LEAD1} from "../data";

// Scene 3 — the-lead [the input arrives]. CAM_CHAIN. The Start block takes a
// live ring; the lead resolves into its Input row (DipSwap "Lead" → the
// concrete payload). A pulse leaves Start across edge 1 to the Agent; the
// Agent goes live — HOLDS through the cut.
// Exit (freeze-cut): Start ok, lead resolved (swap 1), Agent live, pulse1
// absorbed; CAM_CHAIN.
export const TheLeadScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const startLive = t >= 0.4 && t < 2.4;
	const startOk = t >= 2.4;
	const startSwap = ramp(t, 1.0, 1.6);

	const pulse1 = traverse(t, 2.6);
	const e1hi = edgeHeat(t, 2.6);
	const agentLive = t >= 3.3;

	return (
		<Stage
			cam={CAM_CHAIN}
			leadText={LEAD1}
			startSwap={startSwap}
			start={{highlighted: startLive, state: startOk ? "ok" : "none"}}
			agent={{highlighted: agentLive}}
			cond={{}}
			edge1={{hi: e1hi}}
			pulse1={pulse1}
			branches={{0: {}, 1: {}, 2: {}}}
			tables={{0: {}, 1: {}, 2: {}}}
		/>
	);
};
