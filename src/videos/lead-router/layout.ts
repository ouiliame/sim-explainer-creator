// Shared layout for the lead-router video (lead-router-v1). ONE set piece
// for every scene: the workflow chain Start → Agent (Classify) → Condition,
// where the Condition FORKS three branch rows (hot / warm / cold), each
// branch's own source handle wiring to its own Table block (Insert Row into
// hot-leads / warm-leads / cold-leads). ONE destination SimTable surface sits
// to the right; on a run, ONLY the matched branch's Table block runs and ONLY
// that surface gains the lead row — the proof that the other branches don't
// run. Scenes render one <Stage/> (scenes/_rig.tsx) and differ ONLY in state
// props + CAMERA (cameraTo transforms of this unchanged geometry). Nothing
// relayouts, ever.
//
// Geometry sources: blocks = SimBlock at ×1.5 (the series scale) with the
// series chain pitch (510); the fork shape ports the docs'
// CONDITION_ROUTE_WORKFLOW (Start → Condition → branch targets, one source
// handle per branch). Branch-handle Y comes from SimBlock's own
// simBlockItemCenterY math (so a branch edge anchors exactly on its handle).
// The destination-table metrics are the product's native table-grid ×2
// (module-2 derivation: 36px row, 34px header). CONDITION_H / TABLEBLOCK_H are
// simBlockHeight() exact values.

import {
	SIM_BLOCK_W,
	SIM_HANDLE_Y,
	SIM_BLOCK_CONTENT_TOP,
	SIM_BLOCK_ROW_H,
	SIM_BLOCK_ROW_GAP,
	SIM_BRANCH_HANDLE_OUT,
	simBlockHeight,
} from "../../components/SimBlock";

const S = 1.5;

export const STAGE_W = 2560;
export const STAGE_H = 1500;

// ── The chain: Start → Agent → Condition (left column) ──────────────────────
export const BLOCK_W = SIM_BLOCK_W; // 375
export const CHAIN_PITCH = 510;
export const START_X = 150;
export const AGENT_X = START_X + CHAIN_PITCH; // 660
export const COND_X = AGENT_X + CHAIN_PITCH; // 1170

// Vertical axis the chain sits on (Start/Agent/Condition header handles align).
export const AXIS_Y = 620;

// ── Block heights (simBlockHeight exact values) ─────────────────────────────
// Start: one row (Input). Agent: two rows (Model, Messages). Condition: zero
// config rows + three branch rows (rendered like config rows).
export const START_H = simBlockHeight(1); // header + 1 row
export const AGENT_H = simBlockHeight(2); // header + 2 rows
export const COND_ROWS = 3; // hot / warm / cold branches
export const COND_H = simBlockHeight(COND_ROWS); // header + 3 branch rows

// Header handles sit at SIM_HANDLE_Y from block top; align all three chain
// blocks' handles on AXIS_Y → their tops are AXIS_Y − SIM_HANDLE_Y.
export const CHAIN_TOP = AXIS_Y - SIM_HANDLE_Y;
export const START_TOP = CHAIN_TOP;
export const AGENT_TOP = CHAIN_TOP;
export const COND_TOP = CHAIN_TOP;

// ── Branch-handle Y (within the Condition) ──────────────────────────────────
// The Condition has no config rows; its branch rows are items 0..2. Center-Y of
// branch i (from the block top) is the same math SimBlock uses to place the
// per-branch source handle (all branches at full reveal).
export const branchCenterY = (i: number) =>
	COND_TOP + SIM_BLOCK_CONTENT_TOP + i * (SIM_BLOCK_ROW_H + SIM_BLOCK_ROW_GAP) + SIM_BLOCK_ROW_H / 2;

export type BranchId = 0 | 1 | 2; // 0 = hot, 1 = warm, 2 = cold

// ── The three Table blocks (the fork targets) ───────────────────────────────
// The Condition's three branch source-handles are only one row-pitch apart, but
// each Table block is ~135px tall — so the targets must FAN OUT vertically. The
// branch edge is a smooth-step that carries the vertical travel from the tight
// branch handle to a well-separated Table block (the docs CONDITION_ROUTE
// pattern: targets at y 0 / 130, edges turn). Blocks are centered on AXIS_Y
// with a generous pitch so they never overlap.
export const TBLK_X = COND_X + 520; // 1690
export const TABLEBLOCK_H = simBlockHeight(2); // header + 2 rows (Operation, Table) ≈ 135
export const TBLK_PITCH = 210; // vertical separation between Table blocks
/** Table block i's header-handle Y (the target the branch edge lands on). */
export const tblkHandleY = (i: BranchId) => AXIS_Y + (i - 1) * TBLK_PITCH;
export const tblkTop = (i: BranchId) => tblkHandleY(i) - SIM_HANDLE_Y;

// ── Edges ───────────────────────────────────────────────────────────────────
const HANDLE_OUT = 8 * S; // 12

/** Start → Agent (straight, on the axis). */
export const EDGE_SA = {
	x1: START_X + BLOCK_W + HANDLE_OUT,
	y: AXIS_Y,
	x2: AGENT_X - HANDLE_OUT,
};
/** Agent → Condition (straight, on the axis). */
export const EDGE_AC = {
	x1: AGENT_X + BLOCK_W + HANDLE_OUT,
	y: AXIS_Y,
	x2: COND_X - HANDLE_OUT,
};

/** Branch i source handle → Table block i target handle (smooth-step fork).
 *  Source is the tight branch-row handle; target is the spread Table block. */
export const branchEdge = (i: BranchId) => ({
	x1: COND_X + BLOCK_W + SIM_BRANCH_HANDLE_OUT,
	y1: branchCenterY(i),
	x2: TBLK_X - HANDLE_OUT,
	y2: tblkHandleY(i),
});

// ── The destination table surface (right column) ────────────────────────────
// Native product table-grid ×2 (module-2). 3 cols (#, lead, score) × N rows.
export const TABLE_SCALE = 2;
export const TCOL_W = 160 * TABLE_SCALE; // 320
export const TROWNUM_W = 40 * TABLE_SCALE; // 80
export const TCELL_H = 36 * TABLE_SCALE; // 72
export const THEADER_H = 34 * TABLE_SCALE; // 68

export const DEST_COLS = 2; // lead, score (+ row-number gutter)
export const DEST_ROWS = 5; // pre-seeded 4 + the appended one
export const DEST_W = TROWNUM_W + DEST_COLS * TCOL_W; // 720
export const DEST_H = THEADER_H + DEST_ROWS * TCELL_H; // 428

export const DEST_X = TBLK_X + BLOCK_W + 250; // 2265
export const DEST_Y = AXIS_Y - 60;

export const destCellX = (col: number) => DEST_X + TROWNUM_W + col * TCOL_W;
export const destCellY = (row: number) => DEST_Y + THEADER_H + row * TCELL_H;
/** Caption (the active table's name) above the destination surface. */
export const DEST_CAPTION = {x: DEST_X, y: DEST_Y - 56};

// ── Camera ───────────────────────────────────────────────────────────────────
/** Maps stage point P to the viewport center at scale s (1920×1080 view). */
export const cameraTo = (px: number, py: number, s: number) => ({
	tx: 960 - px * s,
	ty: 540 - py * s,
});

export type Cam = {px: number; py: number; s: number};

// Content bbox: x START_X(150)..DEST right(2985), y branches/dest..bottom.
// Hero framings:
/** Scene 1: the chain (Start → Agent → Condition), before the fork is read. */
export const CAM_CHAIN: Cam = {px: (START_X + COND_X + BLOCK_W) / 2, py: AXIS_Y + 40, s: 0.86};
/** The whole set piece (chain + fork + destination). The video's home framing. */
export const CAM_ALL: Cam = {px: 1592, py: AXIS_Y + 64, s: 0.6};
/** The Condition + its three branches + their Table blocks, fork-framed. */
export const CAM_FORK: Cam = {px: COND_X + 380, py: AXIS_Y + 30, s: 0.82};
/** A single branch path: the matched branch row → its Table block → surface. */
export const camBranch = (i: BranchId): Cam => ({
	px: (COND_X + DEST_X + DEST_W / 2) / 2,
	py: branchCenterY(i) + 20,
	s: 0.8,
});
