import React from "react";
import {AbsoluteFill, interpolate, interpolateColors} from "remotion";
import {COLORS, usePalette, type Palette} from "../../../theme";
import {
	AgentGlyphW,
	BLOCK_COLORS,
	ChatPanel,
	ResolvedTag,
	ScheduleGlyphW,
	SimBlock,
	SimEdgePath,
	SimTable,
	Tag,
	WirePulse,
	DipSwap,
	simEdgeD,
	type ChatItem,
	type SimColumn,
} from "../../../components";
import {
	CARD_W,
	CELL_H,
	CHAIN_BLOCK_Y,
	COL_W,
	CONT_H,
	CONT_HEADER_H,
	CONT_W,
	CONT_X,
	CONT_Y,
	EDGE1,
	EDGE2,
	CLS_X,
	UPD_X,
	PILL_FONT,
	PILL_H,
	PILL_HANDLE_H,
	PILL_HANDLE_W,
	PILL_LINE_H,
	PILL_W,
	PILL_X,
	PILL_Y,
	SCHED_PILL,
	SCHED_X,
	TICKETS_X,
	STAGE_H,
	STAGE_W,
	TABLE_X,
	TABLE_Y,
	cameraTo,
	cellX,
	cellY,
	laneEdge,
	laneTop,
	pillEdge,
	type Cam,
	type LaneId,
} from "../layout";
import {
	CATEGORY_COL,
	URGENCY_COL,
	CLASSIFIER_MESSAGES,
	CLASSIFIER_MODEL,
	CURRENT_ITEM_TAG,
	CURRENT_ITEM_VALUE,
	ITEMS_REF,
	NEXT_AFTER,
	NEXT_BEFORE,
	RESPONSE_FORMAT,
	SCHED_PHRASE,
	SCHED_ROWS,
	TICKETS_ROWS,
	TICKETS as TICKET_DATA,
	TICKET_COLUMNS,
	UPDATE_ROWS,
} from "../data";

// support-triage-v1 set piece (script-v1.md). The `tickets` SimTable over
// the chain Schedule → Tickets (Query Rows) → Triage (Parallel container
// holding ONE classifier lane Classifier → Update Ticket; the four ghost
// instances exist only at runtime fan > 0). All geometry from layout.ts;
// scenes render <Stage/> with state props + cam. Ported from the
// market-desk #1 build, swapping the mechanism to ticket classification
// and adding the agent-chat interior aside (scene 7).

const S = 1.5;
const FONT =
	'ui-sans-serif, -apple-system, system-ui, "Segoe UI", Helvetica, Arial, sans-serif';
const MONO =
	'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

export const PARALLEL_COLOR = "#FEE12B"; // subflows/parallel/parallel-config.ts
// Agent chip = var(--brand) (apps/sim/blocks/blocks/agent.ts bgColor) =
// #701ffc dark. The harness CLAUDE.md flags #33C482 (market-desk's
// BLOCK_COLORS.agent) as stale docs green — use the brand purple.
export const AGENT_COLOR = COLORS.brand;

// ── Glyphs (verbatim product icon paths) ─────────────────────────────────────

/** Table block glyph — lucide `Table` (block-icons.tsx; module-2's port). */
export const TableGlyphW: React.FC<{size?: number}> = ({size = 22}) => (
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

/** Parallel container glyph — lucide SplitIcon (the app's own container
 *  icon, subflows/parallel/parallel-config.ts). Renders DARK on the light
 *  #FEE12B chip per the product's luminance rule (iconClassFor). */
export const SplitGlyph: React.FC<{size?: number; color?: string}> = ({
	size = 24,
	color = "#1c1c1c",
}) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d="M16 3h5v5" />
		<path d="M8 3H3v5" />
		<path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3" />
		<path d="m15 9 6-6" />
	</svg>
);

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

// ── PathPulse: a light streak riding a SMOOTH-STEP edge (the inner fan
// wires curve). Motion helper, not a surface — same status as the glyph
// ports (market-desk imported this from the loops rig; the harness's
// src/components only ships the straight WirePulse, so it's ported here).
// vocab-ok: data-travel light on a curved edge; rides simEdgeD's geometry.
export const PathPulse: React.FC<{
	x1: number;
	y1: number;
	x2: number;
	y2: number;
	p: number;
	radius?: number;
}> = ({x1, y1, x2, y2, p, radius = 12}) => {
	if (p <= 0 || p >= 1) return null;
	const {d, len} = simEdgeD(x1, y1, x2, y2, radius);
	const dash = 70;
	const head = len * p;
	const tail = Math.max(0, head - dash);
	const op = p > 0.82 ? (1 - p) / 0.18 : 1;
	return (
		<path
			d={d}
			fill="none"
			stroke="#33b4ff"
			strokeWidth={3}
			strokeLinecap="round"
			strokeDasharray={`${head - tail} 99999`}
			strokeDashoffset={-tail}
			style={{opacity: op}}
		/>
	);
};

// ── Lane state ───────────────────────────────────────────────────────────────
export type LaneState = {
	cls?: BlockVis;
	upd?: BlockVis;
	edgeIn?: EdgeVis;
	edgeA?: EdgeVis;
	pulseIn?: number;
	pulseA?: number;
};

export type StageProps = {
	cam: Cam;
	/** 0..1 — whole-world dim toward 0.35 (the editor-card / chat aside). */
	dim?: number;

	// ── table ──
	tableIn?: number;
	rowTextReveal?: (row: number) => number;
	/** 0..1 per row — category/urgency fill (text switch at 0.5). */
	fillMix?: (row: number) => number;
	/** 0..1 per row — green output tint on the written cells. */
	fillTint?: (row: number) => number;
	/** Extra residue on the urgency cell of high-urgency rows (0..1). */
	urgentTint?: (row: number) => number;
	/** Product range-selection treatment, 0..1 per cell. */
	cellHi?: (col: number, row: number) => number;

	// ── chain ──
	sched?: BlockVis;
	tickets?: BlockVis;
	cont?: BlockVis;
	edge1?: EdgeVis;
	edge2?: EdgeVis;
	pulse1?: number;
	pulse2?: number;
	pill?: {reveal?: number; swap?: number; dimmed?: number};

	// ── container interior (ONE lane on canvas; fan is runtime only) ──
	/** 0..1 — the runtime fan (0 = single lane, 1 = five instances). */
	fan?: number;
	/** 0..1 — blue blip ring on the inner Start pill. */
	pillBlip?: number;
	lanes?: Partial<Record<LaneId, LaneState>>;
	/** The followed lane's <parallel.currentItem> reference. */
	laneTag?: {glow?: number; resolve?: number};
};

// ── The schedule pill (deployment marker, schedules grammar) ────────────────
// vocab-ok: port of the product's armed-schedule pill (schedules-grammar;
// market-desk SchedulePill precedent — same anatomy, green live dot +
// cronstrue phrase + schedule-info Next: caption).
const SchedulePill: React.FC<{reveal?: number; swap?: number; dimmed?: number}> = ({
	reveal = 1,
	swap = 0,
	dimmed = 0,
}) => {
	if (reveal <= 0) return null;
	return (
		<div
			style={{
				position: "absolute",
				left: SCHED_PILL.cx,
				top: SCHED_PILL.y + (1 - reveal) * 14,
				transform: "translateX(-50%)",
				opacity: reveal * (1 - 0.65 * dimmed),
				display: "flex",
				alignItems: "center",
				gap: 12,
				backgroundColor: "#232323",
				border: "1px solid #3d3d3d",
				borderRadius: 999,
				padding: "9px 20px",
				whiteSpace: "nowrap",
			}}
		>
			<div style={{width: 9, height: 9, borderRadius: 99, backgroundColor: "#22c55e"}} />
			<span style={{fontFamily: MONO, fontSize: 20, color: "#cccccc"}}>
				{SCHED_PHRASE}
				{" · Next: "}
				<DipSwap a={NEXT_BEFORE} b={NEXT_AFTER} mix={swap} />
			</span>
		</div>
	);
};

// ── The Triage container (docs preview-container-node port) ─────────────────
// vocab-ok: port of the docs' preview-container-node (the market-desk
// DeskContainer, re-identified as Triage). The container sizes to its
// contents and bounds its own fan — overflow is unrepresentable.
const TriageContainer: React.FC<{
	vis?: BlockVis;
	pillBlip?: number;
	children?: React.ReactNode;
}> = ({vis, pillBlip = 0, children}) => {
	const pal = usePalette();
	const op = visOpacity(vis);
	if (op <= 0) return null;
	const state = vis?.state ?? "none";
	const ringColor = state === "error" ? "#ef4444" : state === "ok" ? "#22c55e" : COLORS.secondary;
	const showRing = vis?.highlighted || state !== "none";
	const fill = pal.bg === "#1b1b1b" ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)";

	return (
		<div style={{position: "absolute", left: CONT_X, top: CONT_Y, width: CONT_W, height: CONT_H, opacity: op}}>
			{/* Target handle (left, vertical center) */}
			<div
				style={{
					position: "absolute",
					left: -8 * S,
					top: CONT_H / 2 - 10 * S,
					width: 7 * S,
					height: 20 * S,
					backgroundColor: COLORS.wire,
					borderRadius: `${2 * S}px 0 0 ${2 * S}px`,
				}}
			/>
			{/* Source handle (right, vertical center) */}
			<div
				style={{
					position: "absolute",
					right: -8 * S,
					top: CONT_H / 2 - 10 * S,
					width: 7 * S,
					height: 20 * S,
					backgroundColor: COLORS.wire,
					borderRadius: `0 ${2 * S}px ${2 * S}px 0`,
				}}
			/>

			<div
				style={{
					width: "100%",
					height: "100%",
					border: `1px solid ${COLORS.border1}`,
					borderRadius: 8 * S,
					backgroundColor: fill,
					boxSizing: "border-box",
					overflow: "hidden",
				}}
			>
				{/* Header: yellow Split chip + Triage */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: 10 * S,
						height: CONT_HEADER_H,
						boxSizing: "border-box",
						padding: `0 ${12 * S}px 0 ${8 * S}px`,
						borderBottom: `1px solid ${COLORS.border1}`,
						backgroundColor: COLORS.surface3,
					}}
				>
					<div
						style={{
							width: 24 * S,
							height: 24 * S,
							borderRadius: 6 * S,
							background: PARALLEL_COLOR,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							flexShrink: 0,
						}}
					>
						<SplitGlyph size={16 * S} />
					</div>
					<span style={{fontFamily: FONT, fontWeight: 500, fontSize: 16 * S, color: COLORS.text}}>
						Triage
					</span>
				</div>
			</div>

			{/* Inner Start pill (absolute over the body, like the product) */}
			<div
				style={{
					position: "absolute",
					left: PILL_X - CONT_X,
					top: PILL_Y - CONT_Y,
					width: PILL_W,
					height: PILL_H,
					boxSizing: "border-box",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					borderRadius: 8 * S,
					border: `1px solid ${COLORS.border1}`,
					backgroundColor: COLORS.surface2,
				}}
			>
				<span
					style={{
						fontFamily: FONT,
						fontWeight: 500,
						fontSize: PILL_FONT,
						lineHeight: `${PILL_LINE_H}px`,
						color: COLORS.text,
					}}
				>
					Start
				</span>
				<div
					style={{
						position: "absolute",
						right: -8 * S,
						top: PILL_H / 2 - PILL_HANDLE_H / 2,
						width: PILL_HANDLE_W,
						height: PILL_HANDLE_H,
						backgroundColor: COLORS.wire,
						borderRadius: `0 ${2 * S}px ${2 * S}px 0`,
					}}
				/>
				{pillBlip > 0 ? (
					<div
						style={{
							position: "absolute",
							inset: 0,
							borderRadius: 8 * S,
							boxShadow: `inset 0 0 0 ${1.75 * S}px ${COLORS.secondary}`,
							opacity: pillBlip,
						}}
					/>
				) : null}
			</div>

			{children}

			{showRing ? (
				<div
					style={{
						position: "absolute",
						inset: 0,
						borderRadius: 8 * S,
						boxShadow: `inset 0 0 0 ${1.75 * S}px ${ringColor}`,
						pointerEvents: "none",
					}}
				/>
			) : null}
		</div>
	);
};

// ── Ghost instance block (runtime fan only; header-only SimBlock) ───────────
const ghostBlock = (
	key: string,
	x: number,
	top: number,
	name: string,
	color: string,
	glyph: React.ReactNode,
	vis: BlockVis | undefined,
	extra: number,
	hideSource: boolean,
) => {
	const op = visOpacity(vis) * extra;
	return op <= 0 ? null : (
		<div key={key} style={{position: "absolute", left: x - CONT_X, top: top - CONT_Y, opacity: op}}>
			<SimBlock
				name={name}
				color={color}
				glyph={glyph}
				hideSourceHandle={hideSource}
				highlighted={vis?.highlighted}
				state={vis?.state}
			/>
		</div>
	);
};

// Per-row cell content for the table (id/subject pre-seeded;
// category/urgency fill at mix ≥ 0.5).
const ticketRows = (fillMix: (row: number) => number): {text?: string}[][] =>
	TICKET_DATA.map((tk, r) => {
		const filled = fillMix(r) >= 0.5;
		return [
			{text: tk.id},
			{text: tk.subject},
			{text: filled ? tk.category : ""},
			{text: filled ? tk.urgency : ""},
		];
	});

// ── The Stage ────────────────────────────────────────────────────────────────
export const Stage: React.FC<StageProps> = ({
	cam,
	dim = 0,
	tableIn = 1,
	rowTextReveal,
	fillMix,
	fillTint,
	urgentTint,
	cellHi,
	sched,
	tickets,
	cont,
	edge1,
	edge2,
	pulse1 = 0,
	pulse2 = 0,
	pill,
	fan = 0,
	pillBlip = 0,
	lanes = {},
	laneTag,
}) => {
	const pal = usePalette();
	const worldOp = 1 - 0.65 * dim;
	const camT = cameraTo(cam.px, cam.py, cam.s);

	const mixFor = (r: number) => (fillMix ? fillMix(r) : 0);
	const rows = ticketRows(mixFor);
	const textOp = (c: number, r: number) => {
		const reveal = rowTextReveal ? rowTextReveal(r) : 1;
		if (c === CATEGORY_COL || c === URGENCY_COL) {
			const mix = mixFor(r);
			const dipped = mix <= 0 ? 1 : Math.min(1, Math.abs(mix - 0.5) * 4);
			return reveal * dipped;
		}
		return reveal;
	};

	// The followed lane's Messages value — `Classify <parallel.currentItem>`.
	// The tag resolves to the literal ticket as the lane is handed its item.
	const tagResolve = laneTag?.resolve ?? 0;
	const anaMessages = (
		<span style={{whiteSpace: "nowrap"}}>
			{CLASSIFIER_MESSAGES}{" "}
			{tagResolve > 0 ? (
				<ResolvedTag
					tag={CURRENT_ITEM_TAG}
					value={CURRENT_ITEM_VALUE}
					glow={laneTag?.glow ?? 0}
					resolve={tagResolve}
				/>
			) : (
				<Tag text={CURRENT_ITEM_TAG} glow={laneTag?.glow ?? 0} />
			)}
		</span>
	);

	const midLane = lanes[2];

	// Inner edges for one lane (drawn inside the container's SVG).
	const laneEdges = (lane: LaneId, extra: number) => {
		const st = lanes[lane];
		const eIn = pillEdge(lane, fan);
		const eA = laneEdge(lane, fan);
		return (
			<g key={`edges-${lane}`}>
				<g opacity={(st?.edgeIn?.opacity ?? 1) * extra}>
					<SimEdgePath
						x1={eIn.x1}
						y1={eIn.y1}
						x2={eIn.x2}
						y2={eIn.y2}
						progress={st?.edgeIn?.progress ?? 1}
						color={edgeColor(st?.edgeIn?.hi ?? 0, pal)}
						thickness={2.25 + 1.25 * (st?.edgeIn?.hi ?? 0)}
					/>
				</g>
				<g opacity={(st?.edgeA?.opacity ?? 1) * extra}>
					<SimEdgePath
						x1={eA.x1}
						y1={eA.y}
						x2={eA.x2}
						y2={eA.y}
						progress={st?.edgeA?.progress ?? 1}
						color={edgeColor(st?.edgeA?.hi ?? 0, pal)}
						thickness={2.25 + 1.25 * (st?.edgeA?.hi ?? 0)}
					/>
				</g>
				<PathPulse x1={eIn.x1} y1={eIn.y1} x2={eIn.x2} y2={eIn.y2} p={st?.pulseIn ?? 0} />
				<PathPulse x1={eA.x1} y1={eA.y} x2={eA.x2} y2={eA.y} p={st?.pulseA ?? 0} />
			</g>
		);
	};

	const ghostLane = (lane: LaneId) => {
		const st = lanes[lane];
		const top = laneTop(lane, fan);
		return (
			<React.Fragment key={`lane-${lane}`}>
				{ghostBlock(`cls-${lane}`, CLS_X, top, "Classifier", AGENT_COLOR, <AgentGlyphW size={22} />, st?.cls, fan, false)}
				{ghostBlock(`upd-${lane}`, UPD_X, top, "Update Ticket", BLOCK_COLORS.table, <TableGlyphW size={22} />, st?.upd, fan, true)}
			</React.Fragment>
		);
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
				{/* ── the tickets table ── */}
				{tableIn > 0 ? (
					<div style={{position: "absolute", left: TABLE_X, top: TABLE_Y, opacity: tableIn}}>
						<SimTable
							columns={TICKET_COLUMNS as SimColumn[]}
							rows={rows}
							cellHighlight={cellHi}
							cellTextOpacity={textOp}
						/>
					</div>
				) : null}

				{/* Green output tint on written cells (category + urgency);
				    high-urgency rows keep a stronger urgency-cell residue. */}
				{fillTint
					? rows.map((_, r) => {
							const tint = fillTint(r);
							if (tint <= 0) return null;
							return (
								<div
									key={`tint-${r}`}
									style={{
										position: "absolute",
										left: cellX(CATEGORY_COL),
										top: cellY(r),
										width: 2 * COL_W,
										height: CELL_H - 2,
										backgroundColor: `rgba(51,196,130,${0.22 * tint})`,
										pointerEvents: "none",
									}}
								/>
							);
						})
					: null}
				{urgentTint
					? rows.map((_, r) => {
							const tint = urgentTint(r);
							if (tint <= 0) return null;
							return (
								<div
									key={`urg-${r}`}
									style={{
										position: "absolute",
										left: cellX(URGENCY_COL),
										top: cellY(r),
										width: COL_W,
										height: CELL_H - 2,
										backgroundColor: `rgba(51,196,130,${0.3 * tint})`,
										pointerEvents: "none",
									}}
								/>
							);
						})
					: null}

				{/* ── outer wires + pulses ── */}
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
				</svg>
				{pulse1 > 0 && pulse1 < 1 ? (
					<WirePulse x1={EDGE1.x1} x2={EDGE1.x2} y={EDGE1.y} p={pulse1} />
				) : null}
				{pulse2 > 0 && pulse2 < 1 ? (
					<WirePulse x1={EDGE2.x1} x2={EDGE2.x2} y={EDGE2.y} p={pulse2} />
				) : null}

				{/* ── the armed-schedule pill ── */}
				{pill ? <SchedulePill {...pill} /> : null}

				{/* ── Schedule ── */}
				{visOpacity(sched) > 0 ? (
					<div style={{position: "absolute", left: SCHED_X, top: CHAIN_BLOCK_Y, opacity: visOpacity(sched)}}>
						<SimBlock
							name="Schedule"
							color={BLOCK_COLORS.schedule}
							glyph={<ScheduleGlyphW size={22} />}
							rows={SCHED_ROWS}
							hideTargetHandle
							highlighted={sched?.highlighted}
							state={sched?.state}
						/>
					</div>
				) : null}

				{/* ── Tickets (Query Rows) ── */}
				{visOpacity(tickets) > 0 ? (
					<div style={{position: "absolute", left: TICKETS_X, top: CHAIN_BLOCK_Y, opacity: visOpacity(tickets)}}>
						<SimBlock
							name="Tickets"
							color={BLOCK_COLORS.table}
							glyph={<TableGlyphW size={22} />}
							rows={TICKETS_ROWS}
							highlighted={tickets?.highlighted}
							state={tickets?.state}
						/>
					</div>
				) : null}

				{/* ── the Triage container + the lane ── */}
				<TriageContainer vis={cont} pillBlip={pillBlip}>
					{/* Inner edges + pulses, clipped to the container box. */}
					<svg
						width={CONT_W}
						height={CONT_H}
						viewBox={`${CONT_X} ${CONT_Y} ${CONT_W} ${CONT_H}`}
						style={{position: "absolute", inset: 0, pointerEvents: "none"}}
					>
						{fan > 0 ? ([0, 1, 3, 4] as LaneId[]).map((l) => laneEdges(l, fan)) : null}
						{laneEdges(2, 1)}
					</svg>

					{/* Ghost instances (RUNTIME fan only: header-only pairs). */}
					{fan > 0 ? ([0, 1, 3, 4] as LaneId[]).map(ghostLane) : null}

					{/* The followed lane (full rows) — the canvas's ONE lane. */}
					<div style={{position: "absolute", left: CLS_X - CONT_X, top: laneTop(2, fan) - CONT_Y, opacity: visOpacity(midLane?.cls)}}>
						<SimBlock
							name="Classifier"
							color={AGENT_COLOR}
							glyph={<AgentGlyphW size={22} />}
							rows={[
								{title: "Messages", value: anaMessages},
								{title: "Model", value: CLASSIFIER_MODEL},
								{title: "Response Format", value: RESPONSE_FORMAT},
							]}
							highlighted={midLane?.cls?.highlighted}
							state={midLane?.cls?.state}
						/>
					</div>
					<div style={{position: "absolute", left: UPD_X - CONT_X, top: laneTop(2, fan) - CONT_Y, opacity: visOpacity(midLane?.upd)}}>
						<SimBlock
							name="Update Ticket"
							color={BLOCK_COLORS.table}
							glyph={<TableGlyphW size={22} />}
							rows={UPDATE_ROWS}
							hideSourceHandle
							highlighted={midLane?.upd?.highlighted}
							state={midLane?.upd?.state}
						/>
					</div>
				</TriageContainer>
			</div>
		</AbsoluteFill>
	);
};

// ── The Triage editor card (scene 3 zoom-aside) ─────────────────────────────
// Labels verbatim from the product's subflow editor: "Parallel Type" /
// "Parallel Each" / "Parallel Items"; the items value is the wiring
// reference <tickets.rows>. Rendered in VIEWPORT space, as a sibling
// overlay above the dimmed world (zoom-aside archetype; no connector lines).
const CARD_VX = 1290;
const CARD_VY = 300;

// vocab-ok: port of the product's subflow-editor panel (zoom-aside grammar;
// market-desk DeskConfigCard precedent — same anatomy, Triage identity).
export const TriageConfigCard: React.FC<{
	opacity: number;
	slide: number; // 0 = in place, 1 = offscreen-right offset
	itemsGlow?: number;
}> = ({opacity, slide, itemsGlow = 0}) => {
	if (opacity <= 0) return null;
	return (
		<div
			style={{
				position: "absolute",
				left: CARD_VX + 80 * slide,
				top: CARD_VY,
				width: CARD_W,
				opacity,
				backgroundColor: COLORS.surface1,
				border: `1px solid ${COLORS.border1}`,
				borderRadius: 8 * S,
				boxShadow: "0 12px 40px rgba(0,0,0,0.4)",
				overflow: "hidden",
			}}
		>
			{/* Header — chip + block name, like the panel's title row */}
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: 10 * S,
					padding: `${10 * S}px ${14 * S}px`,
					borderBottom: `1px solid ${COLORS.border1}`,
					backgroundColor: COLORS.surface3,
				}}
			>
				<div
					style={{
						width: 24 * S,
						height: 24 * S,
						borderRadius: 6 * S,
						background: PARALLEL_COLOR,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<SplitGlyph size={16 * S} />
				</div>
				<span style={{fontFamily: FONT, fontWeight: 500, fontSize: 16 * S, color: COLORS.text}}>
					Triage
				</span>
			</div>
			<div style={{padding: `${14 * S}px ${14 * S}px ${16 * S}px`}}>
				<div style={{fontFamily: FONT, fontSize: 13 * S, color: COLORS.textTertiary, marginBottom: 8}}>
					Parallel Type
				</div>
				<div
					style={{
						fontFamily: FONT,
						fontSize: 14 * S,
						color: COLORS.text,
						padding: `${8 * S}px ${10 * S}px`,
						border: `1px solid ${COLORS.border1}`,
						borderRadius: 6 * S,
						backgroundColor: COLORS.surface2,
						marginBottom: 14 * S,
					}}
				>
					Parallel Each
				</div>
				<div style={{fontFamily: FONT, fontSize: 13 * S, color: COLORS.textTertiary, marginBottom: 8}}>
					Parallel Items
				</div>
				<div
					style={{
						fontFamily: MONO,
						fontSize: 14 * S,
						padding: `${8 * S}px ${10 * S}px`,
						border: `1px solid ${COLORS.border1}`,
						borderRadius: 6 * S,
						backgroundColor: COLORS.surface2,
					}}
				>
					<Tag text={ITEMS_REF} glow={itemsGlow} />
				</div>
			</div>
		</div>
	);
};

// ── The classifier chat aside (scene 7 — agent-anatomy grammar) ─────────────
// The Classifier block is the platform's most confusing primitive, so when
// the lesson is the agent DECIDING, a chat shows what's happening inside it.
// Composed from the shared ChatPanel (a real surface): the ticket subject as
// the user message → thinking dots → the assistant bubble returning the
// structured {category, urgency}. Synced same-frame to the lane settling;
// no connector lines. Rendered in VIEWPORT space beside the dimmed lane.
const CHAT_VX = 1080;
const CHAT_VY = 250;

export const ClassifierChat: React.FC<{
	opacity: number;
	slide: number;
	phase: number;
	userReveal: number;
	thinkReveal: number;
	answerReveal: number;
	resultReveal: number;
}> = ({opacity, slide, phase, userReveal, thinkReveal, answerReveal, resultReveal}) => {
	if (opacity <= 0) return null;
	const items: ChatItem[] = [
		{
			kind: "user",
			reveal: userReveal,
			content: "Classify this ticket:  Refund not received",
		},
		// Thinking dots are present only while the answer hasn't landed.
		{kind: "thinking", reveal: thinkReveal},
		{
			kind: "assistant",
			reveal: answerReveal,
			content: (
				<span style={{fontFamily: MONO, fontSize: 19}}>
					{"{ "}
					<span style={{color: COLORS.textTertiary}}>category</span>
					{": "}
					<span style={{color: "#33b4ff"}}>"billing"</span>
					{",  "}
					<span style={{color: COLORS.textTertiary}}>urgency</span>
					{": "}
					<span style={{color: "#33c482"}}>"high"</span>
					{" }"}
				</span>
			),
		},
		{
			kind: "result",
			reveal: resultReveal,
			text: "Structured output → Update Ticket",
		},
	];
	return (
		<ChatPanel
			x={CHAT_VX + 80 * slide}
			y={CHAT_VY}
			w={620}
			minBodyH={300}
			opacity={opacity}
			slide={1}
			title="Classifier"
			phase={phase}
			items={items}
		/>
	);
};
