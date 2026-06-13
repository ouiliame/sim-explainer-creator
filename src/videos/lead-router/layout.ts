// Shared layout for the lead-router video (lead-router-v1). ONE set piece for
// every scene: the chain Start → Classify → Condition (left), and from the
// Condition's THREE branch source handles, three edges fan to three Table
// blocks at three lanes (right). The hot-leads SimTable is a zoom-aside beside
// the Hot leads block (scenes 2 / 6). Scenes render one <Stage/>
// (scenes/_rig.tsx) and differ only in state props and CAMERA — cameraTo
// transforms of this unchanged geometry. Nothing relayouts, ever.
//
// Geometry sources: blocks = SimBlock at ×1.5 (the component's own scale);
// chain pitch and lane pitch chosen so the fork never overflows — the three
// Table blocks (height = simBlockHeight(3)) stack with a gap that clears each
// block. Branch-row Y positions are DERIVED from simBlockItemCenterY (the
// exact reveal math SimBlock uses to anchor its per-branch handles), so the
// fan edges meet the handles to the pixel.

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
export const CENTER_X = STAGE_W / 2; // 1300

export const BLOCK_W = SIM_BLOCK_W; // 375

// ── The left chain: Start → Classify → Condition ────────────────────────────
export const CHAIN_PITCH = 510;
export const START_X = 150;
export const CLASSIFY_X = START_X + CHAIN_PITCH; // 660
export const COND_X = CLASSIFY_X + CHAIN_PITCH; // 1170

// Condition block: 0 config rows + 3 branch rows. Its branch source handles
// sit on the right at each branch row's vertical center.
export const COND_BRANCHES = 3;
// Heights of the items the Condition draws (all branches, full reveal = 1).
const COND_ITEM_REVEALS = Array(COND_BRANCHES).fill(1);
/** Y (from the Condition block top) of branch `b`'s source handle center. */
export const condBranchHandleY = (b: number, reveals: number[] = COND_ITEM_REVEALS) =>
	simBlockItemCenterY(reveals, b); // rows.length = 0, so index === branch index
export const COND_H = simBlockHeight(COND_BRANCHES); // header + 3 rows

// ── The three Table lanes (branch targets) on the right ─────────────────────
export const TABLE_X = COND_X + CHAIN_PITCH; // 1680
// Each Table block: Operation / Table / Row Data → 3 rows.
export const TABLE_BLOCK_H = simBlockHeight(3);
// Lane vertical pitch: the block height + a gap that clears it cleanly.
export const LANE_GAP = 70;
export const LANE_PITCH = TABLE_BLOCK_H + LANE_GAP;

// We anchor the whole rig on a single AXIS_Y (the chain's handle axis). The
// Condition's three branch handles spread around its block top; the three
// Table lanes are placed so lane `i` lines up with branch `i`'s handle Y.
export const AXIS_Y = 720; // chain handle axis (Start/Classify/Condition handles)

// Chain block tops: header handle (top + SIM_HANDLE_Y) sits on AXIS_Y.
export const CHAIN_BLOCK_Y = AXIS_Y - SIM_HANDLE_Y;
// Condition top is the same as the chain (its header handle would be on axis,
// but it emits from branch handles, not the header).
export const COND_Y = CHAIN_BLOCK_Y;

/** Absolute Y of branch `b`'s source handle (stage space). The three handles
 *  cluster within the Condition block (one row-pitch apart) — that's the fork's
 *  fan-OUT: a tight handle cluster on the left, three spread Table lanes on the
 *  right, joined by smooth-step edges. */
export const branchHandleAbsY = (b: number, reveals?: number[]) =>
	COND_Y + condBranchHandleY(b, reveals);

// The three Table lanes are SPREAD by LANE_PITCH (each block is tall), centered
// on the Condition block's vertical center so the middle lane (warm) sits on
// the chain axis region and the fork is symmetric. lane 0 (hot) above, lane 2
// (cold) below. The branch edges fan from the tight handle cluster out to these.
const COND_CENTER_Y = COND_Y + COND_H / 2;
/** Top Y of lane `b`'s Table block (stage space). */
export const tableBlockY = (b: number) =>
	COND_CENTER_Y + (b - 1) * LANE_PITCH - TABLE_BLOCK_H / 2;

// ── Edges ────────────────────────────────────────────────────────────────────
const HANDLE_OUT = 8 * S; // 12 (header handles)

/** Outer edge 1: Start → Classify (straight, on the axis). */
export const EDGE1 = {
	x1: START_X + BLOCK_W + HANDLE_OUT,
	y: AXIS_Y,
	x2: CLASSIFY_X - HANDLE_OUT,
};

/** Outer edge 2: Classify → Condition (straight, on the axis). */
export const EDGE2 = {
	x1: CLASSIFY_X + BLOCK_W + HANDLE_OUT,
	y: AXIS_Y,
	x2: COND_X - HANDLE_OUT,
};

/** Branch edge: Condition branch `b`'s source handle → lane `b`'s Table block
 *  target handle (smooth-step; horizontal since handle Ys are aligned). */
export const branchEdge = (b: number) => ({
	x1: COND_X + BLOCK_W + SIM_BRANCH_HANDLE_OUT,
	y1: branchHandleAbsY(b),
	x2: TABLE_X - HANDLE_OUT,
	y2: tableBlockY(b) + SIM_HANDLE_Y, // == branchHandleAbsY(b)
});

// ── The hot-leads destination table (zoom-aside beside the Hot leads block) ──
// Native ×2 SimTable; positioned to the right of / below the Hot leads (lane 0)
// block so the aside reads as "this lane's table".
export const HOT_TABLE_SCALE = 2;
export const HOT_COL_W = 160 * HOT_TABLE_SCALE; // 320
export const HOT_ROWNUM_W = 40 * HOT_TABLE_SCALE; // 80
export const HOT_COLS = 3;
export const HOT_ROWS_SEEDED_PLUS_ONE = 4; // 3 seeded + 1 new
export const HOT_TABLE_W = HOT_ROWNUM_W + HOT_COLS * HOT_COL_W; // 1040
// Placed to the right of the Table lanes, vertically centered on lane 0.
export const HOT_TABLE_X = TABLE_X + BLOCK_W + 150; // 2205
export const HOT_TABLE_Y = tableBlockY(0) - 40;

// ── Camera ───────────────────────────────────────────────────────────────────
/** Maps stage point P to the viewport center at scale s (1920×1080 view). */
export const cameraTo = (px: number, py: number, s: number) => ({
	tx: 960 - px * s,
	ty: 540 - py * s,
});

export type Cam = {px: number; py: number; s: number};

// Content bbox of the chain+fork: x START_X..(TABLE_X+BLOCK_W), y spans the
// three lanes. Lane 0 top .. lane 2 bottom.
const FORK_TOP = tableBlockY(0);
const FORK_BOTTOM = tableBlockY(2) + TABLE_BLOCK_H;
const FORK_CENTER_Y = (FORK_TOP + FORK_BOTTOM) / 2;

/** The whole set piece (chain + three lanes). The video's home framing. */
export const CAM_ALL: Cam = {
	px: (START_X + TABLE_X + BLOCK_W) / 2,
	py: FORK_CENTER_Y,
	s: 0.72,
};
/** Scene 2/6: the Hot leads block + its destination table. */
export const CAM_TABLE: Cam = {
	px: (TABLE_X + HOT_TABLE_X + HOT_TABLE_W) / 2,
	py: tableBlockY(0) + TABLE_BLOCK_H / 2,
	s: 0.82,
};
/** Scene 5: the Condition + the three branch handles, fork-framed. */
export const CAM_COND: Cam = {px: COND_X + BLOCK_W + 180, py: FORK_CENTER_Y, s: 0.92};
/** Scene 7 ease-back target. */
export const CAM_OUT: Cam = {...CAM_ALL, s: CAM_ALL.s * 0.95};
