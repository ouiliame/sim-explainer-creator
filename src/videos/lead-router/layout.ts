// Shared layout for the lead-router video (lead-router-v1). ONE set piece
// for every scene: the router graph Start → Agent → Condition on a
// horizontal axis, then THREE branch edges from the Condition's three
// branch handles (If / else if / else) to three Table blocks stacked
// vertically to its right (top = hot, mid = warm, bottom = cold). Scenes
// render one <Stage/> (scenes/_rig.tsx) and differ only in state props and
// CAMERA — cameraTo transforms of this unchanged geometry. Nothing
// relayouts, ever.
//
// Geometry sources: every block = SimBlock at the series ×1.5 scale. Block
// heights are simBlockHeight()/simBlockItemCenterY() EXACT values (the
// rasterizer-trusted helpers), never free literals. Branch-handle Y comes
// from simBlockItemCenterY over the Condition's three branch rows, so the
// branch edges anchor on the exact handle centers.

import {
	SIM_BLOCK_W,
	SIM_HANDLE_Y,
	SIM_BRANCH_HANDLE_OUT,
	simBlockHeight,
	simBlockItemCenterY,
} from "../../components/SimBlock";

const S = 1.5;

export const STAGE_W = 2600;
export const STAGE_H = 1500;

export const BLOCK_W = SIM_BLOCK_W; // 375
const HANDLE_OUT = 8 * S; // 12 — header handle stub length

// ── The horizontal trunk: Start → Agent → Condition ─────────────────────────
// The trunk sits on a single axis (AXIS_Y); the three branch Tables stack
// symmetrically around that axis to the right of the Condition.
export const AXIS_Y = 540; // the trunk handle axis

export const TRUNK_PITCH = 520; // block left → next block left
export const START_X = 150;
export const AGENT_X = START_X + TRUNK_PITCH; // 670
export const COND_X = AGENT_X + TRUNK_PITCH; // 1190

// Trunk block tops: header handle (top + SIM_HANDLE_Y) sits on AXIS_Y.
export const TRUNK_TOP = AXIS_Y - SIM_HANDLE_Y;

// ── Block content heights (exact, from the row/branch counts) ───────────────
// Start: 1 row (Input). Agent: 2 rows (Model, Messages). Condition: 0 rows +
// 3 branches. Table: 2 rows (Operation, Table).
export const START_H = simBlockHeight(1);
export const AGENT_H = simBlockHeight(2);
export const TABLE_H = simBlockHeight(2);

// Condition height with 0 rows + 3 branch rows (branches render like rows).
export const COND_H = simBlockHeight(3);

// ── Branch handle Y (absolute), from the exact item-center math ─────────────
// The Condition has no config rows; its three branches are items 0,1,2. All
// fully revealed (reveal 1) on canvas; the handle center Y is measured the
// same way SimBlock renders it.
const COND_REVEALS = [1, 1, 1]; // three branches, fully revealed
const branchCenterY = (i: number) => COND_H_TOP + simBlockItemCenterY(COND_REVEALS, i);

// Condition top so its 2nd branch (the middle, index 1) centers on AXIS_Y —
// keeps the fork visually balanced around the trunk axis.
const COND_MID_OFFSET = simBlockItemCenterY(COND_REVEALS, 1); // center of branch 1 from block top
export const COND_H_TOP = AXIS_Y - COND_MID_OFFSET;

export const BRANCH_Y = [branchCenterY(0), branchCenterY(1), branchCenterY(2)] as const;

// ── The three Table blocks (right of the Condition, stacked) ────────────────
// Each Table's header handle (top + SIM_HANDLE_Y) aligns to its branch's
// handle Y, so the branch edge runs from the branch handle to the Table's
// target handle with a clean smooth-step.
export const TABLE_X = COND_X + 560; // 1750 — room for the fanned branch edges

// Vertical pitch between the stacked Tables. We want clear separation; each
// Table is TABLE_H (≈137) tall, so a pitch > TABLE_H avoids overlap. The
// branch handles are ~43.5px apart (ROW_H 31.5 + GAP 12), too tight for the
// blocks — so the Tables spread WIDER than the handles and the branch edges
// flare out. Center each Table on its own row, then push the outer two apart.
const TABLE_PITCH = 230; // top→mid and mid→bottom Table-top spacing
export const TABLE_MID_TOP = AXIS_Y - SIM_HANDLE_Y; // middle Table aligned to axis
export const TABLE_TOP = [
	TABLE_MID_TOP - TABLE_PITCH, // hot   (top)
	TABLE_MID_TOP, // warm  (mid)
	TABLE_MID_TOP + TABLE_PITCH, // cold  (bottom)
] as const;

// A Table's target-handle Y (header handle center).
export const tableHandleY = (i: number) => TABLE_TOP[i] + SIM_HANDLE_Y;

// ── Edges ────────────────────────────────────────────────────────────────────
// Trunk edge 1: Start → Agent (straight, on AXIS_Y).
export const EDGE1 = {
	x1: START_X + BLOCK_W + HANDLE_OUT,
	y: AXIS_Y,
	x2: AGENT_X - HANDLE_OUT,
};
// Trunk edge 2: Agent → Condition (straight, on AXIS_Y).
export const EDGE2 = {
	x1: AGENT_X + BLOCK_W + HANDLE_OUT,
	y: AXIS_Y,
	x2: COND_X - HANDLE_OUT,
};

// Branch edge i: Condition branch handle i → Table i target handle
// (smooth-step; SimEdgePath rounds the corners).
export const branchEdge = (i: number) => ({
	x1: COND_X + BLOCK_W + SIM_BRANCH_HANDLE_OUT,
	y1: BRANCH_Y[i],
	x2: TABLE_X - HANDLE_OUT,
	y2: tableHandleY(i),
});

// ── Camera ───────────────────────────────────────────────────────────────────
/** Maps stage point P to the viewport center at scale s (1920×1080 view). */
export const cameraTo = (px: number, py: number, s: number) => ({
	tx: 960 - px * s,
	ty: 540 - py * s,
});

export type Cam = {px: number; py: number; s: number};

// Content bbox: x START_X..(TABLE_X+BLOCK_W) = 150..2125 → center 1137.5;
// y TABLE_TOP[0]..(TABLE_TOP[2]+TABLE_H) ≈ 290..897, plus the trunk → center
// ~570. The home framing fits the whole graph with margin.
const CONTENT_CX = (START_X + TABLE_X + BLOCK_W) / 2; // 1137.5
const CONTENT_CY = AXIS_Y + 30;

/** The whole router graph. The video's home framing. */
export const CAM_CHAIN: Cam = {px: CONTENT_CX, py: CONTENT_CY, s: 0.82};
/** Scene 5: lean slightly toward the Condition fork. */
export const CAM_FORK: Cam = {px: COND_X + 380, py: AXIS_Y + 20, s: 0.95};
/** Scene 7 ease-back bookend. */
export const CAM_OUT: Cam = {px: CONTENT_CX, py: CONTENT_CY, s: 0.78};
