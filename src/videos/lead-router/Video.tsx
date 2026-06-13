import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {RouterAssemblesScene} from "./scenes/RouterAssemblesScene";
import {EmptyTableScene} from "./scenes/EmptyTableScene";
import {WiredByReferenceScene} from "./scenes/WiredByReferenceScene";
import {TheLeadArrivesScene} from "./scenes/TheLeadArrivesScene";
import {TheForkScene} from "./scenes/TheForkScene";
import {TheWriteScene} from "./scenes/TheWriteScene";
import {RouterAtRestScene} from "./scenes/RouterAtRestScene";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// lead-router v1 (script-v1.md) — the lead router. A Start trigger receives an
// inbound lead, an Agent classifies it hot/warm/cold, and a Condition forks to
// three Table Insert-Row writes (hot-leads / warm-leads / cold-leads). ONE run
// spans scenes 4→6 through freeze-cuts (Classify done + Condition live → the
// fork: hot matches, warm/cold dim → the hot lane writes its table). The lesson
// is the fork: a Condition picks exactly one branch per run; the others don't
// run. Durations are visual minimums (narration skipped in v1).
export const SCENES: SceneDef[] = [
	{name: "the-router-assembles", durationSec: 14, Component: RouterAssemblesScene},
	{name: "the-empty-table", durationSec: 7, Component: EmptyTableScene},
	{name: "wired-by-reference", durationSec: 9, Component: WiredByReferenceScene},
	{name: "the-lead-arrives", durationSec: 9, Component: TheLeadArrivesScene},
	{name: "the-fork", durationSec: 12, Component: TheForkScene},
	{name: "the-write", durationSec: 9, Component: TheWriteScene},
	{name: "the-router-at-rest", durationSec: 10, Component: RouterAtRestScene},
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
