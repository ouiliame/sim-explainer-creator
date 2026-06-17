// workflows-final-a — PARAMETRIC growth layout for the inspirational OUTRO.
//
// SEED = workflows-v3's exact end-state fan (Start ▶ Triage(Agent) ▶ {Slack ·
// Table} ▶ Response, the support-triage fan A→{B,C}→D) at v3's exact positions
// and scale, so frame 0 of the outro is pixel-identical to the body's last
// frame — a SEAMLESS seam. The outro then GROWS that workflow: a Condition
// splices in between Triage and the branches, the branch column widens to open
// new vertical lanes, a Loop container forms in the freed top space, and a
// Workflow + an enrich Agent fill the freed bottom space — every existing block
// SLIDING to make room. Everything fans back into a Compose agent and on into
// Response, which slides right.
//
// THE INVARIANTS (every frame):
//   1. Legal runnable left-to-right DAG — every edge leaves a RIGHT handle and
//      enters a LEFT handle; branches fan vertically off the Condition's branch
//      handles; arms fan back into a single left handle; the Loop container
//      holds its children. Temporary on-axis "bridge" edges carry the spine
//      BEFORE the structure they splice into appears and retract the moment the
//      real edges draw — the spine is never broken for a frame.
//   2. NO OVERLAPS — a block's destination space is OPENED first; only then is
//      the block revealed into it. The Loop is never overlapped: its top band
//      opens (loopBand mixer) and clears Slack BEFORE the Loop fades in.
//   3. CONSTRUCTION ONLY — no runs (no pulses, live rings, green-settle, grid
//      writes, blips). Blocks + edges draw in; that is all. (The only state
//      change is the inherited body run-residue fading OUT at the seam.)
//
// The camera always fits the bbox of revealed content (+margin) → one MONOTONE
// pull-back: opens framed on the compact seed, eases OUT as the system grows.

import {interpolate} from "remotion";
import {EASING} from "../../theme";
import {
	SIM_BLOCK_W,
	SIM_HANDLE_Y,
	SIM_BRANCH_HANDLE_OUT,
	simBlockHeight,
	simBlockItemCenterY,
} from "../../components/SimBlock";

const S = 1.5;
const HANDLE_OUT = 8 * S; // 12

export const BLOCK_W = SIM_BLOCK_W; // 375
export const AXIS_Y = 560; // == workflows-v3 layout AXIS_Y

// ── Block heights ────────────────────────────────────────────────────────────
export const START_H = simBlockHeight(1);
export const TRIAGE_H = simBlockHeight(3);
export const COND_H = simBlockHeight(3);
export const SLACK_H = simBlockHeight(2);
export const TBL_H = simBlockHeight(2);
export const WF_H = simBlockHeight(2);
export const ENRICH_H = simBlockHeight(1);
export const RESP_H = simBlockHeight(2);

// ── SEED columns (== workflows-v3) ───────────────────────────────────────────
const SEED_START_X = 220;
const SEED_TRIAGE_X = 780;
const SEED_BRANCH_X = 1340;
const SEED_RESP_X = 1900;
export const SEED_SLACK_Y = AXIS_Y - 200; // 360
export const SEED_TBL_Y = AXIS_Y + 200; // 760

// ── FINAL (grown) homes ──────────────────────────────────────────────────────
const START_X = SEED_START_X; // 220 (anchor)
const TRIAGE_X = 760;
const COND_X = 1320;
const ARM_X = 2020; // branch arms' left column
const ARM_GAP = BLOCK_W + 260; // Cond→arm horizontal gap at the spine spread

// Loop container geometry (holds inner Agent ▶ Cond ▶ Table).
const LOOP_HEADER_H = 40 * S + 1;
const LOOP_BODY_PAD = 26;
const LOOP_PILL_W = 84;
const LOOP_PILL_GAP = 48;
const LOOP_INNER_PITCH = BLOCK_W + 44;
export const LOOP_W =
	LOOP_BODY_PAD + LOOP_PILL_W + LOOP_PILL_GAP + LOOP_INNER_PITCH + BLOCK_W + LOOP_BODY_PAD;
const LOOP_INNER_MAX_H = Math.max(simBlockHeight(1), simBlockHeight(2));
export const LOOP_H = LOOP_HEADER_H + LOOP_BODY_PAD + LOOP_INNER_MAX_H + LOOP_BODY_PAD;

const COMPOSE_X = ARM_X + LOOP_W + 360; // fan-in agent, right of the converge column
const RESP_X_FINAL = COMPOSE_X + 560; // Response, far right

// Vertical lanes (final) — FIVE arms fanning from the Condition, each its OWN
// lane (no stacking), splayed symmetrically about the axis: Loop (top, its own
// band) · Slack · Table (on axis) · Workflow · Enrich (bottom). Lane pitch is
// set so the Loop's tall container clears its neighbours and every fan / fan-in
// edge reads as a clean smooth-step (no near-vertical drops).
const LANE_PITCH = 360;
const LOOP_Y_F = AXIS_Y - 2 * LANE_PITCH; // -160 (top band)
const SLACK_Y_F = AXIS_Y - LANE_PITCH; // 200
const TBL_Y_F = AXIS_Y; // 560 (on axis)
const WF_Y_F = AXIS_Y + LANE_PITCH; // 920
const ENRICH_Y_F = AXIS_Y + 2 * LANE_PITCH; // 1280

// ── Edge helper ──────────────────────────────────────────────────────────────
export type Edge = {x1: number; y1: number; x2: number; y2: number};
const edgeRL = (rightX: number, ry: number, leftX: number, ly: number): Edge => ({
	x1: rightX + HANDLE_OUT,
	y1: ry,
	x2: leftX - HANDLE_OUT,
	y2: ly,
});

const lerp = (a: number, b: number, m: number) => a + (b - a) * m;
const ease = (t: number, t0: number, t1: number, e = EASING.inOut) =>
	interpolate(t, [t0, t1], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e});
const ramp = (t: number, t0: number, t1: number, e?: (n: number) => number) =>
	interpolate(t, [t0, t1], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e});

// ── Wave timing (seconds) ────────────────────────────────────────────────────
export const T = {
	// (0) seam release: inherit v3 scene-5's exit, fade the run-residue out, ease
	// the camera from CAM_RUN to the bbox-fit home (the seed fills the frame).
	releaseInspector: [0.3, 1.3],
	releaseGreen: [0.2, 1.0],
	releaseTags: [0.5, 1.3],
	camHome: [0.4, 2.4],

	// (1) Condition splices between Triage and the {Slack,Table} fan.
	spread1: [3.0, 5.4], // branch column slides right → opens the gap
	condDrop: [4.2, 5.0], // Condition fades + settles into the gap
	splice1: [5.0, 5.9], // seed Triage▶branch bridges retract ⇄ Triage▶Cond + Cond▶branch draw

	// (2) lanes splay open + spine eases to final homes; Compose appears as the
	// new convergence hub; the seed converge bridges retract as it wires up.
	spread2: [6.2, 12.0],
	composeIn: [8.4, 9.3],
	composeBridgeRetract: [9.3, 10.0], // seed {Slack,Table}▶Resp retract once Compose path is live
	eSlackCompose: [9.0, 9.8],
	eTableCompose: [9.0, 9.8],
	eComposeResp: [9.6, 10.4],

	// (2a) Loop forms in the freed TOP band (band opens first, then the Loop).
	loopBandOpen: [6.4, 9.0],
	loopIn: [9.6, 10.5],
	eCondLoop: [10.3, 11.1],
	loopAgentIn: [10.7, 11.4],
	eLoopPillAgent: [11.1, 11.8],
	loopCondIn: [11.6, 12.3],
	eLoopAgentCond: [12.0, 12.7],
	loopTableIn: [12.5, 13.2],
	eLoopCondTable: [12.9, 13.6],
	eLoopCompose: [13.4, 14.2],

	// (3) the bottom band fills: Workflow (subworkflow) above an enrich Agent.
	wfIn: [14.4, 15.2],
	eCondWf: [14.9, 15.7],
	eWfCompose: [15.3, 16.1],
	enrichIn: [16.0, 16.8],
	eCondEnrich: [16.4, 17.2],
	eEnrichCompose: [16.9, 17.7],

	// settle + hold for the closing line.
	finalCam: [18.4, 20.4],
} as const;

// Condition fans to FOUR arms via its 3 branch handles:
//   handle 0 (If)      → Loop  + Slack   (top band + upper arm)
//   handle 1 (Else if) → Table            (middle, on axis)
//   handle 2 (Else)    → Workflow + Enrich (bottom band)
const condBranchHandleY = (condTop: number, k: 0 | 1 | 2) =>
	condTop + simBlockItemCenterY([1, 1, 1], k);

export type Block = {x: number; axisY: number; op: number};
export type LoopBlock = Block & {
	w: number;
	h: number;
	top: number;
	pillX: number;
	pillY: number;
	innerAxisY: number;
};
export type EdgeDraw = Edge & {p: number; op: number};

export type GrowState = {
	cam: {px: number; py: number; s: number};
	inspectorIn: number;
	green: number;
	tagResolve: number;
	start: Block;
	triage: Block;
	cond: Block;
	slack: Block;
	table: Block;
	compose: Block;
	resp: Block;
	loop: LoopBlock;
	loopAgent: Block;
	loopCond: Block;
	loopTable: Block;
	wf: Block;
	enrich: Block;
	edges: EdgeDraw[];
};

export const growLayout = (t: number): GrowState => {
	const m1 = ease(t, T.spread1[0], T.spread1[1]); // seed → condition-spaced
	const m2 = ease(t, T.spread2[0], T.spread2[1]); // → final splayed homes

	// ── X positions ────────────────────────────────────────────────────────────
	const startX = START_X;
	const triageX = lerp(SEED_TRIAGE_X, TRIAGE_X, m2);
	const condX = lerp(SEED_BRANCH_X, COND_X, m1); // drops into the freed gap
	// Loop's left column: seed 1340 → right of Condition (m1) → final arm column (m2).
	const armM1 = lerp(SEED_BRANCH_X, COND_X + ARM_GAP, m1);
	const armX = lerp(armM1, ARM_X, m2);
	// The single-block arms (Slack/Table/Workflow/Enrich) are RIGHT-ALIGNED with the
	// Loop's right edge, so every arm's right handle sits on one clean converge
	// column → short parallel fan-in edges to Compose (no big detour box).
	const ARM_RIGHT = ARM_X + LOOP_W; // final converge column (all arms' right edge)
	const singleArmM1 = lerp(SEED_BRANCH_X, COND_X + ARM_GAP, m1);
	const singleArmX = lerp(singleArmM1, ARM_RIGHT - BLOCK_W, m2);
	// Compose: seed Response slot → spine spread → final hub column (right of converge).
	const composeM1 = lerp(SEED_RESP_X, COND_X + ARM_GAP + (BLOCK_W + 240), m1);
	const composeX = lerp(composeM1, COMPOSE_X, m2);
	// Response: seed 1900 → slides right with m1 → final far-right.
	const respM1 = lerp(SEED_RESP_X, SEED_RESP_X + 620, m1);
	const respX = lerp(respM1, RESP_X_FINAL, m2);

	const condDrop = ramp(t, T.condDrop[0], T.condDrop[1], EASING.out);
	const condAxisY = AXIS_Y + lerp(-70, 0, condDrop);

	// ── Y lanes ─────────────────────────────────────────────────────────────────
	const slackY = lerp(SEED_SLACK_Y, SLACK_Y_F, m2);
	const tableY = lerp(SEED_TBL_Y, TBL_Y_F, m2);
	const wfY = lerp(AXIS_Y, WF_Y_F, m2);
	const enrichY = lerp(AXIS_Y, ENRICH_Y_F, m2);
	// The Loop's band opens UP from the Slack lane on its own mixer (clears Slack
	// fully before the Loop fades in).
	const loopBand = ease(t, T.loopBandOpen[0], T.loopBandOpen[1]);
	const loopLaneY = lerp(SLACK_Y_F, LOOP_Y_F, loopBand);

	const loopTop = loopLaneY - LOOP_H / 2;
	const loopInnerAxisY = loopTop + LOOP_HEADER_H + LOOP_BODY_PAD + SIM_HANDLE_Y; // block TOP at content top → container always fits
	const loopPillX = armX + LOOP_BODY_PAD;
	const loopAgentX = loopPillX + LOOP_PILL_W + LOOP_PILL_GAP;
	const loopCondX = loopAgentX + LOOP_INNER_PITCH;
	const loopTableX = loopAgentX + LOOP_INNER_PITCH;

	// ── Opacities ───────────────────────────────────────────────────────────────
	const op = (w: readonly [number, number]) => ramp(t, w[0], w[1], EASING.out);
	const condOp = op(T.condDrop);
	const composeOp = op(T.composeIn);
	const loopOp = op(T.loopIn);
	const loopAgentOp = op(T.loopAgentIn);
	const loopCondOp = 0 * op(T.loopCondIn);
	const loopTableOp = op(T.loopTableIn);
	const wfOp = op(T.wfIn);
	const enrichOp = op(T.enrichIn);

	// ── Seam-release state (run-residue fades out) ──────────────────────────────
	const inspectorIn = 1 - ramp(t, T.releaseInspector[0], T.releaseInspector[1]);
	const green = 1 - ramp(t, T.releaseGreen[0], T.releaseGreen[1]);
	const tagResolve = 1 - ramp(t, T.releaseTags[0], T.releaseTags[1]);

	// ── Edges ────────────────────────────────────────────────────────────────────
	const ed = (e: Edge, p: number, opE: number): EdgeDraw => ({...e, p, op: opE});
	const spliceM = ramp(t, T.splice1[0], T.splice1[1]);

	// Start ▶ Triage (always on axis).
	const eStartTriage = ed(edgeRL(startX + BLOCK_W, AXIS_Y, triageX, AXIS_Y), 1, 1);

	// SEED Triage ▶ {Slack, Table} fan (present from frame 0). These carry the
	// spine until the Condition splices in, then RETRACT as the real edges draw.
	const eTriageSlackSeed = ed(edgeRL(triageX + BLOCK_W, AXIS_Y, armX, slackY), 1, 1 - spliceM);
	const eTriageTableSeed = ed(edgeRL(triageX + BLOCK_W, AXIS_Y, armX, tableY), 1, 1 - spliceM);

	// Triage ▶ Condition (new spine edge, draws during the splice).
	const eTriageCond = ed(
		edgeRL(triageX + BLOCK_W, AXIS_Y, condX, condAxisY),
		spliceM,
		t >= T.splice1[0] ? 1 : 0,
	);

	// Condition branch fan → arms (right branch handle → arm left handle).
	const condTop = condAxisY - SIM_HANDLE_Y;
	const bhY = (k: 0 | 1 | 2) => condBranchHandleY(condTop, k);
	const condRight = condX + BLOCK_W;
	// Branch fan: a single-block arm targets the single-arm column, the Loop targets
	// its own (left) column.
	const branchEdge = (k: 0 | 1 | 2, targetLeftX: number, targetY: number, p: number, show: boolean): EdgeDraw =>
		ed(
			{x1: condRight + SIM_BRANCH_HANDLE_OUT, y1: bhY(k), x2: targetLeftX - HANDLE_OUT, y2: targetY},
			p,
			show ? 1 : 0,
		);

	// Slack / Table re-anchor onto the Condition as the splice completes.
	const eCondSlack = branchEdge(0, singleArmX, slackY, spliceM, t >= T.splice1[0]);
	const eCondTable = branchEdge(1, singleArmX, tableY, spliceM, t >= T.splice1[0]);
	const eCondLoop = branchEdge(0, armX, loopLaneY, ramp(t, T.eCondLoop[0], T.eCondLoop[1]), t >= T.eCondLoop[0]);
	const eCondWf = branchEdge(2, singleArmX, wfY, ramp(t, T.eCondWf[0], T.eCondWf[1]), t >= T.eCondWf[0]);
	const eCondEnrich = branchEdge(2, singleArmX, enrichY, ramp(t, T.eCondEnrich[0], T.eCondEnrich[1]), t >= T.eCondEnrich[0]);

	// SEED converge {Slack, Table} ▶ Response (present from frame 0). Retract once
	// Compose's converge path is wired (no broken spine in between).
	const convRetract = ramp(t, T.composeBridgeRetract[0], T.composeBridgeRetract[1]);
	const eSlackRespSeed = ed(edgeRL(singleArmX + BLOCK_W, slackY, respX, AXIS_Y), 1, 1 - convRetract);
	const eTableRespSeed = ed(edgeRL(singleArmX + BLOCK_W, tableY, respX, AXIS_Y), 1, 1 - convRetract);

	// Arms ▶ Compose (fan-in to the new convergence agent). Single arms leave the
	// shared converge column (singleArmX + BLOCK_W == ARM_RIGHT at the final home);
	// the Loop leaves its own right edge (armX + LOOP_W == ARM_RIGHT too).
	const eSlackCompose = ed(
		edgeRL(singleArmX + BLOCK_W, slackY, composeX, AXIS_Y),
		ramp(t, T.eSlackCompose[0], T.eSlackCompose[1]),
		t >= T.eSlackCompose[0] ? 1 : 0,
	);
	const eTableCompose = ed(
		edgeRL(singleArmX + BLOCK_W, tableY, composeX, AXIS_Y),
		ramp(t, T.eTableCompose[0], T.eTableCompose[1]),
		t >= T.eTableCompose[0] ? 1 : 0,
	);
	const eLoopCompose = ed(
		edgeRL(armX + LOOP_W, loopLaneY, composeX, AXIS_Y),
		ramp(t, T.eLoopCompose[0], T.eLoopCompose[1]),
		t >= T.eLoopCompose[0] ? 1 : 0,
	);
	const eWfCompose = ed(
		edgeRL(singleArmX + BLOCK_W, wfY, composeX, AXIS_Y),
		ramp(t, T.eWfCompose[0], T.eWfCompose[1]),
		t >= T.eWfCompose[0] ? 1 : 0,
	);
	const eEnrichCompose = ed(
		edgeRL(singleArmX + BLOCK_W, enrichY, composeX, AXIS_Y),
		ramp(t, T.eEnrichCompose[0], T.eEnrichCompose[1]),
		t >= T.eEnrichCompose[0] ? 1 : 0,
	);

	// Compose ▶ Response (spine completes far right).
	const eComposeResp = ed(
		edgeRL(composeX + BLOCK_W, AXIS_Y, respX, AXIS_Y),
		ramp(t, T.eComposeResp[0], T.eComposeResp[1]),
		t >= T.eComposeResp[0] ? 1 : 0,
	);

	// Loop inner edges (pill → Agent → Cond → Table).
	const innerAxis = loopInnerAxisY;
	const eLoopPillAgent = ed(
		edgeRL(loopPillX + LOOP_PILL_W, innerAxis, loopAgentX, innerAxis),
		ramp(t, T.eLoopPillAgent[0], T.eLoopPillAgent[1]),
		t >= T.eLoopPillAgent[0] ? 1 : 0,
	);
	const eLoopAgentCond = ed(
		edgeRL(loopAgentX + BLOCK_W, innerAxis, loopTableX, innerAxis), // Agent ▶ Table (no inner Condition)
		ramp(t, T.eLoopAgentCond[0], T.eLoopAgentCond[1]),
		t >= T.eLoopAgentCond[0] ? 1 : 0,
	);
	const innerCondTop = innerAxis - SIM_HANDLE_Y;
	const eLoopCondTable = ed(
		{
			x1: loopCondX + BLOCK_W + SIM_BRANCH_HANDLE_OUT,
			y1: innerCondTop + simBlockItemCenterY([1], 0),
			x2: loopTableX - HANDLE_OUT,
			y2: innerAxis,
		},
		ramp(t, T.eLoopCondTable[0], T.eLoopCondTable[1]),
		0, // inner Condition removed → dead edge
	);

	const edges = [
		eStartTriage,
		eTriageSlackSeed,
		eTriageTableSeed,
		eTriageCond,
		eCondSlack,
		eCondTable,
		eCondLoop,
		eCondWf,
		eCondEnrich,
		eSlackRespSeed,
		eTableRespSeed,
		eSlackCompose,
		eTableCompose,
		eLoopCompose,
		eWfCompose,
		eEnrichCompose,
		eComposeResp,
		eLoopPillAgent,
		eLoopAgentCond,
		eLoopCondTable,
	];

	const cam = fitCam(t, {startX, respX, slackY, tableY, loopTop, enrichY, m2, loopOp, wfOp, enrichOp});

	return {
		cam,
		inspectorIn,
		green,
		tagResolve,
		start: {x: startX, axisY: AXIS_Y, op: 1},
		triage: {x: triageX, axisY: AXIS_Y, op: 1},
		cond: {x: condX, axisY: condAxisY, op: condOp},
		slack: {x: singleArmX, axisY: slackY, op: 1},
		table: {x: singleArmX, axisY: tableY, op: 1},
		compose: {x: composeX, axisY: AXIS_Y, op: composeOp},
		resp: {x: respX, axisY: AXIS_Y, op: 1},
		loop: {
			x: armX,
			axisY: loopLaneY,
			op: loopOp,
			w: LOOP_W,
			h: LOOP_H,
			top: loopTop,
			pillX: loopPillX,
			pillY: loopInnerAxisY,
			innerAxisY: loopInnerAxisY,
		},
		loopAgent: {x: loopAgentX, axisY: loopInnerAxisY, op: loopAgentOp},
		loopCond: {x: loopCondX, axisY: loopInnerAxisY, op: loopCondOp},
		loopTable: {x: loopTableX, axisY: loopInnerAxisY, op: loopTableOp},
		wf: {x: singleArmX, axisY: wfY, op: wfOp},
		enrich: {x: singleArmX, axisY: enrichY, op: enrichOp},
		edges,
	};
};

// ── Camera fit ────────────────────────────────────────────────────────────────
type FitArgs = {
	startX: number;
	respX: number;
	slackY: number;
	tableY: number;
	loopTop: number;
	enrichY: number;
	m2: number;
	loopOp: number;
	wfOp: number;
	enrichOp: number;
};

// CAM_RUN — the body scene-5 exit framing the outro inherits at frame 0.
const CAM_RUN = {px: 1247.5, py: AXIS_Y + 340, s: 0.74};

const fitCam = (t: number, a: FitArgs) => {
	const left = a.startX - 40;
	const right = a.respX + BLOCK_W + 40;

	const armsShowing = Math.max(a.loopOp, a.wfOp, a.enrichOp);
	let top = a.slackY - SLACK_H / 2 - 50;
	let bot = a.tableY + TBL_H / 2 + 50;
	if (a.m2 > 0.001 || armsShowing > 0.001) {
		const fullTop = a.loopTop - 50;
		const fullBot = a.enrichY + ENRICH_H + 60;
		top = lerp(top, fullTop, a.m2);
		bot = lerp(bot, fullBot, a.m2);
	}

	const cx = (left + right) / 2;
	const cy = (top + bot) / 2;
	const MX = 200;
	const MY = 170;
	const sFit = Math.min((1920 - MX) / (right - left), (1080 - MY) / (bot - top));

	const homeMix = ease(t, T.camHome[0], T.camHome[1]);
	const back = interpolate(t, T.finalCam, [1, 0.95], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: EASING.inOut,
	});

	const fit = {px: cx, py: cy, s: sFit * back};
	return {
		px: lerp(CAM_RUN.px, fit.px, homeMix),
		py: lerp(CAM_RUN.py, fit.py, homeMix),
		s: lerp(CAM_RUN.s, fit.s, homeMix),
	};
};

/** Stage point P → viewport (1920×1080) translate at scale s. */
export const cameraTo = (px: number, py: number, s: number) => ({
	tx: 960 - px * s,
	ty: 540 - py * s,
});

export const STAGE_W = RESP_X_FINAL + BLOCK_W + 600;
export const STAGE_H = 2400;
