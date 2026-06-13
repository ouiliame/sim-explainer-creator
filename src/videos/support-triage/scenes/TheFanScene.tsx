import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {CAM_ALL, CAM_CONT} from "../layout";
import {Stage, camMix, pulseWindow, ramp, type LaneState} from "./_rig";
import {cameraEase, traverse, tagGlow, tagResolve} from "../../../motion/timing";

// Scene 6 — the-fan [freeze-cut continuation + runtime fan]. Opens inside
// the held moment (container live). The camera eases onto the container;
// the single lane fans five wide AT RUNTIME (four compact instances
// separate out above and below the followed lane); the inner Start pill
// blips ONCE; five pulses leave together; all five Classify blocks go live
// AT THE SAME MOMENT, and in the followed lane <parallel.currentItem>
// resolves to its ticket.
// Exit (freeze-cut): fan 1, five Classify live, tag resolved, container
// live, pill swap 1, CAM_CONT.
export const TheFanScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;

	const cam = camMix(CAM_ALL, CAM_CONT, cameraEase(t, 0.4, 1.3));
	const fan = ramp(t, 2.2, 3.6, EASING.inOut);

	const pillBlip = pulseWindow(t, 4.2, 4.45, 4.75, 5.05);
	const pulses = traverse(t, 4.4);

	// One clock for all five — the synchrony IS the scene.
	const clsLive = t >= 5.1;
	const tGlow = tagGlow(t, 5.8, 7.1);
	const tResolve = tagResolve(t, 6.3);

	const lane = (): LaneState => ({
		cls: {highlighted: clsLive},
		pulseIn: pulses,
	});

	return (
		<Stage
			cam={cam}
			fan={fan}
			pillBlip={pillBlip}
			cont={{highlighted: true}}
			pill={{reveal: 1, swap: 1}}
			laneTag={{glow: tGlow, resolve: tResolve}}
			lanes={{0: lane(), 1: lane(), 2: lane(), 3: lane(), 4: lane()}}
		/>
	);
};
