// grow-c — PARAMETRIC growth layout for the "growing workflow" outro.
//
// The diagnosis the build fixes: the prior outro pinned every block at its
// amb3 home for the whole shot, so the seed chain (Start ▶ Triage ▶ Response,
// where Response lives at x≈4009) was a tiny island in a dead-wide frame and
// the camera could never zoom IN. Here positions are FUNCTIONS of time: at
// t=0 the seed is COMPACT and adjacent, the camera fills the frame with it,
// and as each primitive is inserted the existing blocks SLIDE apart to open a
// gap the newcomer drops into — "the workflow keeps making room for more."
//
// The final resting homes are the amb3 full-system geometry (re-derived from
// SimBlock metrics so a still at the end is snug). Every position eases from a
// compact seed value to its amb3 home along the wave it belongs to. The camera
// always fits the bbox of whatever is currently revealed (+margin), so the
// graph fills the frame at every instant and the zoom is one monotone pull-back.

import {
	SIM_BLOCK_W,
	SIM_HANDLE_Y,
	SIM_BRANCH_HANDLE_OUT,
	simBlockHeight,
	simBlockItemCenterY,
} from "../../components/SimBlock";
import {interpolate} from "remotion";
import {EASING} from "../../theme";

const S = 1.5;
const HANDLE_OUT = 8 * S; // 12

export const BLOCK_W = SIM_BLOCK_W; // 375

// ── Block heights (from row counts) ──────────────────────────────────────────
export const START_H = simBlockHeight(1);
export const TRIAGE_H = simBlockHeight(3);
export const COND_H = simBlockHeight(3);
export const COMPOSE_H = simBlockHeight(2);
export const RESP_H = simBlockHeight(2);
export const WF_H = simBlockHeight(2);
export const ENRICH_H = simBlockHeight(1);

// ── The amb3 full-system homes (final resting state) ─────────────────────────
export const AXIS_Y = 760;

const COL_PITCH = 540;
const START_X = 200;
const TRIAGE_X = START_X + COL_PITCH; // 740
const COND_X = TRIAGE_X + COL_PITCH; // 1280
const ARM_X = COND_X + 600; // 1880

// Loop container geometry (holds inner Agent ▶ Cond ▶ Table).
const LOOP_HEADER_H = 40 * S + 1;
const LOOP_BODY_PAD = 26;
const LOOP_PILL_W = 84;
const LOOP_PILL_GAP = 48;
const LOOP_INNER_PITCH = BLOCK_W + 40; // 415
export const LOOP_W =
	LOOP_BODY_PAD + LOOP_PILL_W + LOOP_PILL_GAP + 2 * LOOP_INNER_PITCH + BLOCK_W + LOOP_BODY_PAD;
const LOOP_INNER_AGENT_H = simBlockHeight(1);
const LOOP_INNER_COND_H = simBlockHeight(1);
const LOOP_INNER_TABLE_H = simBlockHeight(2);
const LOOP_INNER_MAX_H = Math.max(LOOP_INNER_AGENT_H, LOOP_INNER_COND_H, LOOP_INNER_TABLE_H);
export const LOOP_H = LOOP_HEADER_H + LOOP_BODY_PAD + LOOP_INNER_MAX_H + LOOP_BODY_PAD;

const COMPOSE_X = ARM_X + LOOP_W + 200; // right of the Loop's right edge
const RESP_X = COMPOSE_X + COL_PITCH;

const ARM_SPREAD = 430;
const LOOP_LANE_Y = AXIS_Y - ARM_SPREAD; // top arm
const WF_LANE_Y = AXIS_Y; // middle arm (on axis)
const ENRICH_LANE_Y = AXIS_Y + ARM_SPREAD; // bottom arm

const ENRICH_A_Y = ENRICH_LANE_Y - 100;
const ENRICH_B_Y = ENRICH_LANE_Y + 100;

// ── COMPACT seed homes (t=0) — Start ▶ Triage ▶ Response, tight + adjacent ────
// A snug pitch (block width + a small wire gap) keeps the seed reading full-size
// while the camera frames just it. The blocks then slide to their amb3 homes.
const SEED_PITCH = BLOCK_W + 150; // 525 — tight but legible wire run
const SEED_START_X = START_X; // Start anchors; the chain grows rightward from it
const SEED_TRIAGE_X = SEED_START_X + SEED_PITCH; // 725
const SEED_RESP_X = SEED_TRIAGE_X + SEED_PITCH; // 1250

// Wave-1 intermediate: Condition + Compose splice between Triage and Response.
// Response slides right to open a four-block compact spine; Condition lands in
// the freed gap, Compose just right of it. Still compact (no arms yet).
const SPINE_PITCH = BLOCK_W + 160;
const SP_COND_X = SEED_TRIAGE_X + SPINE_PITCH; // condition drops in here
const SP_COMPOSE_X = SP_COND_X + SPINE_PITCH;
const SP_RESP_X = SP_COMPOSE_X + SPINE_PITCH;

// ── Edge helpers ─────────────────────────────────────────────────────────────
export type Edge = {x1: number; y1: number; x2: number; y2: number};
/** right handle of a block at (left,topAxisY) → left handle of next. */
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
// Construction-only: blocks + edges draw in legal order, blocks slide apart to
// make room. No runs anywhere.
export const T = {
	startIn: [0.3, 0.9],
	triageIn: [1.2, 1.9],
	eStartTriage: [1.0, 1.7],
	respIn: [2.6, 3.3],
	eTriageResp: [2.0, 2.9], // seed bridge: Triage ▶ Response (legal, on axis)

	// WAVE 1 — Condition inserts between Triage and Response (the STAR move).
	// (a) the gap opens: Triage holds, Response SLIDES right; the Triage▶Response
	//     bridge stretches with it (stays connected — legal the whole time).
	// (b) the Condition DROPS into the freed gap (fades + settles from just above).
	// (c) the splice: the bridge retracts exactly as Triage▶Condition and a temp
	//     Condition▶Compose bridge draw together — no broken-spine frame.
	spread1: [4.6, 6.4], // gap opens (positions ease seed→spine)
	condDrop: [5.4, 6.2], // Condition fades + drops into the gap
	splice1: [6.2, 6.9], // bridge retract ⇄ Triage▶Cond + Cond▶Compose draw
	composeIn: [6.9, 7.6], // Compose appears in the gap right of the Condition
	eComposeResp: [7.4, 8.2],

	// WAVE 2 — arms splay into newly opened vertical space; positions seed→amb3.
	// The spine widening tracks the arms FILLING, so the gap it opens is never an
	// empty dead-middle: by the time Compose/Response reach their far-right homes,
	// the Loop has formed and filled and the Workflow arm has appeared.
	spread2: [9.4, 14.0], // spine eases to amb3 homes as the arms populate
	loopIn: [9.8, 10.6],
	eCondLoop: [10.4, 11.2],
	eLoopCompose: [11.0, 11.8],
	loopAgentIn: [11.0, 11.6],
	eLoopPillAgent: [11.3, 12.0],
	loopCondIn: [11.7, 12.3],
	eLoopAgentCond: [12.0, 12.7],
	loopTableIn: [12.4, 13.0],
	eLoopCondTable: [12.7, 13.4],
	wfIn: [13.6, 14.3],
	eCondWf: [13.9, 14.6],
	eWfCompose: [14.4, 15.1],

	// WAVE 3 — parallel agents complete the bottom arm; full system.
	enrichAIn: [16.0, 16.7],
	eCondEnrichA: [16.3, 17.0],
	eEnrichACompose: [16.8, 17.5],
	enrichBIn: [17.2, 17.9],
	eCondEnrichB: [17.5, 18.2],
	eEnrichBCompose: [18.0, 18.7],

	// settle: camera eases to the final snug home + a touch back, then holds.
	finalCam: [19.4, 21.4],
} as const;

// ── Condition branch handle Y (the three branch source handles) ──────────────
const condBranchHandleY = (condTop: number, k: 0 | 1 | 2) =>
	condTop + simBlockItemCenterY([1, 1, 1], k);

export type GrowState = {
	// camera (stage point → viewport center, + scale)
	cam: {px: number; py: number; s: number};
	// per-block: x (left), topAxis (the y the LEFT handle sits on), opacity
	start: Block;
	triage: Block;
	cond: Block;
	compose: Block;
	resp: Block;
	loop: LoopBlock;
	loopAgent: Block;
	loopCond: Block;
	loopTable: Block;
	wf: Block;
	enrichA: Block;
	enrichB: Block;
	// edges (with draw progress + opacity)
	edges: EdgeDraw[];
};
type Block = {x: number; axisY: number; op: number};
type LoopBlock = Block & {w: number; h: number; top: number; pillX: number; pillY: number; innerAxisY: number};
export type EdgeDraw = Edge & {p: number; op: number};

// ── The whole parametric layout at time t ────────────────────────────────────
export const growLayout = (t: number): GrowState => {
	// Spread mixers: 0 = compact seed, 1 = spine, 2 = full amb3 homes.
	const m1 = ease(t, T.spread1[0], T.spread1[1]); // seed → spine (the gap opens)
	const m2 = ease(t, T.spread2[0], T.spread2[1]); // spine → amb3

	// X positions: chain seed → spine (4-block) → amb3 homes. Triage holds; the
	// blocks to its RIGHT slide out to open the gap the Condition drops into.
	const startX = START_X; // anchor (same in seed and amb3)
	const triageX = lerp(SEED_TRIAGE_X, TRIAGE_X, m2); // seed≈725 → amb3 740 (barely moves)
	// The Condition lands at the spine gap centre. It is REVEALED there (drops in
	// vertically) rather than sliding horizontally from under Triage, so it reads
	// as a block dropping into freed space — never as one block atop another.
	const condX = lerp(SP_COND_X, COND_X, m2);
	const composeX = lerp(lerp(SEED_RESP_X, SP_COMPOSE_X, m1), COMPOSE_X, m2);
	const respX = lerp(lerp(SEED_RESP_X, SP_RESP_X, m1), RESP_X, m2);
	const armX = lerp(SP_COND_X + SPINE_PITCH * 0.6, ARM_X, m2); // arms slide out to amb3 column

	// The Condition's drop-in: a small downward settle as it fades into the gap.
	const condDrop = ramp(t, T.condDrop[0], T.condDrop[1], EASING.out);
	const condDy = lerp(-70, 0, condDrop);

	// Y lanes: the arms splay OPEN from the axis as m2 grows (newly opened space).
	const loopLaneY = lerp(AXIS_Y, LOOP_LANE_Y, m2);
	const loopTop = loopLaneY - LOOP_H / 2;
	const loopInnerAxisY = loopTop + LOOP_HEADER_H + LOOP_BODY_PAD + LOOP_INNER_MAX_H / 2;
	const wfY = WF_LANE_Y;
	const enrichAY = lerp(AXIS_Y, ENRICH_A_Y, m2);
	const enrichBY = lerp(AXIS_Y, ENRICH_B_Y, m2);

	// Loop inner column anchors track armX.
	const loopPillX = armX + LOOP_BODY_PAD;
	const loopAgentX = loopPillX + LOOP_PILL_W + LOOP_PILL_GAP;
	const loopCondX = loopAgentX + LOOP_INNER_PITCH;
	const loopTableX = loopCondX + LOOP_INNER_PITCH;

	// Opacities (construction reveal).
	const op = (w: readonly [number, number]) => ramp(t, w[0], w[1], EASING.out);
	const startOp = op(T.startIn);
	const triageOp = op(T.triageIn);
	const respOp = op(T.respIn);
	const condOp = ramp(t, T.condDrop[0], T.condDrop[1], EASING.out);
	const composeOp = op(T.composeIn);
	const loopOp = op(T.loopIn);
	const loopAgentOp = op(T.loopAgentIn);
	const loopCondOp = op(T.loopCondIn);
	const loopTableOp = op(T.loopTableIn);
	const wfOp = op(T.wfIn);
	const enrichAOp = op(T.enrichAIn);
	const enrichBOp = op(T.enrichBIn);

	// ── Edges ──────────────────────────────────────────────────────────────────
	const ed = (e: Edge, p: number, opE: number): EdgeDraw => ({...e, p, op: opE});

	const condAxisY = AXIS_Y + condDy;

	// Seed bridge Triage ▶ Response: stays fully drawn while the gap opens (its
	// right end follows Response), then RETRACTS during the splice exactly as the
	// real spine edges draw — so the spine is never broken for a frame.
	const spliceM = ramp(t, T.splice1[0], T.splice1[1]); // 0→1 across the splice
	const eTriageResp = ed(
		edgeRL(triageX + BLOCK_W, AXIS_Y, respX, AXIS_Y),
		1,
		(t >= T.eTriageResp[0] ? 1 : 0) * (1 - spliceM),
	);
	// Triage ▶ Condition + temp Condition ▶ Compose bridge draw together (splice).
	const eTriageCond = ed(
		edgeRL(triageX + BLOCK_W, AXIS_Y, condX, condAxisY),
		spliceM,
		t >= T.splice1[0] ? 1 : 0,
	);
	// Temp Condition ▶ Compose bridge holds the spine legal until the FIRST arm
	// (the Loop) has fully wired Condition → Loop → Compose, then retracts. This
	// guarantees Condition always has a complete path to Compose — no broken-spine
	// frame as the branch fan opens.
	const condComposeRetract = ramp(t, T.eLoopCompose[1], T.eLoopCompose[1] + 0.6);
	const eCondCompose = ed(
		edgeRL(condX + BLOCK_W, condAxisY, composeX, AXIS_Y),
		spliceM,
		(t >= T.splice1[0] ? 1 : 0) * (1 - condComposeRetract),
	);

	const eStartTriage = ed(
		edgeRL(startX + BLOCK_W, AXIS_Y, triageX, AXIS_Y),
		ramp(t, T.eStartTriage[0], T.eStartTriage[1]),
		1,
	);
	const eComposeResp = ed(
		edgeRL(composeX + BLOCK_W, AXIS_Y, respX, AXIS_Y),
		ramp(t, T.eComposeResp[0], T.eComposeResp[1]),
		t >= T.eComposeResp[0] ? 1 : 0,
	);

	// Condition branch fan → arms (right branch handle → arm left handle).
	const condTop = condAxisY - SIM_HANDLE_Y;
	const bhY = (k: 0 | 1 | 2) => condBranchHandleY(condTop, k);
	const condRight = condX + BLOCK_W;
	const eCondLoop = ed(
		{x1: condRight + SIM_BRANCH_HANDLE_OUT, y1: bhY(0), x2: armX - HANDLE_OUT, y2: loopLaneY},
		ramp(t, T.eCondLoop[0], T.eCondLoop[1]),
		t >= T.eCondLoop[0] ? 1 : 0,
	);
	const eCondWf = ed(
		{x1: condRight + SIM_BRANCH_HANDLE_OUT, y1: bhY(1), x2: armX - HANDLE_OUT, y2: wfY},
		ramp(t, T.eCondWf[0], T.eCondWf[1]),
		t >= T.eCondWf[0] ? 1 : 0,
	);
	const eCondEnrichA = ed(
		{x1: condRight + SIM_BRANCH_HANDLE_OUT, y1: bhY(2), x2: armX - HANDLE_OUT, y2: enrichAY},
		ramp(t, T.eCondEnrichA[0], T.eCondEnrichA[1]),
		t >= T.eCondEnrichA[0] ? 1 : 0,
	);
	const eCondEnrichB = ed(
		{x1: condRight + SIM_BRANCH_HANDLE_OUT, y1: bhY(2), x2: ENRICH_B_X_at(armX) - HANDLE_OUT, y2: enrichBY},
		ramp(t, T.eCondEnrichB[0], T.eCondEnrichB[1]),
		t >= T.eCondEnrichB[0] ? 1 : 0,
	);

	// Arm → Compose fan-in (arm right handle → Compose left handle).
	const eLoopCompose = ed(
		{x1: armX + LOOP_W + HANDLE_OUT, y1: loopLaneY, x2: composeX - HANDLE_OUT, y2: AXIS_Y},
		ramp(t, T.eLoopCompose[0], T.eLoopCompose[1]),
		t >= T.eLoopCompose[0] ? 1 : 0,
	);
	const eWfCompose = ed(
		{x1: armX + BLOCK_W + HANDLE_OUT, y1: wfY, x2: composeX - HANDLE_OUT, y2: AXIS_Y},
		ramp(t, T.eWfCompose[0], T.eWfCompose[1]),
		t >= T.eWfCompose[0] ? 1 : 0,
	);
	const eEnrichACompose = ed(
		{x1: armX + BLOCK_W + HANDLE_OUT, y1: enrichAY, x2: composeX - HANDLE_OUT, y2: AXIS_Y},
		ramp(t, T.eEnrichACompose[0], T.eEnrichACompose[1]),
		t >= T.eEnrichACompose[0] ? 1 : 0,
	);
	const eEnrichBCompose = ed(
		{x1: ENRICH_B_X_at(armX) + BLOCK_W + HANDLE_OUT, y1: enrichBY, x2: composeX - HANDLE_OUT, y2: AXIS_Y},
		ramp(t, T.eEnrichBCompose[0], T.eEnrichBCompose[1]),
		t >= T.eEnrichBCompose[0] ? 1 : 0,
	);

	// Loop inner edges (pill → Agent → Cond → Table), all left→right.
	const innerAxis = loopInnerAxisY;
	const eLoopPillAgent = ed(
		edgeRL(loopPillX + LOOP_PILL_W, innerAxis, loopAgentX, innerAxis),
		ramp(t, T.eLoopPillAgent[0], T.eLoopPillAgent[1]),
		t >= T.eLoopPillAgent[0] ? 1 : 0,
	);
	const eLoopAgentCond = ed(
		edgeRL(loopAgentX + BLOCK_W, innerAxis, loopCondX, innerAxis),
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
		t >= T.eLoopCondTable[0] ? 1 : 0,
	);

	const edges = [
		eStartTriage,
		eTriageResp,
		eTriageCond,
		eCondCompose,
		eComposeResp,
		eCondLoop,
		eCondWf,
		eCondEnrichA,
		eCondEnrichB,
		eLoopCompose,
		eWfCompose,
		eEnrichACompose,
		eEnrichBCompose,
		eLoopPillAgent,
		eLoopAgentCond,
		eLoopCondTable,
	];

	// ── Camera: fit the bbox of revealed blocks (+margin), monotone pull-back ──
	const cam = fitCam(t, {
		startX,
		triageX,
		condX,
		composeX,
		respX,
		armX,
		loopTop,
		loopLaneY,
		enrichAY,
		enrichBY,
		wfY,
		condOp,
		composeOp,
		loopOp,
		wfOp,
		enrichAOp,
		enrichBOp,
		m2,
	});

	return {
		cam,
		start: {x: startX, axisY: AXIS_Y, op: startOp},
		triage: {x: triageX, axisY: AXIS_Y, op: triageOp},
		cond: {x: condX, axisY: condAxisY, op: condOp},
		compose: {x: composeX, axisY: AXIS_Y, op: composeOp},
		resp: {x: respX, axisY: AXIS_Y, op: respOp},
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
		wf: {x: armX, axisY: wfY, op: wfOp},
		enrichA: {x: armX, axisY: enrichAY, op: enrichAOp},
		enrichB: {x: ENRICH_B_X_at(armX), axisY: enrichBY, op: enrichBOp},
		edges,
	};
};

// Enrich B sits 300px right of the arm column (parallel partner of Enrich A).
const ENRICH_B_X_at = (armX: number) => armX + 300;

// ── Camera fit ───────────────────────────────────────────────────────────────
type FitArgs = {
	startX: number;
	triageX: number;
	condX: number;
	composeX: number;
	respX: number;
	armX: number;
	loopTop: number;
	loopLaneY: number;
	enrichAY: number;
	enrichBY: number;
	wfY: number;
	condOp: number;
	composeOp: number;
	loopOp: number;
	wfOp: number;
	enrichAOp: number;
	enrichBOp: number;
	m2: number;
};

const fitCam = (t: number, a: FitArgs) => {
	// Horizontal extent: always Start.left … Response.right (Response is the
	// rightmost block at every stage, so this is the true content width).
	const left = a.startX - 40;
	const right = a.respX + BLOCK_W + 40;

	// Vertical extent grows as the arms open. Until they appear, the spine band
	// (one row of blocks centred on AXIS_Y) is the whole content — keep it tight
	// so the seed truly FILLS the frame.
	const armsShowing = Math.max(a.loopOp, a.wfOp, a.enrichAOp, a.enrichBOp);
	const spineHalf = TRIAGE_H / 2 + 40; // tight around the spine row
	let top = AXIS_Y - spineHalf;
	let bot = AXIS_Y + spineHalf;
	if (armsShowing > 0.001) {
		// As arms grow, expand the band toward the full splayed extent.
		const fullTop = a.loopTop - 40;
		const fullBot = a.enrichBY + ENRICH_H + 40;
		top = lerp(top, fullTop, a.m2);
		bot = lerp(bot, fullBot, a.m2);
	}

	const cx = (left + right) / 2;
	const cy = (top + bot) / 2;
	const MX = 180;
	const MY = 160;
	const sFit = Math.min((1920 - MX) / (right - left), (1080 - MY) / (bot - top));

	// Final hold: ease a touch further back so the snug full system breathes.
	const back = interpolate(t, T.finalCam, [1, 0.93], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: EASING.inOut,
	});

	return {px: cx, py: cy, s: sFit * back};
};

/** Stage point P → viewport (1920×1080) translate at scale s. */
export const cameraTo = (px: number, py: number, s: number) => ({
	tx: 960 - px * s,
	ty: 540 - py * s,
});

export const STAGE_W = RESP_X + BLOCK_W + 400;
export const STAGE_H = 1900;
