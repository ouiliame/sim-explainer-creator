import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_CHAIN, type BranchId} from "../layout";
import {assembleStagger} from "../../../motion/timing";
import {Stage, ramp, type BranchState} from "./_rig";

// Scene 1 — the-chain [assemble]. CAM_CHAIN. The chain assembles in flow
// order: Start → edge → Agent → edge → Condition, then the Condition's three
// branch rows (If / else if / else) grow in with their source handles.
// Enter: empty. Exit: chain assembled, three branches present + handles on,
// CAM_CHAIN.
export const TheChainScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// Assembly in flow order.
	const startIn = assembleStagger(t, 0, 1.0, 0.3); // ~0.3
	const edgeSA = ramp(t, 1.3, 1.9);
	const agentIn = assembleStagger(t, 0, 1.0, 2.3); // ~2.3
	const edgeAC = ramp(t, 3.3, 3.9);
	const condIn = assembleStagger(t, 0, 1.0, 4.3); // ~4.3

	// The three branch rows grow in after the Condition lands (0.3s stagger),
	// each with its source handle blending on as it appears.
	const branchReveal = (i: number) => ramp(t, 5.3 + i * 0.4, 5.9 + i * 0.4, EASING.out);

	const branches: Partial<Record<BranchId, BranchState>> = {};
	([0, 1, 2] as BranchId[]).forEach((i) => {
		branches[i] = {reveal: branchReveal(i), edge: {opacity: 0}, table: {hidden: true}};
	});

	return (
		<Stage
			cam={CAM_CHAIN}
			start={{opacity: startIn}}
			agent={{opacity: agentIn}}
			cond={{opacity: condIn}}
			edgeSA={{progress: edgeSA}}
			edgeAC={{progress: edgeAC}}
			branches={branches}
		/>
	);
};
