import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL} from "../layout";
import {BRANCHES} from "../data";
import {Stage, type BranchState, type LaneState} from "./_rig";
import {ramp, chainAssembly, fanAssembly} from "../../../motion/timing";

// Scene 1 — the-router-assembles [assemble]. The workflow builds in flow
// order: Start → edge → Classify → edge → Condition (three branch rows
// reveal) → three branch fan edges, each with its Table block landing at the
// edge's tip. Static CAM_ALL. Exit: chain + three lanes assembled idle.
//
// Assembly grammar comes from the coupled helpers — `chainAssembly` for the
// spine, `fanAssembly` for the branch lanes — so an edge can NEVER be drawn to
// a block that doesn't exist yet (the wire lands ON its appearing block). We do
// not hand-pick separate node/edge start times; that is exactly what lets a
// fan's three edges hang in empty space before the tables show up.
export const RouterAssemblesScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	// The spine: Start(0) → edge0 → Classify(1) → edge1 → Condition(2).
	const A = chainAssembly(t);
	const start = A.node(0);
	const e1 = A.edge(0);
	const classify = A.node(1);
	const e2 = A.edge(1);
	const cond = A.node(2);
	// Branch rows reveal just after the Condition lands.
	const branchReveal = (i: number) =>
		ramp(t, A.nodeStart(2) + 0.5 + i * 0.45, A.nodeStart(2) + 0.5 + i * 0.45 + 0.5, EASING.out);
	// The fan: each lane's edge draws and ITS Table block lands at the tip,
	// staggered per-lane — never all-edges-then-all-blocks.
	const F = fanAssembly(t, BRANCHES.length, {t0: A.end(3) + 0.5});

	const branches: Record<number, BranchState> = {};
	const lanes: Record<number, LaneState> = {};
	BRANCHES.forEach((_, i) => {
		branches[i] = {reveal: branchReveal(i)};
		lanes[i] = {
			edge: {progress: F.edge(i)},
			tbl: {opacity: F.node(i)},
		};
	});

	return (
		<Stage
			cam={CAM_ALL}
			start={{opacity: start}}
			classify={{opacity: classify}}
			cond={{opacity: cond}}
			edge1={{progress: e1}}
			edge2={{progress: e2}}
			branches={branches}
			lanes={lanes}
		/>
	);
};
