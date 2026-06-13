import React from "react";
import {AbsoluteFill, interpolate, interpolateColors} from "remotion";
import {COLORS, usePalette, type Palette} from "../../../theme";
import {
	AgentGlyphW,
	BLOCK_COLORS,
	ConditionGlyphW,
	ResolvedTag,
	SimBlock,
	SimEdgePath,
	SimTable,
	StartGlyphW,
	Tag,
	WirePulse,
	type SimBlockBranch,
} from "../../../components";
import {
	CHAIN_BLOCK_Y,
	COND_X,
	COND_Y,
	EDGE1,
	EDGE2,
	HOT_TABLE_X,
	HOT_TABLE_Y,
	START_X,
	CLASSIFY_X,
	STAGE_H,
	STAGE_W,
	TABLE_X,
	branchEdge,
	cameraTo,
	tableBlockY,
	type Cam,
} from "../layout";
import {
	BRANCHES,
	CLASSIFY_MESSAGES_TAG,
	CLASSIFY_MODEL,
	CLASSIFY_TIER_TAG,
	HOT_COLUMNS,
	LEAD_VALUE,
	START_ROWS,
	TABLE_BLOCKS,
	TABLE_ROWDATA,
	hotRows,
} from "../data";

// lead-router-v1 set piece (script-v1.md). The chain Start → Classify →
// Condition, and from the Condition's three branch source handles, three
// edges fan to three Table blocks (Hot/Warm/Cold leads). The hot-leads
// SimTable is a zoom-aside beside the Hot leads block. All geometry from
// layout.ts; scenes render <Stage/> with state props + cam.

const MONO =
	'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

// Table block glyph — lucide Table (block-icons.tsx; module-2 port). White on
// the green #10B981 chip.
const TableGlyphW: React.FC<{size?: number}> = ({size = 22}) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke="#ffffff"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d="M12 3v18" />
		<rect width="18" height="18" x="3" y="3" rx="2" />
		<path d="M3 9h18" />
	</svg>
);

export const CONDITION_COLOR = BLOCK_COLORS.condition; // #FF752F (registry)

// ── Shared state grammar (the series' conventions) ──────────────────────────
export type BlockVis = {
	opacity?: number;
	dim?: number;
	highlighted?: boolean;
	state?: "none" | "error" | "ok";
	hidden?: boolean;
};

export const visOpacity = (v?: BlockVis) =>
	v?.hidden ? 0 : (v?.opacity ?? 1) * (1 - 0.65 * (v?.dim ?? 0));

export type EdgeVis = {progress?: number; hi?: number; opacity?: number};

const edgeColor = (hi: number, pal: Palette) =>
	interpolateColors(hi, [0, 1], [pal.wire, pal.secondary]);

/** Clamped 0..1 ramp over [t0, t1] seconds, optional easing. */
export const ramp = (t: number, t0: number, t1: number, easing?: (n: number) => number) =>
	interpolate(t, [t0, t1], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing});

/** Up over [a0,a1], back down over [b0,b1]. */
export const pulseWindow = (t: number, a0: number, a1: number, b0: number, b1: number) =>
	Math.min(ramp(t, a0, a1), 1 - ramp(t, b0, b1));

/** Interpolate the camera between two framings. */
export const camMix = (a: Cam, b: Cam, m: number): Cam => ({
	px: a.px + (b.px - a.px) * m,
	py: a.py + (b.py - a.py) * m,
	s: a.s + (b.s - a.s) * m,
});

// ── Per-branch state (the fork's vocabulary) ────────────────────────────────
export type BranchState = {
	/** 0..1 — branch-row reveal (assembly). */
	reveal?: number;
	/** 0..1 — blue "being read/checked" glow on the row + its <classify.tier>. */
	glow?: number;
	/** 0..1 — green "this branch matched" tint on the row. */
	match?: number;
	/** 0..1 — branch dims toward 0.35 (checked-not-matched / not reached). */
	dim?: number;
	/** 0..1 — the branch handle blends wire → selection blue (it fired). */
	handleGlow?: number;
	/** 0..1 — the branch row's <classify.tier> resolves to its tier value. */
	resolve?: number;
};

export type LaneState = {
	/** The Table block at this lane. */
	tbl?: BlockVis;
	edge?: EdgeVis;
	pulse?: number;
};

export type StageProps = {
	cam: Cam;
	/** 0..1 — whole-world dim toward 0.35 (the zoom-aside). */
	dim?: number;

	// ── chain ──
	start?: BlockVis;
	classify?: BlockVis;
	cond?: BlockVis;
	edge1?: EdgeVis;
	edge2?: EdgeVis;
	pulse1?: number;
	pulse2?: number;
	/** 0..1 — Classify's Messages <start.input> resolves to the lead. */
	classifyResolve?: number;
	classifyGlow?: number;

	// ── the fork ──
	branches?: Partial<Record<number, BranchState>>;
	lanes?: Partial<Record<number, LaneState>>;

	// ── the hot-leads destination table (zoom-aside) ──
	tableIn?: number;
	/** 0..1 — the new row fills (text switch at 0.5). */
	hotFillMix?: number;
	/** 0..1 — green output tint on the written row. */
	hotFillTint?: number;
};

// ── The Stage ────────────────────────────────────────────────────────────────
export const Stage: React.FC<StageProps> = ({
	cam,
	dim = 0,
	start,
	classify,
	cond,
	edge1,
	edge2,
	pulse1 = 0,
	pulse2 = 0,
	classifyResolve = 0,
	classifyGlow = 0,
	branches = {},
	lanes = {},
	tableIn = 0,
	hotFillMix = 0,
	hotFillTint = 0,
}) => {
	const pal = usePalette();
	const worldOp = 1 - 0.65 * dim;
	const camT = cameraTo(cam.px, cam.py, cam.s);

	// Classify Messages value: the <start.input> reference resolving to the lead.
	const classifyMessages =
		classifyResolve > 0 ? (
			<ResolvedTag
				tag={CLASSIFY_MESSAGES_TAG}
				value={LEAD_VALUE}
				glow={classifyGlow}
				resolve={classifyResolve}
			/>
		) : (
			<>
				Classify <Tag text={CLASSIFY_MESSAGES_TAG} glow={classifyGlow} />
			</>
		);

	// Build the Condition's branch rows. Each row's value is a JS expression:
	// `<classify.tier> === 'hot'` (the if/else-if rows). The else row has no
	// value (product renders "-"). The <classify.tier> tag can resolve to the
	// branch's tier in scene 5 (showing the Condition reading the classifier).
	const condBranches: SimBlockBranch[] = BRANCHES.map((b, i) => {
		const st = branches[i] ?? {};
		const tierExpr =
			b.label === "else" ? undefined : (
				<>
					{st.resolve && st.resolve > 0 ? (
						<ResolvedTag
							tag={CLASSIFY_TIER_TAG}
							value={`'${b.tier}'`}
							glow={st.glow ?? 0}
							resolve={st.resolve}
						/>
					) : (
						<Tag text={CLASSIFY_TIER_TAG} glow={st.glow ?? 0} />
					)}
					{` === '${b.tier}'`}
				</>
			);
		return {
			label: b.label,
			value: tierExpr,
			opacity: st.reveal ?? 1,
			glow: st.glow ?? 0,
			match: st.match ?? 0,
			dim: st.dim ?? 0,
			handleGlow: st.handleGlow ?? 0,
		};
	});

	return (
		<AbsoluteFill style={{backgroundColor: COLORS.bg}}>
			<div
				style={{
					position: "absolute",
					inset: 0,
					opacity: worldOp,
					transform: `translate(${camT.tx}px, ${camT.ty}px) scale(${cam.s})`,
					transformOrigin: "0 0",
				}}
			>
				{/* ── outer chain wires + pulses ── */}
				<svg
					width={STAGE_W}
					height={STAGE_H}
					viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
					style={{position: "absolute", inset: 0, pointerEvents: "none"}}
				>
					<g opacity={edge1?.opacity ?? 1}>
						<SimEdgePath
							x1={EDGE1.x1}
							y1={EDGE1.y}
							x2={EDGE1.x2}
							y2={EDGE1.y}
							progress={edge1?.progress ?? 1}
							color={edgeColor(edge1?.hi ?? 0, pal)}
							thickness={2.25 + 1.25 * (edge1?.hi ?? 0)}
						/>
					</g>
					<g opacity={edge2?.opacity ?? 1}>
						<SimEdgePath
							x1={EDGE2.x1}
							y1={EDGE2.y}
							x2={EDGE2.x2}
							y2={EDGE2.y}
							progress={edge2?.progress ?? 1}
							color={edgeColor(edge2?.hi ?? 0, pal)}
							thickness={2.25 + 1.25 * (edge2?.hi ?? 0)}
						/>
					</g>

					{/* ── branch fan edges (Condition handle → Table lane) ── */}
					{BRANCHES.map((_, i) => {
						const st = lanes[i] ?? {};
						const e = branchEdge(i);
						return (
							<g key={`be-${i}`} opacity={(st.edge?.opacity ?? 1) * (1 - 0.65 * (branches[i]?.dim ?? 0))}>
								<SimEdgePath
									x1={e.x1}
									y1={e.y1}
									x2={e.x2}
									y2={e.y2}
									progress={st.edge?.progress ?? 1}
									color={edgeColor(st.edge?.hi ?? 0, pal)}
									thickness={2.25 + 1.25 * (st.edge?.hi ?? 0)}
								/>
							</g>
						);
					})}
				</svg>

				{/* Branch pulses (one per matched lane) — horizontal WirePulse along
				    the branch edge (handle Ys are aligned, so the edge is straight). */}
				{BRANCHES.map((_, i) => {
					const st = lanes[i] ?? {};
					const e = branchEdge(i);
					return st.pulse && st.pulse > 0 && st.pulse < 1 ? (
						<WirePulse key={`bp-${i}`} x1={e.x1} x2={e.x2} y={e.y1} p={st.pulse} />
					) : null;
				})}
				{pulse1 > 0 && pulse1 < 1 ? (
					<WirePulse x1={EDGE1.x1} x2={EDGE1.x2} y={EDGE1.y} p={pulse1} />
				) : null}
				{pulse2 > 0 && pulse2 < 1 ? (
					<WirePulse x1={EDGE2.x1} x2={EDGE2.x2} y={EDGE2.y} p={pulse2} />
				) : null}

				{/* ── Start ── */}
				{visOpacity(start) > 0 ? (
					<div style={{position: "absolute", left: START_X, top: CHAIN_BLOCK_Y, opacity: visOpacity(start)}}>
						<SimBlock
							name="Start"
							color={BLOCK_COLORS.start}
							glyph={<StartGlyphW size={22} />}
							rows={START_ROWS}
							hideTargetHandle
							highlighted={start?.highlighted}
							state={start?.state}
						/>
					</div>
				) : null}

				{/* ── Classify (Agent) ── */}
				{visOpacity(classify) > 0 ? (
					<div style={{position: "absolute", left: CLASSIFY_X, top: CHAIN_BLOCK_Y, opacity: visOpacity(classify)}}>
						<SimBlock
							name="Classify"
							color={BLOCK_COLORS.agent}
							glyph={<AgentGlyphW size={22} />}
							rows={[
								{title: "Model", value: CLASSIFY_MODEL},
								{title: "Messages", value: classifyMessages},
							]}
							highlighted={classify?.highlighted}
							state={classify?.state}
						/>
					</div>
				) : null}

				{/* ── Condition (the fork) ── */}
				{visOpacity(cond) > 0 ? (
					<div style={{position: "absolute", left: COND_X, top: COND_Y, opacity: visOpacity(cond)}}>
						<SimBlock
							name="Condition"
							color={CONDITION_COLOR}
							glyph={<ConditionGlyphW size={22} />}
							branches={condBranches}
							highlighted={cond?.highlighted}
							state={cond?.state}
						/>
					</div>
				) : null}

				{/* ── the three Table lanes (branch targets) ── */}
				{TABLE_BLOCKS.map((tb, i) => {
					const st = lanes[i] ?? {};
					const op = visOpacity(st.tbl);
					if (op <= 0) return null;
					return (
						<div key={`tbl-${i}`} style={{position: "absolute", left: TABLE_X, top: tableBlockY(i), opacity: op}}>
							<SimBlock
								name={tb.name}
								color={BLOCK_COLORS.table}
								glyph={<TableGlyphW size={22} />}
								rows={[
									{title: "Operation", value: "Insert Row"},
									{title: "Table", value: tb.table},
									{title: "Row Data", value: TABLE_ROWDATA},
								]}
								hideSourceHandle
								highlighted={st.tbl?.highlighted}
								state={st.tbl?.state}
							/>
						</div>
					);
				})}

				{/* ── the hot-leads destination table (zoom-aside, scenes 2/6) ── */}
				{tableIn > 0 ? (
					<>
						<div style={{position: "absolute", left: HOT_TABLE_X, top: HOT_TABLE_Y, opacity: tableIn}}>
							<SimTable
								columns={HOT_COLUMNS}
								rows={hotRows(hotFillMix)}
								cellTextOpacity={hotRowTextOp(hotFillMix)}
								// The green write-tint is the table's own business: it
								// renders inside the new row's grid cells (clipped + aligned
								// by construction), pulsing then settling to residue. Never an
								// overlay div — that re-derives the cell geometry by hand.
								cellTint={(_c, r) =>
									r === HOT_NEW_ROW && hotFillTint > 0
										? {kind: "output", strength: hotFillTint}
										: null
								}
							/>
						</div>
						{/* A small "hot-leads" caption sits above the table — it's the
						    table's name, the surface this lane writes (not a sentence). */}
						<div
							style={{
								position: "absolute",
								left: HOT_TABLE_X,
								top: HOT_TABLE_Y - 44,
								opacity: tableIn,
								fontFamily: MONO,
								fontSize: 26,
								color: COLORS.textTertiary,
								whiteSpace: "nowrap",
							}}
						>
							hot-leads
						</div>
					</>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

// The destination table is seeded with 3 rows; the run appends this one.
const HOT_NEW_ROW = 3;

// Per-cell text opacity for the destination table: the new row's cells dip
// through empty as fillMix crosses 0.5 (DipSwap idiom), like market-desk's
// board fill. Seeded rows are always full.
const hotRowTextOp =
	(fillMix: number) =>
	(_col: number, row: number): number => {
		if (row !== HOT_NEW_ROW) return 1;
		if (fillMix <= 0) return 1; // empty cell, no text — opacity irrelevant
		return Math.min(1, Math.abs(fillMix - 0.5) * 4);
	};
