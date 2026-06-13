import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {COLORS, seconds} from "../../theme";
import {TheInboxScene} from "./scenes/TheInboxScene";
import {DeskTakesShapeScene} from "./scenes/DeskTakesShapeScene";
import {WiredByReferenceScene} from "./scenes/WiredByReferenceScene";
import {ArmedScene} from "./scenes/ArmedScene";
import {TheReadScene} from "./scenes/TheReadScene";
import {TheFanScene} from "./scenes/TheFanScene";
import {OneClassifierScene} from "./scenes/OneClassifierScene";
import {TheClassificationsScene} from "./scenes/TheClassificationsScene";
import {DeskAtRestScene} from "./scenes/DeskAtRestScene";

type SceneDef = {name: string; durationSec: number; Component: React.FC};

// support-triage v1 (script-v1.md) — the support-inbox triage desk: a
// Table holds the inbox (ticket + customer), a Schedule fires every hour,
// a Table block reads the open tickets (Query Rows), and a Parallel
// container fans one classify lane (Agent → Table upsert) into one
// instance per ticket. ONE run spans scenes 5→8 through freeze-cuts
// (container live → fan live + tag resolved → one classifier's chat
// interior → row classified); the money shot is the category/urgency
// columns filling in scramble order while the urgent tickets flag
// themselves. It triages and records — it never replies. Narration is out
// of scope for this build (visual-only).
export const SCENES: SceneDef[] = [
	{name: "the-inbox", durationSec: 8, Component: TheInboxScene},
	{name: "the-desk-takes-shape", durationSec: 12, Component: DeskTakesShapeScene},
	{name: "wired-by-reference", durationSec: 7, Component: WiredByReferenceScene},
	{name: "armed", durationSec: 5, Component: ArmedScene},
	{name: "the-read", durationSec: 9, Component: TheReadScene},
	{name: "the-fan", durationSec: 8, Component: TheFanScene},
	{name: "one-classifier", durationSec: 14, Component: OneClassifierScene},
	{name: "the-classifications", durationSec: 10, Component: TheClassificationsScene},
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
