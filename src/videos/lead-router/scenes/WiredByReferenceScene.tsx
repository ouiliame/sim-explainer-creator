import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {CAM_ALL} from "../layout";
import {BRANCHES} from "../data";
import {Stage, pulseWindow, type BranchState, type LaneState} from "./_rig";

// Scene 3 — wired-by-reference [zoom-aside]. The Condition takes the blue
// editing ring; the world dims. Each branch row's <classify.tier> reference
// glows in turn (the if/else-if rows), showing the routing is read by
// reference. Glows release, ring releases, world undims.
// Exit: chain + lanes assembled idle, no ring/glow, CAM_ALL.
export const WiredByReferenceScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const dim = pulseWindow(t, 0.4, 0.9, 6.6, 7.2) * 0.65;
	const ring = t >= 0.5 && t < 7.0;

	// The two expression branches' tags glow in sequence (else has no tag).
	const branchGlow = (i: number) => {
		if (BRANCHES[i].label === "else") return 0;
		const start = 1.6 + i * 1.7;
		return pulseWindow(t, start, start + 0.4, start + 1.3, start + 1.7);
	};

	const branches: Record<number, BranchState> = {};
	const lanes: Record<number, LaneState> = {};
	BRANCHES.forEach((_, i) => {
		branches[i] = {glow: branchGlow(i)};
		lanes[i] = {tbl: {}};
	});

	return (
		<Stage
			cam={CAM_ALL}
			dim={dim}
			start={{}}
			classify={{}}
			cond={{highlighted: ring}}
			branches={branches}
			lanes={lanes}
		/>
	);
};
