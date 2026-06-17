import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {EASING} from "../../../theme";
import {cellTint} from "../../../motion/timing";
import {CAM_ALL, CAM_FAN, camMix} from "../layout";
import {ramp, Stage} from "./_rig";

// Scene 4 — execution flows: the fan A→{B,C}→D. Opening on scene 3's frozen
// state (live Agent, <agent.category> resolved everywhere), two pulses leave the
// Agent TOGETHER down both fan edges; Slack and Table go live on the same frame
// (one clock = structural synchrony). The Table writes a row into the grid below
// (output-green cellTint inside the cell, decaying to residue). Both branches
// then pulse into Response; the chain settles green in causal order.
export const TheFanScene: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;

	// Carry the frozen state from scene 3.
	const inputMix = 1;
	const categoryResolve = 1;

	// Ease from the home framing (scene 3 exit) down to include the grid band.
	const cam = camMix(CAM_ALL, CAM_FAN, ramp(t, 0.3, 1.6, EASING.inOut));

	// The grid surface fades up early (so the write is visible).
	const gridIn = ramp(t, 0.4, 1.4);

	// Both fan pulses leave together at 1.6s.
	const fanFire = 1.6;
	const pAgentSlack = ramp(t, fanFire, fanFire + 0.7);
	const pAgentTable = ramp(t, fanFire, fanFire + 0.7);
	// Both branches go live as the pulses land (same frame).
	const branchLive = t >= 2.3 && t < 5.2;

	// The Table writes a row mid-live.
	const writeStart = 2.9;
	const writeMix = ramp(t, writeStart, writeStart + 0.5);
	const writeTint = cellTint(t, writeStart); // pulse green, decay to residue

	// Both branches converge into Response together.
	const convFire = 4.2;
	const pSlackResp = ramp(t, convFire, convFire + 0.7);
	const pTableResp = ramp(t, convFire, convFire + 0.7);
	const respLive = t >= 4.9 && t < 6.4;

	// Settle green in causal order.
	const startOk = t >= 5.6;
	const agentOk = t >= 5.9;
	const slackOk = t >= 6.2;
	const tableOk = t >= 6.2;
	const respOk = t >= 6.5;

	return (
		<Stage
			cam={cam}
			start={{state: startOk ? "ok" : "none"}}
			agent={{highlighted: t < 5.2, state: agentOk ? "ok" : "none"}}
			slack={{highlighted: branchLive, state: slackOk ? "ok" : "none"}}
			table={{highlighted: branchLive, state: tableOk ? "ok" : "none"}}
			resp={{highlighted: respLive, state: respOk ? "ok" : "none"}}
			inputMix={inputMix}
			categoryResolve={categoryResolve}
			pAgentSlack={pAgentSlack}
			pAgentTable={pAgentTable}
			pSlackResp={pSlackResp}
			pTableResp={pTableResp}
			gridIn={gridIn}
			writeMix={writeMix}
			writeTint={writeTint}
		/>
	);
};
