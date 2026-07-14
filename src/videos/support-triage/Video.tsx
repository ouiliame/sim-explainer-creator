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
import {TheRestScene} from "./scenes/TheRestScene";
import {DeskAtRestScene} from "./scenes/DeskAtRestScene";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// support-triage v1 (script-v1.md) — a support-inbox triage desk: a Table
// holds the inbox (ticket + channel), a Schedule fires hourly, the Inbox
// Table block re-reads the open tickets, and a Parallel container fans
// one triage lane (Agent Classifier → Table upsert) into one instance per
// ticket. ONE run spans scenes 5→8 through three freeze-cuts (container
// live → fan live + tag resolved → one ticket classified in the agent's
// chat + its row filled); the money shot is the category/urgency columns
// filling in scramble order. It classifies and records — it never replies.
// Narration is out of scope for this build (visual build only).
export const SCENES: SceneDef[] = [
	{name: "the-inbox", durationSec: 8, Component: TheInboxScene},
	{name: "the-desk-takes-shape", durationSec: 12, Component: DeskTakesShapeScene},
	{name: "wired-by-reference", durationSec: 7, Component: WiredByReferenceScene},
	{name: "armed", durationSec: 5, Component: ArmedScene},
	{name: "the-read", durationSec: 9, Component: TheReadScene},
	{name: "the-fan", durationSec: 8, Component: TheFanScene},
	{name: "one-ticket", durationSec: 13, Component: OneTicketScene},
	{name: "the-rest", durationSec: 10, Component: TheRestScene},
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
