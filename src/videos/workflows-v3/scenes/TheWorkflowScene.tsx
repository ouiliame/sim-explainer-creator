import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {chainAssembly, fanAssembly} from "../../../motion/timing";
import {CAM_ALL} from "../layout";
import {ramp, Stage} from "./_rig";

// Scene 1 — the workflow assembles in flow order. Spine Start→Agent via
// chainAssembly; the fan Agent→{Slack,Table}→Response via fanAssembly so each
// branch edge lands on its block (never a dangling wire). One idea: a workflow
// is a visual program of connected blocks.
export const TheWorkflowScene: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;

	// Spine: node0 = Start, edge0 = Start→Agent, node1 = Agent.
	const A = chainAssembly(t, {t0: 0.4});
	// Fan branches assemble after the Agent settles.
	const F = fanAssembly(t, 2, {t0: A.end(2) + 0.2, laneStride: 0.5});
	// Response lands after both branches, via one more coupled pair.
	const respT0 = F.end() + 0.2;
	const respEdge = ramp(t, respT0, respT0 + 0.6);
	const respNode = ramp(t, respT0 + 0.36, respT0 + 0.96, EASING.out);

	return (
		<Stage
			cam={CAM_ALL}
			start={{opacity: A.node(0)}}
			agent={{opacity: A.node(1)}}
			slack={{opacity: F.node(0)}}
			table={{opacity: F.node(1)}}
			resp={{opacity: respNode}}
			eStartAgent={{progress: A.edge(0)}}
			eAgentSlack={{progress: F.edge(0)}}
			eAgentTable={{progress: F.edge(1)}}
			eSlackResp={{progress: respEdge}}
			eTableResp={{progress: respEdge}}
		/>
	);
};
