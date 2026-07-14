import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {TheInboxScene} from "./scenes/TheInboxScene";
import {DeskTakesShapeScene} from "./scenes/DeskTakesShapeScene";
import {WiredByReferenceScene} from "./scenes/WiredByReferenceScene";
import {ArmedScene} from "./scenes/ArmedScene";
import {TheQueryScene} from "./scenes/TheQueryScene";
import {TheFanScene} from "./scenes/TheFanScene";
import {OneTicketScene} from "./scenes/OneTicketScene";
import {TheDeskClearsScene} from "./scenes/TheDeskClearsScene";
import {DeskAtRestScene} from "./scenes/DeskAtRestScene";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// support-triage v1 (script-v1.md) — the support-inbox triage desk: a Table
// holds the incoming tickets (ticket + status `new`), a Schedule fires
// hourly, an Inbox Table block queries the new tickets, and a Parallel
// container fans one triage lane (Agent classify → Table upsert) into one
// instance per ticket. ONE run spans scenes 5→8 through three freeze-cuts
// (container live → fan live + tag resolved → lane done + row classified);
// the money shot is the category/urgency columns filling in scramble order
// while the urgent tickets flag themselves. Narration out of scope (visual
// build); durations are the authored visual minimums.
export const SCENES: SceneDef[] = [
	{name: "the-inbox", durationSec: 8, Component: TheInboxScene},
	{name: "the-desk-takes-shape", durationSec: 12, Component: DeskTakesShapeScene},
	{name: "wired-by-reference", durationSec: 7, Component: WiredByReferenceScene},
	{name: "armed", durationSec: 5, Component: ArmedScene},
	{name: "the-query", durationSec: 9, Component: TheQueryScene},
	{name: "the-fan", durationSec: 8, Component: TheFanScene},
	{name: "one-ticket", durationSec: 13, Component: OneTicketScene},
	{name: "the-desk-clears", durationSec: 10, Component: TheDeskClearsScene},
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
