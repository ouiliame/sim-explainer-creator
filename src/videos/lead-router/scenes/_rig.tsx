import React from "react";
import {AbsoluteFill, interpolate, interpolateColors} from "remotion";
import {COLORS, usePalette, type Palette} from "../../../theme";
import {
	AgentGlyphW,
	BLOCK_COLORS,
	ConditionGlyphW,
	DatabaseGlyphW,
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
	AGENT_TOP,
	AGENT_X,
	AXIS_Y,
	BranchId,
	CHAIN_TOP,
	COND_TOP,
	COND_X,
	DEST_CAPTION,
	DEST_COLS,
	DEST_X,
	DEST_Y,
	EDGE_AC,
	EDGE_SA,
	START_TOP,
	START_X,
	STAGE_H,
	STAGE_W,
	TBLK_X,
	branchCenterY,
	branchEdge,
	cameraTo,
	destCellX,
	destCellY,
	tblkTop,
	type Cam,
} from "../layout";
import {
	AGENT_MODEL,
	BRANCHES,
	CLASSIFY_TAG,
	DEST_COLUMNS,
	LEAD_COL,
	SCORE_COL,
	TABLE_NAMES,
	TIER_TAG,
	destRows,
	type BranchKey,
} from "../data";

// lead-router-v1 set piece (script-v1.md). The chain Start → Agent (Classify)
// → Condition, the Condition forking three branch rows (hot / warm / cold)
// each to its own Table block (Insert Row), plus ONE destination SimTable
// surface on the right. All geometry from layout.ts; scenes render <Stage/>
// with state props + cam.

const S = 1.5;
const MONO =
	'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

export const CONDITION_COLOR = "#FF752F"; // blocks/condition.ts bgColor
export const START_COLOR = "#34B5FF"; // blocks/start_trigger.ts bgColor
export const TABLE_COLOR = "#10B981"; // blocks/table.ts bgColor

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
	interpolate(t, [t0, t1], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing,
	});

/** Up over [a0,a1], back down over [b0,b1]. */
export const pulseWindow = (t: number, a0: number, a1: number, b0: number, b1: number) =>
	Math.min(ramp(t, a0, a1), 1 - ramp(t, b0, b1));

/** Interpolate the camera between two framings. */
export const camMix = (a: Cam, b: Cam, m: number): Cam => ({
	px: a.px + (b.px - a.px) * m,
	py: a.py + (b.py - a.py) * m,
	s: a.s + (b.s - a.s) * m,
});

// ── Per-branch run state ────────────────────────────────────────────────────
export type BranchState = {
	/** 0..1 — branch-ROW reveal in the Condition block (assembly). */
	reveal?: number;
	/** 0..1 — blue tint: this branch is being checked. */
	glow?: number;
	/** 0..1 — green tint: this branch matched. */
	match?: number;
	/** 0..1 — dims the branch row toward 0.35 (not matched / never reached). */
	dim?: number;
	/** 0..1 — the branch's own source handle blends wire → selection-blue. */
	handleGlow?: number;
	/** Branch edge + its Table block (the fork target). */
	edge?: EdgeVis;
	pulse?: number;
	table?: BlockVis;
};

export type StageProps = {
	cam: Cam;
	dim?: number;

	// ── chain ──
	start?: BlockVis;
	agent?: BlockVis;
	cond?: BlockVis;
	/** 0..1 — the Agent's Messages tag (<start.input>) resolves to the lead. */
	classifyResolve?: number;
	classifyGlow?: number;
	/** The inbound lead name the Agent's <start.input> resolves to. */
	leadValue?: string;
	edgeSA?: EdgeVis;
	edgeAC?: EdgeVis;
	pulseSA?: number;
	pulseAC?: number;

	// ── the fork ──
	branches?: Partial<Record<BranchId, BranchState>>;

	// ── destination table surface ──
	/** Which branch's table is shown on the destination surface. */
	destKey?: BranchKey;
	/** 0..1 — the surface opacity (reveal). */
	destIn?: number;
	/** 0..1 — the appended lead row populates (text switches at 0.5). */
	appendMix?: number;
	/** 0..1 — green output tint on the appended row. */
	appendTint?: number;
};

// ── The Condition branch rows (built from per-branch run state) ──────────────
// The branch value is the configured expression: <agent.tier> === 'hot'. The
// trailing `else` carries no expression (renders "-", docs convention). The
// MATCH is shown by the branch's green tint at run time — never by resolving
// the tier inline (a floating value would be off-surface).
const conditionBranches = (
	branches: Partial<Record<BranchId, BranchState>>,
): SimBlockBranch[] =>
	BRANCHES.map((b, i) => {
		const st = branches[i as BranchId];
		const value =
			b.expr === null ? (
				"-"
			) : (
				<span style={{fontFamily: MONO, fontSize: 13 * S}}>
					<Tag text={TIER_TAG} glow={0} />
					<span style={{color: COLORS.textTertiary}}>{" === "}</span>
					<span style={{color: COLORS.text}}>{b.expr}</span>
				</span>
			);
		return {
			label: b.label,
			value,
			opacity: st?.reveal ?? 1,
			glow: st?.glow ?? 0,
			match: st?.match ?? 0,
			dim: st?.dim ?? 0,
			handleGlow: st?.handleGlow ?? 0,
		};
	});

// ── A Table block (one fork target) ─────────────────────────────────────────
const tableBlock = (i: BranchId) => {
	const key = BRANCHES[i].key as BranchKey;
	return [
		{title: "Operation", value: "Insert Row"},
		{title: "Table", value: TABLE_NAMES[key]},
	];
};

// ── The Stage ────────────────────────────────────────────────────────────────
export const Stage: React.FC<StageProps> = ({
	cam,
	dim = 0,
	start,
	agent,
	cond,
	classifyResolve = 0,
	classifyGlow = 0,
	leadValue,
	edgeSA,
	edgeAC,
	pulseSA = 0,
	pulseAC = 0,
	branches = {},
	destKey,
	destIn = 0,
	appendMix = 0,
	appendTint = 0,
}) => {
	const pal = usePalette();
	const worldOp = 1 - 0.65 * dim;
	const camT = cameraTo(cam.px, cam.py, cam.s);

	// Agent Messages value: Classify <start.input>, where <start.input>
	// resolves to the inbound lead once it arrives (the value the agent reads).
	const agentMessages = (
		<span style={{whiteSpace: "nowrap"}}>
			<span style={{color: COLORS.text}}>Classify </span>
			<ResolvedTag
				tag={CLASSIFY_TAG}
				value={leadValue ? `"${leadValue}"` : CLASSIFY_TAG}
				glow={classifyGlow}
				resolve={classifyResolve}
			/>
		</span>
	);

	const destSurface = destKey ?? "hot";
	const rows = destRows(destSurface, appendMix);
	const APPEND = 4;
	const textOp = (c: number, r: number) => {
		if (r === APPEND && (c === LEAD_COL || c === SCORE_COL)) {
			const dipped = appendMix <= 0 ? 0 : Math.min(1, Math.abs(appendMix - 0.5) * 4);
			return dipped;
		}
		return 1;
	};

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
				{/* ── outer wires + pulses (chain) ── */}
				<svg
					width={STAGE_W}
					height={STAGE_H}
					viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
					style={{position: "absolute", inset: 0, pointerEvents: "none"}}
				>
					<g opacity={edgeSA?.opacity ?? 1}>
						<SimEdgePath
							x1={EDGE_SA.x1}
							y1={EDGE_SA.y}
							x2={EDGE_SA.x2}
							y2={EDGE_SA.y}
							progress={edgeSA?.progress ?? 1}
							color={edgeColor(edgeSA?.hi ?? 0, pal)}
							thickness={2.25 + 1.25 * (edgeSA?.hi ?? 0)}
						/>
					</g>
					<g opacity={edgeAC?.opacity ?? 1}>
						<SimEdgePath
							x1={EDGE_AC.x1}
							y1={EDGE_AC.y}
							x2={EDGE_AC.x2}
							y2={EDGE_AC.y}
							progress={edgeAC?.progress ?? 1}
							color={edgeColor(edgeAC?.hi ?? 0, pal)}
							thickness={2.25 + 1.25 * (edgeAC?.hi ?? 0)}
						/>
					</g>

					{/* ── the three branch edges (the fork) ── */}
					{([0, 1, 2] as BranchId[]).map((i) => {
						const st = branches[i];
						const e = branchEdge(i);
						return (
							<g key={`be-${i}`} opacity={st?.edge?.opacity ?? 1}>
								<SimEdgePath
									x1={e.x1}
									y1={e.y1}
									x2={e.x2}
									y2={e.y2}
									progress={st?.edge?.progress ?? 1}
									color={edgeColor(st?.edge?.hi ?? 0, pal)}
									thickness={2.25 + 1.25 * (st?.edge?.hi ?? 0)}
								/>
							</g>
						);
					})}
				</svg>

				{/* Chain pulses (on the axis). */}
				{pulseSA > 0 && pulseSA < 1 ? (
					<WirePulse x1={EDGE_SA.x1} x2={EDGE_SA.x2} y={EDGE_SA.y} p={pulseSA} />
				) : null}
				{pulseAC > 0 && pulseAC < 1 ? (
					<WirePulse x1={EDGE_AC.x1} x2={EDGE_AC.x2} y={EDGE_AC.y} p={pulseAC} />
				) : null}

				{/* ── Start ── */}
				{visOpacity(start) > 0 ? (
					<div style={{position: "absolute", left: START_X, top: START_TOP, opacity: visOpacity(start)}}>
						<SimBlock
							name="Start"
							color={START_COLOR}
							glyph={<StartGlyphW size={22} />}
							rows={[{title: "Input", value: "Lead"}]}
							hideTargetHandle
							highlighted={start?.highlighted}
							state={start?.state}
						/>
					</div>
				) : null}

				{/* ── Agent (Classify) ── */}
				{visOpacity(agent) > 0 ? (
					<div style={{position: "absolute", left: AGENT_X, top: AGENT_TOP, opacity: visOpacity(agent)}}>
						<SimBlock
							name="Agent"
							color={BLOCK_COLORS.agent}
							glyph={<AgentGlyphW size={22} />}
							rows={[
								{title: "Model", value: AGENT_MODEL},
								{title: "Messages", value: agentMessages},
							]}
							highlighted={agent?.highlighted}
							state={agent?.state}
						/>
					</div>
				) : null}

				{/* ── Condition (the fork) ── */}
				{visOpacity(cond) > 0 ? (
					<div style={{position: "absolute", left: COND_X, top: COND_TOP, opacity: visOpacity(cond)}}>
						<SimBlock
							name="Condition"
							color={CONDITION_COLOR}
							glyph={<ConditionGlyphW size={22} />}
							branches={conditionBranches(branches)}
							highlighted={cond?.highlighted}
							state={cond?.state}
						/>
					</div>
				) : null}

				{/* ── the three Table blocks (fork targets) ── */}
				{([0, 1, 2] as BranchId[]).map((i) => {
					const st = branches[i];
					const op = visOpacity(st?.table);
					if (op <= 0) return null;
					return (
						<div key={`tb-${i}`} style={{position: "absolute", left: TBLK_X, top: tblkTop(i), opacity: op}}>
							<SimBlock
								name="Table"
								color={TABLE_COLOR}
								glyph={<DatabaseGlyphW size={22} />}
								rows={tableBlock(i)}
								hideSourceHandle
								highlighted={st?.table?.highlighted}
								state={st?.table?.state}
							/>
						</div>
					);
				})}

				{/* ── the destination table surface ── */}
				{destIn > 0 ? (
					<>
						<div
							style={{
								position: "absolute",
								left: DEST_CAPTION.x,
								top: DEST_CAPTION.y,
								opacity: destIn,
								display: "flex",
								alignItems: "center",
								gap: 10,
							}}
						>
							<div
								style={{
									width: 22,
									height: 22,
									borderRadius: 6,
									background: TABLE_COLOR,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
								}}
							>
								<DatabaseGlyphW size={15} />
							</div>
							<span style={{fontFamily: MONO, fontSize: 26, color: COLORS.textSecondary, whiteSpace: "nowrap"}}>
								{TABLE_NAMES[destSurface]}
							</span>
						</div>
						<div style={{position: "absolute", left: DEST_X, top: DEST_Y, opacity: destIn}}>
							<SimTable columns={DEST_COLUMNS} rows={rows} cellTextOpacity={textOp} />
						</div>
						{/* Green output tint on the appended row (decays to residue in-scene). */}
						{appendTint > 0 ? (
							<div
								style={{
									position: "absolute",
									left: destCellX(LEAD_COL),
									top: destCellY(APPEND),
									width: DEST_COLS * 320,
									height: 72 - 2,
									backgroundColor: `rgba(51,196,130,${0.24 * appendTint})`,
									pointerEvents: "none",
								}}
							/>
						) : null}
					</>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

// Re-export geometry helpers some scenes reach for.
export {branchCenterY, AXIS_Y, CHAIN_TOP};
