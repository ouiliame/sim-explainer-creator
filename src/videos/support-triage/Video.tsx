import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {TheInboxScene} from "./scenes/TheInboxScene";
import {DeskTakesShapeScene} from "./scenes/DeskTakesShapeScene";
import {WiredByReferenceScene} from "./scenes/WiredByReferenceScene";
import {ArmedScene} from "./scenes/ArmedScene";
import {TheReadScene} from "./scenes/TheReadScene";
import {TheFanScene} from "./scenes/TheFanScene";
import {OneTicketScene} from "./scenes/OneTicketScene";
import {TheRecordsScene} from "./scenes/TheRecordsScene";
import {DeskAtRestScene} from "./scenes/DeskAtRestScene";
import {VO_TIMING} from "./vo-timing";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// support-triage v1 (script-v1.md) — the support-triage desk: a Table
// holds the incoming tickets (id + subject), a Schedule fires every 15
// minutes, a Table block (Query Rows) reads the open tickets, and a
// Parallel container fans one classifier lane (Agent → Table upsert) into
// one instance per ticket. ONE run spans scenes 5→8 through three
// freeze-cuts (container live → fan live + tag resolved → lane done + row
// recorded); scene 7 opens the Agent's chat interior (the classify
// decision); the money shot is the category/urgency columns filling in
// scramble order while the urgent tickets flag themselves. A triage/record
// workflow — it classifies and records, it never replies.
// Authored durations are the visual minimums; narration is SKIPPED for
// this build (visual test).
const BASE_SCENES: SceneDef[] = [
	{name: "the-inbox", durationSec: 8, Component: TheInboxScene},
	{name: "the-desk-takes-shape", durationSec: 12, Component: DeskTakesShapeScene},
	{name: "wired-by-reference", durationSec: 7, Component: WiredByReferenceScene},
	{name: "armed", durationSec: 5, Component: ArmedScene},
	{name: "the-read", durationSec: 9, Component: TheReadScene},
	{name: "the-fan", durationSec: 8, Component: TheFanScene},
	{name: "one-ticket", durationSec: 13, Component: OneTicketScene},
	{name: "the-records", durationSec: 10, Component: TheRecordsScene},
	{name: "the-desk-at-rest", durationSec: 10, Component: DeskAtRestScene},
];

export const SCENES: SceneDef[] = BASE_SCENES.map((s) => ({
	...s,
	durationSec: Math.max(s.durationSec, VO_TIMING[s.name] ?? 0),
}));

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
