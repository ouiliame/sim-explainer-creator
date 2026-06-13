import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {TheRouterScene} from "./scenes/TheRouterScene";
import {ThreeBranchesScene} from "./scenes/ThreeBranchesScene";
import {TheLeadScene} from "./scenes/TheLeadScene";
import {ClassifyScene} from "./scenes/ClassifyScene";
import {TheForkScene} from "./scenes/TheForkScene";
import {FilesItScene} from "./scenes/FilesItScene";
import {RoutedScene} from "./scenes/RoutedScene";
import {DifferentLeadScene} from "./scenes/DifferentLeadScene";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// lead-router v1 (script-v1.md) — the lead router, the FORK lesson: a Start
// trigger receives an inbound lead, an Agent classifies it hot/warm/cold, a
// Condition forks on that class into three branches, each ending in a Table
// block that inserts the lead into a different table (hot/warm/cold-leads).
// ONE run (a hot lead) spans scenes 3→7 through two freeze-cuts (Agent
// classified → Condition matched + branch live); the money beat is the
// Condition lighting exactly ONE branch while the other two dim. Scene 8 is
// a coda: a different (warm) lead lights the MIDDLE branch — same set piece,
// state props only — to land "exactly one branch per run, and it can differ."
// It classifies and files; it never sends a message.
export const SCENES: SceneDef[] = [
	{name: "the-router", durationSec: 7, Component: TheRouterScene},
	{name: "three-branches", durationSec: 7, Component: ThreeBranchesScene},
	{name: "the-lead", durationSec: 6, Component: TheLeadScene},
	{name: "classify", durationSec: 11, Component: ClassifyScene},
	{name: "the-fork", durationSec: 10, Component: TheForkScene},
	{name: "files-it", durationSec: 9, Component: FilesItScene},
	{name: "routed", durationSec: 8, Component: RoutedScene},
	{name: "a-different-lead", durationSec: 16, Component: DifferentLeadScene},
];

export const TOTAL_SECONDS = SCENES.reduce((acc, s) => acc + s.durationSec, 0);

export const LeadRouterVideo: React.FC = () => {
	let cursor = 0;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.bg, color: COLORS.text}}>
			{SCENES.map((scene) => {
				const from = cursor;
				const durationInFrames = seconds(scene.durationSec);
				cursor += durationInFrames;
				const Scene = scene.Component;
				return (
					<Sequence
						key={scene.name}
						from={from}
						durationInFrames={durationInFrames}
						layout="none"
						name={scene.name}
					>
						<Scene />
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};
