import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {TheInboxScene} from "./scenes/TheInboxScene";
import {TheDeskTakesShapeScene} from "./scenes/TheDeskTakesShapeScene";
import {WiredByReferenceScene} from "./scenes/WiredByReferenceScene";
import {ArmedScene} from "./scenes/ArmedScene";
import {TheQueryScene} from "./scenes/TheQueryScene";
import {TheFanScene} from "./scenes/TheFanScene";
import {OneTicketScene} from "./scenes/OneTicketScene";
import {TheRecordsScene} from "./scenes/TheRecordsScene";
import {TheDeskAtRestScene} from "./scenes/TheDeskAtRestScene";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// support-triage v1 (script-v1.md) — the support-triage desk: an inbox of
// incoming tickets (SimTable) over a triage workflow. Schedule fires → the
// Inbox Table's Query Rows pulls the new tickets → a Parallel container
// fans one classifier lane (an Agent → a Table upsert) into one instance
// per ticket → the agent's category + urgency land in the inbox's empty
// columns. ONE run spans scenes 5→8 through three freeze-cuts (container
// live → fan live + tag resolved → followed row filled). It classifies and
// records; it does not send replies. Narration SKIPPED for this build —
// authored durations stand as the final timing.
export const SCENES: SceneDef[] = [
	{name: "the-inbox", durationSec: 8, Component: TheInboxScene},
	{name: "the-desk-takes-shape", durationSec: 12, Component: TheDeskTakesShapeScene},
	{name: "wired-by-reference", durationSec: 7, Component: WiredByReferenceScene},
	{name: "armed", durationSec: 5, Component: ArmedScene},
	{name: "the-query", durationSec: 9, Component: TheQueryScene},
	{name: "the-fan", durationSec: 8, Component: TheFanScene},
	{name: "one-ticket", durationSec: 12, Component: OneTicketScene},
	{name: "the-records", durationSec: 10, Component: TheRecordsScene},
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
