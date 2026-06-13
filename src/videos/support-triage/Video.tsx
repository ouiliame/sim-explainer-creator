import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {TheInboxScene} from "./scenes/TheInboxScene";
import {DeskTakesShapeScene} from "./scenes/DeskTakesShapeScene";
import {WiredByReferenceScene} from "./scenes/WiredByReferenceScene";
import {ArmedScene} from "./scenes/ArmedScene";
import {ThePullScene} from "./scenes/ThePullScene";
import {TheFanScene} from "./scenes/TheFanScene";
import {InsideTheClassifierScene} from "./scenes/InsideTheClassifierScene";
import {TheRecordScene} from "./scenes/TheRecordScene";
import {DeskAtRestScene} from "./scenes/DeskAtRestScene";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// support-triage v1 (script-v1.md) — the support-triage desk: a Table holds
// the inbox (ticket + subject), a Schedule fires periodically, a Table read
// (Query Rows) pulls the open tickets, and a Parallel container fans one lane
// (Agent classifies → Table upsert) into one instance per ticket. ONE run
// spans scenes 5→8 through three freeze-cuts (container live → fan live + tag
// resolved → lane done + row recorded); the money shot is the category/urgency
// columns filling in scramble order while the high-urgency tickets flag
// themselves. Scene 7 opens the Classify block's ChatPanel interior (the
// agent-anatomy archetype). Narration skipped (visual build test).
export const SCENES: SceneDef[] = [
	{name: "the-inbox", durationSec: 8, Component: TheInboxScene},
	{name: "the-desk-takes-shape", durationSec: 12, Component: DeskTakesShapeScene},
	{name: "wired-by-reference", durationSec: 7, Component: WiredByReferenceScene},
	{name: "armed", durationSec: 5, Component: ArmedScene},
	{name: "the-pull", durationSec: 9, Component: ThePullScene},
	{name: "the-fan", durationSec: 8, Component: TheFanScene},
	{name: "inside-the-classifier", durationSec: 13, Component: InsideTheClassifierScene},
	{name: "the-record", durationSec: 10, Component: TheRecordScene},
	{name: "the-desk-at-rest", durationSec: 10, Component: DeskAtRestScene},
];

export const TOTAL_SECONDS = SCENES.reduce((acc, s) => acc + s.durationSec, 0);

export const SupportTriageVideo: React.FC = () => {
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
