import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {TheInboxScene} from "./scenes/TheInboxScene";
import {TheDeskTakesShapeScene} from "./scenes/TheDeskTakesShapeScene";
import {WiredByReferenceScene} from "./scenes/WiredByReferenceScene";
import {ArmedScene} from "./scenes/ArmedScene";
import {TheFireScene} from "./scenes/TheFireScene";
import {TheFanScene} from "./scenes/TheFanScene";
import {InsideOneInstanceScene} from "./scenes/InsideOneInstanceScene";
import {TheRecordsLandScene} from "./scenes/TheRecordsLandScene";
import {TheDeskAtRestScene} from "./scenes/TheDeskAtRestScene";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// support-triage v1 (script-v1.md) — the support-inbox triage desk: a
// Table holds the incoming tickets (subject + status, category + urgency
// EMPTY), a Schedule fires every hour, and a Parallel container fans one
// classify lane (Agent → Table upsert) into one instance per ticket. ONE
// run spans scenes 5→8 through three freeze-cuts (container live → fan
// live + tag resolved → lane done + row recorded); the money shot is the
// category/urgency columns filling in scramble order while the urgent
// tickets flag themselves by color. The Agent's classifying act is shown
// from the inside (scene 7) via the ChatPanel interior — the case-19
// grammar. Narration skipped (visual build only).
export const SCENES: SceneDef[] = [
	{name: "the-inbox", durationSec: 8, Component: TheInboxScene},
	{name: "the-desk-takes-shape", durationSec: 11, Component: TheDeskTakesShapeScene},
	{name: "wired-by-reference", durationSec: 7, Component: WiredByReferenceScene},
	{name: "armed", durationSec: 5, Component: ArmedScene},
	{name: "the-fire", durationSec: 8, Component: TheFireScene},
	{name: "the-fan", durationSec: 8, Component: TheFanScene},
	{name: "inside-one-instance", durationSec: 13, Component: InsideOneInstanceScene},
	{name: "the-records-land", durationSec: 10, Component: TheRecordsLandScene},
	{name: "the-desk-at-rest", durationSec: 10, Component: TheDeskAtRestScene},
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
