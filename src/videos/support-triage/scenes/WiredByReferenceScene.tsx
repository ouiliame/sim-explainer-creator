import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {CAM_ALL} from "../layout";
import {Stage, TriageConfigCard, pulseWindow, ramp} from "./_rig";

// Scene 3 — wired-by-reference [zoom-aside]. The container takes the blue
// editing ring; the world dims to 0.35 (the container + lane stay lit). The
// editor card slides in: Parallel Type | Parallel Each, Parallel Items |
// <tickets.rows> — the tag glows. Everything reverts before the cut.
// Exit: chain assembled idle (card gone, ring released), CAM_ALL.
export const WiredByReferenceScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const dim = pulseWindow(t, 0.4, 0.9, 5.8, 6.3);
	const editing = t >= 0.5 && t < 6.0;

	const cardIn = pulseWindow(t, 0.8, 1.4, 5.2, 5.8);
	const slide = 1 - ramp(t, 0.8, 1.4);
	const itemsGlow = pulseWindow(t, 2.2, 2.8, 4.4, 5.0);

	return (
		<>
			<Stage
				cam={CAM_ALL}
				tableIn={1 - 0.65 * dim}
				sched={{dim}}
				tickets={{dim}}
				cont={{highlighted: editing}}
				edge1={{opacity: 1 - 0.65 * dim}}
				edge2={{opacity: 1 - 0.65 * dim}}
				lanes={{2: {}}}
			/>
			<TriageConfigCard opacity={cardIn} slide={slide} itemsGlow={itemsGlow} />
		</>
	);
};
