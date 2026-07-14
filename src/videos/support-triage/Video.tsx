import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {TheInboxScene} from "./scenes/TheInboxScene";
import {DeskTakesShapeScene} from "./scenes/DeskTakesShapeScene";
import {WiredByReferenceScene} from "./scenes/WiredByReferenceScene";
import {ArmedScene} from "./scenes/ArmedScene";
import {ThePullScene} from "./scenes/ThePullScene";
import {TheFanScene} from "./scenes/TheFanScene";
import {OneTicketScene} from "./scenes/OneTicketScene";
import {TheBatchScene} from "./scenes/TheBatchScene";
import {DeskAtRestScene} from "./scenes/DeskAtRestScene";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// support-triage v1 (script-v1.md) — the support-inbox triage desk: a Table
// holds the incoming tickets (ticket + subject), a Schedule fires every 15
// min, and a Parallel container fans one triage lane (Agent classifier →
// Table upsert) into one instance per ticket. ONE run spans scenes 5→8
// through three freeze-cuts (container live → fan live + tag resolved →
// lane done + row triaged); the money shot is the category/urgency columns
// filling in scramble order while the pressing tickets flag themselves.
// Scene 7 shows the agent's interior (ChatPanel) — the lesson is the
// classification. It classifies and records; it never replies.
export const SCENES: SceneDef[] = [
	{name: "the-inbox", durationSec: 8, Component: TheInboxScene},
	{name: "the-desk-takes-shape", durationSec: 11, Component: DeskTakesShapeScene},
	{name: "wired-by-reference", durationSec: 7, Component: WiredByReferenceScene},
	{name: "armed", durationSec: 5, Component: ArmedScene},
	{name: "the-pull", durationSec: 8, Component: ThePullScene},
	{name: "the-fan", durationSec: 8, Component: TheFanScene},
	{name: "one-ticket", durationSec: 14, Component: OneTicketScene},
	{name: "the-batch", durationSec: 10, Component: TheBatchScene},
	{name: "the-desk-at-rest", durationSec: 9, Component: DeskAtRestScene},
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
