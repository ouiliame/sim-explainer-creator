import React from "react";
import {AbsoluteFill, interpolate, interpolateColors} from "remotion";
import {COLORS, usePalette, type Palette} from "../../../theme";
import {
	AgentGlyphW,
	BLOCK_COLORS,
	DatabaseGlyphW,
	DipSwap,
	OutputBundle,
	ResolvedTag,
	ResponseGlyphW,
	SimBlock,
	SimEdgePath,
	SimTable,
	SlackGlyphW,
	StartGlyphW,
	Tag,
	WirePulse,
	simEdgeD,
	type OutputLogRow,
	type OutputNode,
} from "../../../components";
import {
	AGENT_X,
	AGENT2_TOP,
	AGENT2_X,
	AGENT_TOP,
	AXIS_Y,
	BLOCK_W,
	BRANCH_X,
	cameraTo,
	EDGE_AGENT_SLACK,
	EDGE_AGENT_TABLE,
	EDGE_SLACK_RESP,
	EDGE_START_AGENT,
	EDGE_TABLE_RESP,
	GRID_X,
	GRID_Y,
	KB_TOP,
	KB_X,
	RESP_TOP,
	RESP_X,
	SLACK_TOP,
	START_TOP,
	START_X,
	STAGE_H,
	STAGE_W,
	TBL_TOP,
	type Cam,
} from "../layout";
import {
	AGENT_CATEGORY_TAG,
	AGENT_FORMAT,
	AGENT_MODEL,
	CATEGORY_VALUE,
	GRID_BASE_ROWS,
	GRID_COLUMNS,
	GRID_WRITTEN_ROW,
	LOG_DURATIONS,
	RESP_STATUS,
	RUN_INPUT,
	RUN_INPUT_TEMPLATE,
	SLACK_CHANNEL,
	START_INPUT_TAG,
	WRITTEN_ROW_INDEX,
} from "../data";

// workflows-v3 set piece (script-v1.md):
//   Start ─▶ Agent ─┬─▶ Slack ─┐
//                   └─▶ Table ─┴─▶ Response
// One <Stage/> for every scene; geometry from layout.ts; scenes change only
// state props + cam. The Table grid surface + the OutputBundle inspector live
// in their own bands, revealed by the scenes that need them.

// ── Shared state grammar ─────────────────────────────────────────────────────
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

/** Clamped 0..1 ramp over [t0,t1] seconds, optional easing. */
export const ramp = (t: number, t0: number, t1: number, easing?: (n: number) => number) =>
	interpolate(t, [t0, t1], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing});
/** Up over [a0,a1], back down over [b0,b1]. */
export const pulseWindow = (t: number, a0: number, a1: number, b0: number, b1: number) =>
	Math.min(ramp(t, a0, a1), 1 - ramp(t, b0, b1));

export const camMix = (a: Cam, b: Cam, m: number): Cam => ({
	px: a.px + (b.px - a.px) * m,
	py: a.py + (b.py - a.py) * m,
	s: a.s + (b.s - a.s) * m,
});

// ── A smooth-step pulse that rides a bent fan edge (loops PathPulse port) ────
export const PathPulse: React.FC<{
	x1: number;
	y1: number;
	x2: number;
	y2: number;
	p: number;
	streak?: number;
}> = ({x1, y1, x2, y2, p, streak = 90}) => {
	if (p <= 0 || p >= 1) return null;
	const {d, len} = simEdgeD(x1, y1, x2, y2);
	const head = p * len;
	const s = Math.min(streak, head);
	if (s <= 0) return null;
	const op = p > 0.82 ? (1 - p) / 0.18 : 1;
	const dash = `${s} ${len + streak}`;
	return (
		<>
			<path d={d} fill="none" stroke="rgba(51,180,255,0.35)" strokeWidth={9} strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={s - head} opacity={op} />
			<path d={d} fill="none" stroke="#33b4ff" strokeWidth={4} strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={s - head} opacity={op} />
		</>
	);
};

// ── A reference value: a tag that may resolve in place ───────────────────────
const Ref: React.FC<{tag: string; value: React.ReactNode; glow?: number; resolve?: number}> = ({
	tag,
	value,
	glow = 0,
	resolve = 0,
}) =>
	resolve > 0 ? (
		<ResolvedTag tag={tag} value={value} glow={glow} resolve={resolve} />
	) : (
		<Tag text={tag} glow={glow} />
	);

export type StageProps = {
	cam: Cam;
	/** 0..1 — whole-world dim toward 0.35. */
	dim?: number;

	// ── blocks ──
	start?: BlockVis;
	agent?: BlockVis;
	slack?: BlockVis;
	table?: BlockVis;
	resp?: BlockVis;

	// ── per-block config reveals (0..1; the block grows as rows appear) ──
	agentRows?: number; // 0..1 reveal of Agent's 3 rows together
	/** glow on the <start.input> tag in the Agent's Messages row. */
	startInputGlow?: number;
	/** selection ring glow on a specific block's first config-relevant row. */
	agentMsgGlow?: number;

	// ── run values ──
	/** Start Inputs: template → run input. */
	inputMix?: number;
	/** <agent.category> resolution (0 = tag, 1 = value) — drives ALL three
	 *  downstream references at once (Slack/Table/Response). */
	categoryResolve?: number;
	categoryGlow?: number;

	// ── edges + pulses ──
	eStartAgent?: EdgeVis;
	eAgentSlack?: EdgeVis;
	eAgentTable?: EdgeVis;
	eSlackResp?: EdgeVis;
	eTableResp?: EdgeVis;
	pStartAgent?: number;
	pAgentSlack?: number;
	pAgentTable?: number;
	pSlackResp?: number;
	pTableResp?: number;

	// ── the Table grid surface ──
	gridIn?: number;
	/** 0..1 — the written row's fill (text appears at 0.5). */
	writeMix?: number;
	/** 0..1 — green output tint on the written row, decaying to residue. */
	writeTint?: number;

	// ── the run inspector (OutputBundle) ──
	inspectorIn?: number;
	/** which log row is selected (0..1 ring on it + the matching block). */
	agentLogSel?: number;

	// ── outro: richer-system blocks ──
	kb?: BlockVis;
	agent2?: BlockVis;
	eAgentKb?: EdgeVis;
	eRespAgent2?: EdgeVis;
};

export const Stage: React.FC<StageProps> = ({
	cam,
	dim = 0,
	start,
	agent,
	slack,
	table,
	resp,
	agentRows = 1,
	startInputGlow = 0,
	agentMsgGlow = 0,
	inputMix = 0,
	categoryResolve = 0,
	categoryGlow = 0,
	eStartAgent,
	eAgentSlack,
	eAgentTable,
	eSlackResp,
	eTableResp,
	pStartAgent = 0,
	pAgentSlack = 0,
	pAgentTable = 0,
	pSlackResp = 0,
	pTableResp = 0,
	gridIn = 0,
	writeMix = 0,
	writeTint = 0,
	inspectorIn = 0,
	agentLogSel = 0,
	kb = {hidden: true},
	agent2 = {hidden: true},
	eAgentKb = {opacity: 0},
	eRespAgent2 = {opacity: 0},
}) => {
	const pal = usePalette();
	const worldOp = 1 - 0.65 * dim;
	const camT = cameraTo(cam.px, cam.py, cam.s);

	// The category reference value, resolved in place wherever it appears.
	const catRef = (extraGlow = 0) => (
		<Ref
			tag={AGENT_CATEGORY_TAG}
			value={CATEGORY_VALUE}
			glow={Math.max(categoryGlow, extraGlow)}
			resolve={categoryResolve}
		/>
	);

	// ── Agent config rows (Model · Messages · Format) ──
	const agentRowList = [
		{title: "Model", value: AGENT_MODEL, opacity: agentRows},
		{
			title: "Messages",
			value: (
				<>
					Classify <Tag text={START_INPUT_TAG} glow={startInputGlow} />
				</>
			),
			opacity: agentRows,
			glow: agentMsgGlow,
		},
		{title: "Format", value: AGENT_FORMAT, opacity: agentRows},
	];

	// ── Slack rows (Channel · Text) — Text carries <agent.category> ──
	const slackRowList = [
		{title: "Channel", value: SLACK_CHANNEL},
		{title: "Text", value: <>New {catRef()} ticket</>},
	];
	// ── Table rows (Operation · Data) — Data carries <agent.category> ──
	const tableRowList = [
		{title: "Operation", value: "Insert Row"},
		{title: "Data", value: catRef()},
	];
	// ── Response rows (Status · Data) ──
	const respRowList = [
		{title: "Status", value: RESP_STATUS},
		{title: "Data", value: catRef()},
	];

	// ── Grid rows (base + written when writeMix progresses) ──
	const gridRows = [...GRID_BASE_ROWS];
	if (writeMix >= 0.5) gridRows.push(GRID_WRITTEN_ROW);
	else gridRows.push([{text: ""}, {text: ""}, {text: ""}]);

	// ── Inspector content (replay of the run) ──
	const logRows: OutputLogRow[] = [
		{name: "Start", color: BLOCK_COLORS.start, glyph: <StartGlyphW size={11} />, duration: LOG_DURATIONS.start},
		{name: "Agent", color: BLOCK_COLORS.agent, glyph: <AgentGlyphW size={11} />, duration: LOG_DURATIONS.agent, selected: agentLogSel},
		{name: "Slack", color: BLOCK_COLORS.slack, glyph: <SlackGlyphW size={11} />, duration: LOG_DURATIONS.slack},
		{name: "Table", color: BLOCK_COLORS.table, glyph: <DatabaseGlyphW size={11} />, duration: LOG_DURATIONS.table},
		{name: "Response", color: BLOCK_COLORS.response, glyph: <ResponseGlyphW size={11} />, duration: LOG_DURATIONS.response},
	];
	const outputTree: OutputNode[] = [
		{key: "category", type: "string", value: `"${CATEGORY_VALUE}"`, highlight: agentLogSel},
		{key: "tokens", type: "object", children: [
			{key: "prompt", type: "number", value: "214"},
			{key: "completion", type: "number", value: "3"},
		]},
		{key: "toolCalls", type: "array"},
	];

	// Block ring helper.
	const blockRing = (v?: BlockVis, extraHi = 0) => (v?.highlighted || extraHi > 0);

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
				{/* ── all wires + pulses (one SVG over the stage) ── */}
				<svg
					width={STAGE_W}
					height={STAGE_H}
					viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
					style={{position: "absolute", inset: 0, pointerEvents: "none"}}
				>
					{/* Start → Agent (straight) */}
					<g opacity={eStartAgent?.opacity ?? 1}>
						<SimEdgePath {...EDGE_START_AGENT} progress={eStartAgent?.progress ?? 1} color={edgeColor(eStartAgent?.hi ?? 0, pal)} thickness={2.25 + 1.25 * (eStartAgent?.hi ?? 0)} />
					</g>
					{/* Agent → Slack / Table (fan, bent) */}
					<g opacity={eAgentSlack?.opacity ?? 1}>
						<SimEdgePath {...EDGE_AGENT_SLACK} progress={eAgentSlack?.progress ?? 1} color={edgeColor(eAgentSlack?.hi ?? 0, pal)} thickness={2.25 + 1.25 * (eAgentSlack?.hi ?? 0)} />
					</g>
					<g opacity={eAgentTable?.opacity ?? 1}>
						<SimEdgePath {...EDGE_AGENT_TABLE} progress={eAgentTable?.progress ?? 1} color={edgeColor(eAgentTable?.hi ?? 0, pal)} thickness={2.25 + 1.25 * (eAgentTable?.hi ?? 0)} />
					</g>
					{/* Slack / Table → Response (converge, bent) */}
					<g opacity={eSlackResp?.opacity ?? 1}>
						<SimEdgePath {...EDGE_SLACK_RESP} progress={eSlackResp?.progress ?? 1} color={edgeColor(eSlackResp?.hi ?? 0, pal)} thickness={2.25 + 1.25 * (eSlackResp?.hi ?? 0)} />
					</g>
					<g opacity={eTableResp?.opacity ?? 1}>
						<SimEdgePath {...EDGE_TABLE_RESP} progress={eTableResp?.progress ?? 1} color={edgeColor(eTableResp?.hi ?? 0, pal)} thickness={2.25 + 1.25 * (eTableResp?.hi ?? 0)} />
					</g>
					{/* outro edges */}
					{eAgentKb && (eAgentKb.opacity ?? 0) > 0 ? (
						<g opacity={eAgentKb.opacity ?? 1}>
							<SimEdgePath x1={KB_X + BLOCK_W / 2} y1={KB_TOP + 124} x2={AGENT_X + BLOCK_W / 2} y2={AGENT_TOP} progress={eAgentKb.progress ?? 1} color={edgeColor(eAgentKb.hi ?? 0, pal)} thickness={2.25} />
						</g>
					) : null}
					{eRespAgent2 && (eRespAgent2.opacity ?? 0) > 0 ? (
						<g opacity={eRespAgent2.opacity ?? 1}>
							<SimEdgePath x1={RESP_X + BLOCK_W / 2} y1={RESP_TOP + 130} x2={AGENT2_X + BLOCK_W / 2} y2={AGENT2_TOP} progress={eRespAgent2.progress ?? 1} color={edgeColor(eRespAgent2.hi ?? 0, pal)} thickness={2.25} />
						</g>
					) : null}

					{/* fan pulses (ride the bent paths) */}
					<PathPulse {...EDGE_AGENT_SLACK} p={pAgentSlack} />
					<PathPulse {...EDGE_AGENT_TABLE} p={pAgentTable} />
					<PathPulse {...EDGE_SLACK_RESP} p={pSlackResp} />
					<PathPulse {...EDGE_TABLE_RESP} p={pTableResp} />
				</svg>

				{/* straight-wire pulse: Start → Agent */}
				{pStartAgent > 0 && pStartAgent < 1 ? (
					<WirePulse x1={EDGE_START_AGENT.x1} x2={EDGE_START_AGENT.x2} y={AXIS_Y} p={pStartAgent} />
				) : null}

				{/* ── Start (the trigger / entry point: no target handle) ── */}
				{visOpacity(start) > 0 ? (
					<div style={{position: "absolute", left: START_X, top: START_TOP, opacity: visOpacity(start)}}>
						<SimBlock
							name="Start"
							color={BLOCK_COLORS.start}
							glyph={<StartGlyphW size={22} />}
							rows={[{title: "Inputs", value: <DipSwap a={RUN_INPUT_TEMPLATE} b={RUN_INPUT} mix={inputMix} />}]}
							hideTargetHandle
							highlighted={blockRing(start)}
							state={start?.state}
						/>
					</div>
				) : null}

				{/* ── Agent ── */}
				{visOpacity(agent) > 0 ? (
					<div style={{position: "absolute", left: AGENT_X, top: AGENT_TOP, opacity: visOpacity(agent)}}>
						<SimBlock
							name="Agent"
							color={BLOCK_COLORS.agent}
							glyph={<AgentGlyphW size={22} />}
							rows={agentRowList}
							bodyReveal={agentRows}
							highlighted={blockRing(agent)}
							state={agent?.state}
						/>
					</div>
				) : null}

				{/* ── Slack (upper branch) ── */}
				{visOpacity(slack) > 0 ? (
					<div style={{position: "absolute", left: BRANCH_X, top: SLACK_TOP, opacity: visOpacity(slack)}}>
						<SimBlock
							name="Slack"
							color={BLOCK_COLORS.slack}
							glyph={<SlackGlyphW size={22} />}
							rows={slackRowList}
							highlighted={blockRing(slack)}
							state={slack?.state}
						/>
					</div>
				) : null}

				{/* ── Table (lower branch) ── */}
				{visOpacity(table) > 0 ? (
					<div style={{position: "absolute", left: BRANCH_X, top: TBL_TOP, opacity: visOpacity(table)}}>
						<SimBlock
							name="Table"
							color={BLOCK_COLORS.table}
							glyph={<DatabaseGlyphW size={22} />}
							rows={tableRowList}
							highlighted={blockRing(table)}
							state={table?.state}
						/>
					</div>
				) : null}

				{/* ── Response ── */}
				{visOpacity(resp) > 0 ? (
					<div style={{position: "absolute", left: RESP_X, top: RESP_TOP, opacity: visOpacity(resp)}}>
						<SimBlock
							name="Response"
							color={BLOCK_COLORS.response}
							glyph={<ResponseGlyphW size={22} />}
							rows={respRowList}
							hideSourceHandle
							highlighted={blockRing(resp)}
							state={resp?.state}
						/>
					</div>
				) : null}

				{/* ── outro: Knowledge block (above Agent) ── */}
				{visOpacity(kb) > 0 ? (
					<div style={{position: "absolute", left: KB_X, top: KB_TOP, opacity: visOpacity(kb)}}>
						<SimBlock
							name="Knowledge"
							color={BLOCK_COLORS.knowledge}
							glyph={<DatabaseGlyphW size={22} />}
							rows={[{title: "Operation", value: "Search"}]}
							highlighted={blockRing(kb)}
							state={kb?.state}
						/>
					</div>
				) : null}
				{/* ── outro: second Agent (after Response) ── */}
				{visOpacity(agent2) > 0 ? (
					<div style={{position: "absolute", left: AGENT2_X, top: AGENT2_TOP, opacity: visOpacity(agent2)}}>
						<SimBlock
							name="Agent"
							color={BLOCK_COLORS.agent}
							glyph={<AgentGlyphW size={22} />}
							rows={[{title: "Model", value: AGENT_MODEL}]}
							highlighted={blockRing(agent2)}
							state={agent2?.state}
						/>
					</div>
				) : null}

				{/* ── the Table grid surface (band 2 in run/inspect scenes) ── */}
				{gridIn > 0 ? (
					<div style={{position: "absolute", left: GRID_X, top: GRID_Y, opacity: gridIn}}>
						<SimTable
							columns={GRID_COLUMNS}
							rows={gridRows}
							cellTint={(c, r) =>
								r === WRITTEN_ROW_INDEX && writeTint > 0 ? {kind: "output", strength: writeTint} : null
							}
						/>
					</div>
				) : null}

				{/* ── the run inspector (band 2 in scene 5) ── */}
				{inspectorIn > 0 ? (
					<div style={{position: "absolute", left: INSPECTOR_X, top: GRID_Y, opacity: inspectorIn}}>
						<OutputBundle logs={logRows} values={outputTree} minBodyH={210} />
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

// The inspector centers under the chain at the run framing
// (OUTPUT_BUNDLE_W 640 × scale 2 = 1280 wide).
const INSPECTOR_X = STAGE_W / 2 - 640;
