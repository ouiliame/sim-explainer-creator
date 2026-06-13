import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {TheChainScene} from "./scenes/TheChainScene";
import {TheForkScene} from "./scenes/TheForkScene";
import {ClassifyScene} from "./scenes/ClassifyScene";
import {TheBranchScene} from "./scenes/TheBranchScene";
import {TheFileScene} from "./scenes/TheFileScene";
import {ADifferentLeadScene} from "./scenes/ADifferentLeadScene";
import {AtRestScene} from "./scenes/AtRestScene";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// lead-router v1 (script-v1.md) — the lead router: a Start trigger receives an
// inbound lead, an Agent classifies it hot/warm/cold, and a Condition forks
// three branches, each writing the lead to a different Table. The lesson is the
// fork — a Condition picks exactly ONE branch per run, and the others don't run
// — taught by two contrasting runs (a hot lead → hot-leads, then a cold lead →
// cold-leads). One set piece; scenes differ only in state props + camera.
export const SCENES: SceneDef[] = [
	{name: "the-chain", durationSec: 9, Component: TheChainScene},
	{name: "the-fork", durationSec: 9, Component: TheForkScene},
	{name: "classify", durationSec: 9, Component: ClassifyScene},
	{name: "the-branch", durationSec: 10, Component: TheBranchScene},
	{name: "the-file", durationSec: 10, Component: TheFileScene},
	{name: "a-different-lead", durationSec: 14, Component: ADifferentLeadScene},
	{name: "at-rest", durationSec: 9, Component: AtRestScene},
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
