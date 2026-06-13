import React from "react";
import {AbsoluteFill, interpolate, interpolateColors} from "remotion";
import {COLORS, usePalette, type Palette} from "../../../theme";
import {
	AgentGlyphW,
	BLOCK_COLORS,
	ChatPanel,
	ConditionGlyphW,
	DipSwap,
	ResolvedTag,
	SimBlock,
	SimEdgePath,
	StartGlyphW,
	Tag,
	WirePulse,
	type ChatItem,
	type SimBlockBranch,
} from "../../../components";
import {
	AGENT_MODEL,
	BRANCH_LABELS,
	BRANCH_VALUES,
	START_INPUT_LABEL,
	START_INPUT_TAG,
	TABLE_NAMES,
	tableRows,
} from "../data";
import {
	AGENT_X,
	COND_H_TOP,
	COND_X,
	EDGE1,
	EDGE2,
	STAGE_H,
	STAGE_W,
	START_X,
	TABLE_TOP,
	TABLE_X,
	TRUNK_TOP,
	branchEdge,
	cameraTo,
	type Cam,
} from "../layout";

// lead-router-v1 set piece (script-v1.md). The router graph:
//   Start → Agent ("Classifier") → Condition (If / else if / else)
// then THREE branch edges from the Condition's branch handles to three
// Table blocks stacked to its right (hot / warm / cold). All geometry from
// layout.ts; scenes render <Stage/> with state props + cam. Nothing
// relayouts — the fork is always three branches to three Tables; what
// changes per scene is which branch matches and which Tables run.

const S = 1.5;
const MONO =
	'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

export const CONDITION_COLOR = BLOCK_COLORS.condition; // #FF752F (condition.ts)

/** Table block glyph — lucide `Table` (block-icons.tsx; the module-2 /
 *  market-desk port), white on the #10B981 chip. Verbatim product icon
 *  path — a sanctioned glyph port, not an invented surface. */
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

// ── Shared state grammar (the series' conventions) ──────────────────────────
export type BlockVis = {
	opacity?: number;
	dim?: number; // 0..1 toward 0.35
	highlighted?: boolean; // blue editing/live ring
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

// ── Per-branch run state (the fork's vocabulary) ────────────────────────────
export type BranchState = {
	/** 0..1 — blue "being checked" glow on the branch row + handle. */
	glow?: number;
	/** 0..1 — green "matched" tint on the branch row. */
	match?: number;
	/** 0..1 — dim toward 0.35 (not taken / skipped). */
	dim?: number;
	/** 0..1 — branch handle blends wire → selection-blue. */
	handleGlow?: number;
	/** 0..1 — this branch's edge draws / heats. */
	edge?: EdgeVis;
	/** 0..1 — a pulse crossing this branch's edge. */
	pulse?: number;
};

export type StageProps = {
	cam: Cam;
	/** 0..1 — whole-world dim toward 0.35 (the chat aside). */
	dim?: number;

	// ── trunk blocks ──
	start?: BlockVis;
	agent?: BlockVis;
	cond?: BlockVis;
	/** Start input row: 0 = label ("Lead"), 1 = the resolved lead payload. */
	startSwap?: number;
	/** The resolved lead text the Start row swaps to (and the chat shows). */
	leadText?: string;
	/** Agent Messages <start.input> tag: glow + resolve (to leadText). */
	inputTag?: {glow?: number; resolve?: number};

	// ── trunk edges + pulses ──
	edge1?: EdgeVis;
	edge2?: EdgeVis;
	pulse1?: number;
	pulse2?: number;

	// ── the fork (three Tables, three branches) ──
	branches?: Partial<Record<0 | 1 | 2, BranchState>>;
	/** Per-Table visual state (index 0=hot,1=warm,2=cold). */
	tables?: Partial<Record<0 | 1 | 2, BlockVis>>;
	/** Per-Table: 0..1 green output tint on its Insert rows (it wrote). */
	tableWrite?: Partial<Record<0 | 1 | 2, number>>;

	// ── agent-anatomy chat aside (scenes 4, 8) ──
	chat?: {
		opacity?: number;
		slide?: number;
		phase?: number;
		items: ChatItem[];
	};
};

// ── The Stage ────────────────────────────────────────────────────────────────
export const Stage: React.FC<StageProps> = ({
	cam,
	dim = 0,
	start,
	agent,
	cond,
	startSwap = 0,
	leadText = "",
	inputTag,
	edge1,
	edge2,
	pulse1 = 0,
	pulse2 = 0,
	branches = {},
	tables = {},
	tableWrite = {},
	chat,
}) => {
	const pal = usePalette();
	const worldOp = 1 - 0.65 * dim;
	const camT = cameraTo(cam.px, cam.py, cam.s);

	// Agent Messages value: "Classify <start.input>" — the tag glows / resolves.
	const tagResolve = inputTag?.resolve ?? 0;
	const agentMessages = (
		<span>
			{"Classify "}
			{tagResolve > 0 ? (
				<ResolvedTag
					tag={START_INPUT_TAG}
					value={`[${leadText}]`}
					glow={inputTag?.glow ?? 0}
					resolve={tagResolve}
				/>
			) : (
				<Tag text={START_INPUT_TAG} glow={inputTag?.glow ?? 0} />
			)}
		</span>
	);

	// Condition branch rows (the fork). Each carries its own glow / match /
	// dim / handleGlow — the SimBlock renders the per-branch source handle.
	const condBranches: SimBlockBranch[] = [0, 1, 2].map((i) => {
		const b = branches[i as 0 | 1 | 2];
		return {
			label: BRANCH_LABELS[i],
			value: BRANCH_VALUES[i] ? (
				<span style={{fontFamily: MONO, fontSize: 13 * S}}>{BRANCH_VALUES[i]}</span>
			) : undefined,
			glow: b?.glow ?? 0,
			match: b?.match ?? 0,
			dim: b?.dim ?? 0,
			handleGlow: b?.handleGlow ?? 0,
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
				{/* ── trunk + branch wires (one SVG layer behind the blocks) ── */}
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
					{/* three branch edges, Condition handle i → Table i */}
					{[0, 1, 2].map((i) => {
						const b = branches[i as 0 | 1 | 2];
						const e = branchEdge(i);
						return (
							<g key={`bedge-${i}`} opacity={b?.edge?.opacity ?? 1}>
								<SimEdgePath
									x1={e.x1}
									y1={e.y1}
									x2={e.x2}
									y2={e.y2}
									progress={b?.edge?.progress ?? 1}
									color={edgeColor(b?.edge?.hi ?? 0, pal)}
									thickness={2.25 + 1.25 * (b?.edge?.hi ?? 0)}
								/>
							</g>
						);
					})}
				</svg>

				{/* trunk pulses (straight horizontal segments) */}
				{pulse1 > 0 && pulse1 < 1 ? (
					<WirePulse x1={EDGE1.x1} x2={EDGE1.x2} y={EDGE1.y} p={pulse1} />
				) : null}
				{pulse2 > 0 && pulse2 < 1 ? (
					<WirePulse x1={EDGE2.x1} x2={EDGE2.x2} y={EDGE2.y} p={pulse2} />
				) : null}
				{/* branch pulses ride a horizontal approximation toward each Table
				    (the branch edge's terminal run is horizontal; the streak lives on
				    that final segment). */}
				{[0, 1, 2].map((i) => {
					const b = branches[i as 0 | 1 | 2];
					const p = b?.pulse ?? 0;
					if (p <= 0 || p >= 1) return null;
					const e = branchEdge(i);
					const midX = (e.x1 + e.x2) / 2;
					return <WirePulse key={`bpulse-${i}`} x1={midX} x2={e.x2} y={e.y2} p={p} />;
				})}

				{/* ── Start ── */}
				{visOpacity(start) > 0 ? (
					<div style={{position: "absolute", left: START_X, top: TRUNK_TOP, opacity: visOpacity(start)}}>
						<SimBlock
							name="Start"
							color={BLOCK_COLORS.start}
							glyph={<StartGlyphW size={22} />}
							rows={[
								{
									title: "Input",
									value: <DipSwap a={START_INPUT_LABEL} b={leadText} mix={startSwap} />,
								},
							]}
							hideTargetHandle
							highlighted={start?.highlighted}
							state={start?.state}
						/>
					</div>
				) : null}

				{/* ── Agent (Classifier) ── */}
				{visOpacity(agent) > 0 ? (
					<div style={{position: "absolute", left: AGENT_X, top: TRUNK_TOP, opacity: visOpacity(agent)}}>
						<SimBlock
							name="Classifier"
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
					<div style={{position: "absolute", left: COND_X, top: COND_H_TOP, opacity: visOpacity(cond)}}>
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

				{/* ── the three Table blocks (hot / warm / cold) ── */}
				{[0, 1, 2].map((i) => {
					const v = tables[i as 0 | 1 | 2];
					if (visOpacity(v) <= 0) return null;
					const write = tableWrite[i as 0 | 1 | 2] ?? 0;
					const rows = tableRows(i).map((r) => ({...r, glow: write}));
					return (
						<div
							key={`table-${i}`}
							style={{position: "absolute", left: TABLE_X, top: TABLE_TOP[i], opacity: visOpacity(v)}}
						>
							<SimBlock
								name={TABLE_NAMES[i]}
								color={BLOCK_COLORS.table}
								glyph={<TableGlyphW size={22} />}
								rows={rows}
								hideSourceHandle
								highlighted={v?.highlighted}
								state={v?.state}
							/>
						</div>
					);
				})}
			</div>

			{/* ── agent-anatomy chat aside (viewport space, over the dimmed world) ── */}
			{chat && (chat.opacity ?? 1) > 0 ? (
				<ChatPanel
					x={CHAT_VX}
					y={CHAT_VY}
					w={620}
					opacity={chat.opacity ?? 1}
					slide={chat.slide ?? 1}
					phase={chat.phase ?? 0}
					title="Classifier"
					items={chat.items}
				/>
			) : null}
		</AbsoluteFill>
	);
};

// Chat panel viewport position (right of frame, over the dimmed graph;
// zoom-aside grammar — sibling overlay, no connector lines).
const CHAT_VX = 1140;
const CHAT_VY = 250;
