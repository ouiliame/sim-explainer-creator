import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {COLORS, usePalette} from "../../../theme";
import {
	AgentGlyphW,
	BLOCK_COLORS,
	ConditionGlyphW,
	DatabaseGlyphW,
	OutputBundle,
	RepeatGlyphW,
	ResolvedTag,
	ResponseGlyphW,
	SimBlock,
	SimEdgePath,
	SlackGlyphW,
	StartGlyphW,
	Tag,
	WorkflowGlyphW,
	type OutputLogRow,
	type OutputNode,
} from "../../../components";
import {SIM_HANDLE_Y} from "../../../components/SimBlock";
import {cameraTo, growLayout, STAGE_H, STAGE_W, type EdgeDraw} from "../grow-layout";
import {
	AGENT_CATEGORY_TAG,
	AGENT_FORMAT,
	AGENT_MODEL,
	CATEGORY_VALUE,
	COND_ELSE,
	COND_ELSEIF,
	COND_IF,
	LOOP_INNER_AGENT_MSG,
	LOOP_INNER_COND_IF,
	LOOP_ITEM_TAG,
	LOOP_TABLE_OP,
	RESP_STATUS,
	RUN_INPUT,
	SLACK_CHANNEL,
	START_INPUT_TAG,
	WF_INPUT_TAG,
	WF_SELECT,
	LOG_DURATIONS,
} from "../data";

// workflows-final-a — the inspirational growing-workflow OUTRO.
//
// Opens PIXEL-IDENTICAL to the body's last frame: the support-triage fan
// (Start ▶ Triage(Agent) ▶ {Slack · Table} ▶ Response) at workflows-v3's exact
// positions + camera (CAM_RUN), green-settled with the run inspector below and
// the <agent.category> refs resolved. The run-residue (green rings, resolved
// refs, the inspector) then fades OUT — the only state change in the whole shot.
//
// From there it GROWS, CONSTRUCTION ONLY (no runs): a Condition splices between
// Triage and the branches, the branch column widens to open new lanes, a Loop
// container forms in the freed top band, and a Workflow + an enrich Agent fill
// the freed bottom band — every block SLIDING to make room. The camera fits the
// revealed bbox at every frame → one monotone pull-back. Legal DAG every frame.

const handleY = SIM_HANDLE_Y;
// The grown system splays above the spine axis (the Loop lane sits at negative
// stage-Y), so the wire SVG must cover that region or top edges get clipped.
const STAGE_TOP = 700;

const Wire: React.FC<{e: EdgeDraw; pal: ReturnType<typeof usePalette>}> = ({e, pal}) => {
	if (e.op <= 0 || e.p <= 0) return null;
	return (
		<g opacity={e.op}>
			<SimEdgePath x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} progress={e.p} color={pal.wire} thickness={2.25} />
		</g>
	);
};

// A reference value that may render resolved (seam inherits resolved refs, then
// they revert to tags as the run-residue fades).
const Ref: React.FC<{tag: string; value: React.ReactNode; resolve: number}> = ({tag, value, resolve}) =>
	resolve > 0.001 ? <ResolvedTag tag={tag} value={value} glow={0} resolve={resolve} /> : <Tag text={tag} />;

export const GrowOutroScene: React.FC = () => {
	const t = (useCurrentFrame() / useVideoConfig().fps) * 2; // 2× animation speed
	const pal = usePalette();
	const L = growLayout(t);
	const camT = cameraTo(L.cam.px, L.cam.py, L.cam.s);

	const okRing = (op: number): "ok" | "none" => (L.green * op > 0.5 ? "ok" : "none");
	const catRef = () => <Ref tag={AGENT_CATEGORY_TAG} value={CATEGORY_VALUE} resolve={L.tagResolve} />;

	// ── Block content (seed blocks match workflows-v3 verbatim) ──────────────────
	const triageRows = [
		{title: "Model", value: AGENT_MODEL},
		{title: "Messages", value: (<>Classify <Tag text={START_INPUT_TAG} /></>)},
		{title: "Format", value: AGENT_FORMAT},
	];
	const slackRows = [
		{title: "Channel", value: SLACK_CHANNEL},
		{title: "Text", value: <>New {catRef()} ticket</>},
	];
	const tableRows = [
		{title: "Operation", value: "Insert Row"},
		{title: "Data", value: catRef()},
	];
	const respRows = [
		{title: "Status", value: RESP_STATUS},
		{title: "Data", value: catRef()},
	];
	const condBranches = [
		{label: "If", value: COND_IF},
		{label: "Else if", value: COND_ELSEIF},
		{label: "Else", value: COND_ELSE},
	];
	const composeRows = [
		{title: "Model", value: AGENT_MODEL},
		{title: "Messages", value: "Compose reply"},
	];
	const loopAgentRows = [{title: "Messages", value: (<>{LOOP_INNER_AGENT_MSG} <Tag text={LOOP_ITEM_TAG} /></>)}];
	const loopTableRows = [
		{title: "Operation", value: LOOP_TABLE_OP},
		{title: "Data", value: <Tag text={LOOP_ITEM_TAG} />},
	];

	// ── Run inspector (inherited at the seam, fades out) ─────────────────────────
	const logRows: OutputLogRow[] = [
		{name: "Start", color: BLOCK_COLORS.start, glyph: <StartGlyphW size={11} />, duration: LOG_DURATIONS.start},
		{name: "Agent", color: BLOCK_COLORS.agent, glyph: <AgentGlyphW size={11} />, duration: LOG_DURATIONS.agent},
		{name: "Slack", color: BLOCK_COLORS.slack, glyph: <SlackGlyphW size={11} />, duration: LOG_DURATIONS.slack},
		{name: "Table", color: BLOCK_COLORS.table, glyph: <DatabaseGlyphW size={11} />, duration: LOG_DURATIONS.table},
		{name: "Response", color: BLOCK_COLORS.response, glyph: <ResponseGlyphW size={11} />, duration: LOG_DURATIONS.response},
	];
	const outputTree: OutputNode[] = [
		{key: "category", type: "string", value: `"${CATEGORY_VALUE}"`},
		{key: "tokens", type: "object", children: [
			{key: "prompt", type: "number", value: "214"},
			{key: "completion", type: "number", value: "3"},
		]},
		{key: "toolCalls", type: "array"},
	];

	const Block: React.FC<{b: {x: number; axisY: number; op: number}; children: React.ReactNode}> = ({b, children}) =>
		b.op <= 0 ? null : (
			<div style={{position: "absolute", left: b.x, top: b.axisY - handleY, opacity: b.op}}>{children}</div>
		);

	// Inspector geometry (== workflows-v3 _rig: OUTPUT_BUNDLE_W 640 ×2 = 1280, at
	// GRID_Y 980, centered under the seed chain at STAGE center 1280).
	const INSPECTOR_X = 1280 - 640;
	const INSPECTOR_Y = 980;

	return (
		<AbsoluteFill style={{backgroundColor: COLORS.bg}}>
			<div
				style={{
					position: "absolute",
					inset: 0,
					transform: `translate(${camT.tx}px, ${camT.ty}px) scale(${L.cam.s})`,
					transformOrigin: "0 0",
				}}
			>
				{/* ── all wires (one SVG over the stage) ── */}
				<svg
					width={STAGE_W}
					height={STAGE_H + STAGE_TOP}
					viewBox={`0 ${-STAGE_TOP} ${STAGE_W} ${STAGE_H + STAGE_TOP}`}
					style={{position: "absolute", left: 0, top: -STAGE_TOP, pointerEvents: "none"}}
				>
					{L.edges.map((e, i) => (
						<Wire key={i} e={e} pal={pal} />
					))}
				</svg>

				{/* ── Start ── */}
				<Block b={L.start}>
					<SimBlock
						name="Start"
						color={BLOCK_COLORS.start}
						glyph={<StartGlyphW size={22} />}
						rows={[{title: "Inputs", value: RUN_INPUT}]}
						hideTargetHandle
						state={okRing(L.start.op)}
					/>
				</Block>

				{/* ── Triage Agent ── */}
				<Block b={L.triage}>
					<SimBlock name="Agent" color={BLOCK_COLORS.agent} glyph={<AgentGlyphW size={22} />} rows={triageRows} state={okRing(L.triage.op)} />
				</Block>

				{/* ── Condition (grows in) ── */}
				<Block b={L.cond}>
					<SimBlock name="Condition" color={BLOCK_COLORS.condition} glyph={<ConditionGlyphW size={22} />} branches={condBranches} />
				</Block>

				{/* ── Slack (upper seed branch) ── */}
				<Block b={L.slack}>
					<SimBlock name="Slack" color={BLOCK_COLORS.slack} glyph={<SlackGlyphW size={22} />} rows={slackRows} state={okRing(1)} />
				</Block>

				{/* ── Table (lower seed branch) ── */}
				<Block b={L.table}>
					<SimBlock name="Table" color={BLOCK_COLORS.table} glyph={<DatabaseGlyphW size={22} />} rows={tableRows} state={okRing(1)} />
				</Block>

				{/* ── Loop container (top band) — holds its inner pipeline ── */}
				{L.loop.op > 0 ? (
					<LoopContainer loop={L.loop}>
						<Block b={L.loopAgent}>
							<SimBlock name="Agent" color={BLOCK_COLORS.agent} glyph={<AgentGlyphW size={20} />} rows={loopAgentRows} />
						</Block>
						<Block b={L.loopCond}>
							<SimBlock name="Condition" color={BLOCK_COLORS.condition} glyph={<ConditionGlyphW size={20} />} branches={[{label: "If", value: LOOP_INNER_COND_IF}]} />
						</Block>
						<Block b={L.loopTable}>
							<SimBlock name="Table" color={BLOCK_COLORS.table} glyph={<DatabaseGlyphW size={20} />} rows={loopTableRows} hideSourceHandle />
						</Block>
					</LoopContainer>
				) : null}

				{/* ── Workflow (bottom band — subworkflow) ── */}
				<Block b={L.wf}>
					<SimBlock
						name="Workflow"
						color={BLOCK_COLORS.workflow}
						glyph={<WorkflowGlyphW size={22} />}
						rows={[
							{title: "Select Workflow", value: WF_SELECT},
							{title: "Input Variable", value: <Tag text={WF_INPUT_TAG} />},
						]}
					/>
				</Block>

				{/* ── Enrich Agent (bottom band) ── */}
				<Block b={L.enrich}>
					<SimBlock name="Agent" color={BLOCK_COLORS.agent} glyph={<AgentGlyphW size={22} />} rows={[{title: "Model", value: AGENT_MODEL}]} />
				</Block>

				{/* ── Compose (fan-in agent) ── */}
				<Block b={L.compose}>
					<SimBlock name="Agent" color={BLOCK_COLORS.agent} glyph={<AgentGlyphW size={22} />} rows={composeRows} />
				</Block>

				{/* ── Response ── */}
				<Block b={L.resp}>
					<SimBlock name="Response" color={BLOCK_COLORS.response} glyph={<ResponseGlyphW size={22} />} rows={respRows} hideSourceHandle state={okRing(L.resp.op)} />
				</Block>

				{/* ── Run inspector (inherited at the seam, fades out) ── */}
				{L.inspectorIn > 0.001 ? (
					<div style={{position: "absolute", left: INSPECTOR_X, top: INSPECTOR_Y, opacity: L.inspectorIn}}>
						<OutputBundle logs={logRows} values={outputTree} minBodyH={210} />
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

// ── The Loop container box (a block that holds blocks), drawn parametrically ──
const S = 1.5;
const LOOP_HEADER_H = 40 * S + 1;
const LOOP_PILL_W = 84;
const LOOP_PILL_H = 44;

const LoopContainer: React.FC<{
	loop: {x: number; op: number; w: number; h: number; top: number; pillX: number; pillY: number};
	children: React.ReactNode;
}> = ({loop, children}) => {
	const fill = "rgba(255,255,255,0.02)";
	return (
		<>
			<div style={{position: "absolute", left: loop.x, top: loop.top, width: loop.w, height: loop.h, opacity: loop.op}}>
				<div style={{position: "absolute", left: -8 * S, top: loop.h / 2 - 10 * S, width: 7 * S, height: 20 * S, backgroundColor: COLORS.wire, borderRadius: `${2 * S}px 0 0 ${2 * S}px`}} />
				<div style={{position: "absolute", right: -8 * S, top: loop.h / 2 - 10 * S, width: 7 * S, height: 20 * S, backgroundColor: COLORS.wire, borderRadius: `0 ${2 * S}px ${2 * S}px 0`}} />
				<div style={{width: "100%", height: "100%", border: `1px solid ${COLORS.border1}`, borderRadius: 8 * S, backgroundColor: fill, boxSizing: "border-box", overflow: "hidden", position: "relative"}}>
					<div style={{display: "flex", alignItems: "center", gap: 10 * S, height: LOOP_HEADER_H, boxSizing: "border-box", padding: `0 ${12 * S}px 0 ${8 * S}px`, borderBottom: `1px solid ${COLORS.border1}`, backgroundColor: COLORS.surface3}}>
						<div style={{width: 24 * S, height: 24 * S, borderRadius: 6 * S, background: BLOCK_COLORS.start, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0}}>
							<RepeatGlyphW size={16 * S} />
						</div>
						<span style={{fontFamily: 'ui-sans-serif, -apple-system, system-ui, "Segoe UI", Helvetica, Arial, sans-serif', fontWeight: 500, fontSize: 16 * S, color: COLORS.text}}>Loop</span>
					</div>
				</div>
			</div>
			{/* inner Start pill */}
			<div style={{position: "absolute", left: loop.pillX, top: loop.pillY - LOOP_PILL_H / 2, opacity: loop.op}}>
				<div style={{position: "relative", width: LOOP_PILL_W, height: LOOP_PILL_H, borderRadius: 6 * S, border: `1px solid ${COLORS.border1}`, backgroundColor: COLORS.surface2, display: "flex", alignItems: "center", justifyContent: "center"}}>
					<span style={{fontFamily: 'ui-sans-serif, -apple-system, system-ui, "Segoe UI", Helvetica, Arial, sans-serif', fontWeight: 500, fontSize: 13 * S, color: COLORS.text}}>Start</span>
					<div style={{position: "absolute", right: -8 * S, top: LOOP_PILL_H / 2 - 8 * S, width: 7 * S, height: 16 * S, backgroundColor: COLORS.wire, borderRadius: `0 ${2 * S}px ${2 * S}px 0`}} />
				</div>
			</div>
			{children}
		</>
	);
};
