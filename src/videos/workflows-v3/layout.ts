// Shared layout for workflows-v3. ONE set piece for every scene: the workflow
//   Start ─▶ Agent ─┬─▶ Slack ─┐
//                   └─▶ Table ─┴─▶ Response
// a fan A→{B,C}→D. Slack and Table are REAL persistent blocks (both authored on
// the canvas, not runtime ghosts) — drawn at fixed slots in every scene. Scenes
// render <Stage/> and differ only in state props + CAMERA (cameraTo transforms
// of this unchanged geometry). Nothing relayouts, ever.
//
// Geometry: SimBlock at ×1.5 (SIM_BLOCK_W = 375); block heights derived from
// row counts via simBlockHeight(); handles centered for straight axis wires.

import {SIM_BLOCK_W, SIM_HANDLE_Y, simBlockHeight} from "../../components/SimBlock";

const S = 1.5;
const HANDLE_OUT = 8 * S; // 12 — handle protrudes this far past the block edge

export const STAGE_W = 2560;
export const STAGE_H = 1500;
export const CENTER_X = STAGE_W / 2; // 1280

export const BLOCK_W = SIM_BLOCK_W; // 375

// ── Row counts → heights ─────────────────────────────────────────────────────
export const START_ROWS = 1; // Inputs
export const AGENT_ROWS = 3; // Model · Messages · Format
export const SLACK_ROWS = 2; // Channel · Text
export const TABLE_ROWS_N = 2; // Operation · Data
export const RESP_ROWS = 2; // Status · Data

export const START_H = simBlockHeight(START_ROWS);
export const AGENT_H = simBlockHeight(AGENT_ROWS);
export const SLACK_H = simBlockHeight(SLACK_ROWS);
export const TBL_H = simBlockHeight(TABLE_ROWS_N);
export const RESP_H = simBlockHeight(RESP_ROWS);

// ── The spine axis (Start, Agent, Response handles all sit on this y) ────────
export const AXIS_Y = 560;

// Block top = AXIS_Y - SIM_HANDLE_Y (handle is SIM_HANDLE_Y below the top).
export const blockTop = () => AXIS_Y - SIM_HANDLE_Y;

// ── X columns ────────────────────────────────────────────────────────────────
export const COL_PITCH = 560;
export const START_X = 220;
export const AGENT_X = START_X + COL_PITCH; // 780
export const BRANCH_X = AGENT_X + COL_PITCH; // 1340 (Slack + Table share this column)
export const RESP_X = BRANCH_X + COL_PITCH; // 1900

// ── The fan: Slack above the axis, Table below ───────────────────────────────
// Branch handle y's, splayed symmetrically about AXIS_Y.
export const BRANCH_SPREAD = 200; // vertical offset of each branch handle from axis
export const SLACK_HANDLE_Y = AXIS_Y - BRANCH_SPREAD; // 360
export const TBL_HANDLE_Y = AXIS_Y + BRANCH_SPREAD; // 760

// Branch block tops (each block's own handle sits SIM_HANDLE_Y below its top).
export const SLACK_TOP = SLACK_HANDLE_Y - SIM_HANDLE_Y;
export const TBL_TOP = TBL_HANDLE_Y - SIM_HANDLE_Y;

export const START_TOP = blockTop();
export const AGENT_TOP = blockTop();
export const RESP_TOP = blockTop();

// ── Edges ────────────────────────────────────────────────────────────────────
// Spine edge: Start → Agent (straight on axis).
export const EDGE_START_AGENT = {
	x1: START_X + BLOCK_W + HANDLE_OUT,
	y1: AXIS_Y,
	x2: AGENT_X - HANDLE_OUT,
	y2: AXIS_Y,
};

// Fan edges (Agent source → each branch target), smooth-step (they bend).
export const EDGE_AGENT_SLACK = {
	x1: AGENT_X + BLOCK_W + HANDLE_OUT,
	y1: AXIS_Y,
	x2: BRANCH_X - HANDLE_OUT,
	y2: SLACK_HANDLE_Y,
};
export const EDGE_AGENT_TABLE = {
	x1: AGENT_X + BLOCK_W + HANDLE_OUT,
	y1: AXIS_Y,
	x2: BRANCH_X - HANDLE_OUT,
	y2: TBL_HANDLE_Y,
};

// Converge edges (each branch source → Response target), smooth-step.
export const EDGE_SLACK_RESP = {
	x1: BRANCH_X + BLOCK_W + HANDLE_OUT,
	y1: SLACK_HANDLE_Y,
	x2: RESP_X - HANDLE_OUT,
	y2: AXIS_Y,
};
export const EDGE_TABLE_RESP = {
	x1: BRANCH_X + BLOCK_W + HANDLE_OUT,
	y1: TBL_HANDLE_Y,
	x2: RESP_X - HANDLE_OUT,
	y2: AXIS_Y,
};

// ── The Table grid (its own surface, shown in scenes 4-5). Placed below the
// chain, centered, so it sits in its own band when the camera frames the run. ─
export const TABLE_SCALE = 2;
export const GRID_X = CENTER_X - 560; // left of the grid block
export const GRID_Y = 980;

// ── Camera ───────────────────────────────────────────────────────────────────
/** Maps stage point P to the viewport center at scale s (1920×1080 view). */
export const cameraTo = (px: number, py: number, s: number) => ({
	tx: 960 - px * s,
	ty: 540 - py * s,
});

export type Cam = {px: number; py: number; s: number};

// Content bbox of the chain: x START_X..RESP_X+BLOCK_W, y SLACK_TOP..TBL_TOP+TBL_H.
const CHAIN_CX = (START_X + RESP_X + BLOCK_W) / 2; // ~1417
const CHAIN_CY = AXIS_Y;

/** The whole set piece — the video's home framing. */
export const CAM_ALL: Cam = {px: CHAIN_CX, py: CHAIN_CY, s: 0.82};
/** Scene 2: the Agent block, hero-framed for the config read. */
export const CAM_AGENT: Cam = {px: AGENT_X + BLOCK_W / 2, py: AXIS_Y + 60, s: 1.18};
/** Scene 4: the fan + the grid band below it (so the Table write is visible). */
export const CAM_FAN: Cam = {px: CHAIN_CX, py: AXIS_Y + 230, s: 0.72};
/** Scene 5: chain up + the run-inspector below it (two bands). */
export const CAM_RUN: Cam = {px: CHAIN_CX, py: AXIS_Y + 340, s: 0.74};
/** Scene 6 ease-back: the richer board, smaller. */
export const CAM_OUT: Cam = {px: CHAIN_CX + 90, py: AXIS_Y + 60, s: 0.66};

/** Interpolate the camera between two framings. */
export const camMix = (a: Cam, b: Cam, m: number): Cam => ({
	px: a.px + (b.px - a.px) * m,
	py: a.py + (b.py - a.py) * m,
	s: a.s + (b.s - a.s) * m,
});

// ── Outro extra blocks (scene 6 — marked, reversible richer-system illustration) ─
// A second Agent below the Table-Response converge, and a Knowledge block the
// first Agent can call. Both grow in beside the existing chain.
export const ENRICH_X = AGENT_X; // second Agent column under the spine
export const KB_HANDLE_Y = AXIS_Y; // (unused as a handle; KB sits above Agent)
export const KB_X = AGENT_X;
export const KB_TOP = AGENT_TOP - 360; // Knowledge block above the Agent
export const AGENT2_X = RESP_X; // a second Agent after Response
export const AGENT2_TOP = blockTop() + 380; // below the axis, after the chain
