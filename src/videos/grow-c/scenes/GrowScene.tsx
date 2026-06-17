import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {COLORS, usePalette} from "../../../theme";
import {
	AgentGlyphW,
	BLOCK_COLORS,
	ConditionGlyphW,
	DatabaseGlyphW,
	RepeatGlyphW,
	ResponseGlyphW,
	SimBlock,
	SimEdgePath,
	StartGlyphW,
	Tag,
	WorkflowGlyphW,
} from "../../../components";
import {SIM_HANDLE_Y} from "../../../components/SimBlock";
import {cameraTo, growLayout, STAGE_H, STAGE_W, type EdgeDraw} from "../grow-layout";
import {
	AGENT_MODEL,
	COMPOSE_MSG,
	COND_ELSE,
	COND_ELSEIF,
	COND_IF,
	LOOP_INNER_AGENT_MSG,
	LOOP_INNER_COND_IF,
	LOOP_ITEM_TAG,
	LOOP_TABLE_OP,
	RESP_STATUS,
	RUN_INPUT_TEMPLATE,
	START_INPUT_TAG,
	TRIAGE_FORMAT,
	WF_INPUT_TAG,
	WF_SELECT,
} from "../../workflows-amb3/data";

// grow-c — ONE standalone "growing workflow" outro. Construction ONLY: blocks
// and edges assemble in legal left-to-right order while the existing blocks
// SLIDE apart to open the gap each new primitive drops into. No runs — no
// pulses, no green-settle, no grid writes, no live rings. The camera fits the
// revealed-blocks bbox at every frame: it starts zoomed IN on the compact seed
// (which fills the frame) and pulls monotonically OUT as the system grows.
//
// THE INVARIANT — a legal runnable left-to-right DAG at EVERY frame: every edge
// leaves a RIGHT handle and enters a LEFT handle; a temporary on-axis "bridge"
// carries the spine BEFORE the structure it gets spliced into appears and
// retracts the moment the real structure's edges draw. The Loop container holds
// its children; branches fan vertically from the Condition's branch handles and
// fan back in to Compose's single left handle.

const handleY = SIM_HANDLE_Y; // top→handle offset; axisY − this = block top

const Wire: React.FC<{e: EdgeDraw; pal: ReturnType<typeof usePalette>}> = ({e, pal}) => {
	if (e.op <= 0 || e.p <= 0) return null;
	return (
		<g opacity={e.op}>
			<SimEdgePath x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} progress={e.p} color={pal.wire} thickness={2.25} />
		</g>
	);
};

export const GrowScene: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const pal = usePalette();
	const L = growLayout(t);
	const camT = cameraTo(L.cam.px, L.cam.py, L.cam.s);

	const triageRows = [
		{title: "Model", value: AGENT_MODEL},
		{title: "Messages", value: (<>Classify <Tag text={START_INPUT_TAG} /></>)},
		{title: "Format", value: TRIAGE_FORMAT},
	];
	const condBranches = [
		{label: "If", value: COND_IF},
		{label: "Else if", value: COND_ELSEIF},
		{label: "Else", value: COND_ELSE},
	];
	const composeRows = [
		{title: "Model", value: AGENT_MODEL},
		{title: "Messages", value: COMPOSE_MSG},
	];
	const respRows = [
		{title: "Status", value: RESP_STATUS},
		{title: "Data", value: <Tag text={"<agent.content>"} />},
	];
	const loopAgentRows = [
		{title: "Messages", value: (<>{LOOP_INNER_AGENT_MSG} <Tag text={LOOP_ITEM_TAG} /></>)},
	];
	const loopTableRows = [
		{title: "Operation", value: LOOP_TABLE_OP},
		{title: "Data", value: <Tag text={LOOP_ITEM_TAG} />},
	];

	const Block: React.FC<{b: {x: number; axisY: number; op: number}; children: React.ReactNode}> = ({b, children}) =>
		b.op <= 0 ? null : (
			<div style={{position: "absolute", left: b.x, top: b.axisY - handleY, opacity: b.op}}>{children}</div>
		);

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
					height={STAGE_H}
					viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
					style={{position: "absolute", inset: 0, pointerEvents: "none"}}
				>
					{L.edges.map((e, i) => (
						<Wire key={i} e={e} pal={pal} />
					))}
				</svg>

				{/* ── Start (trigger: no target handle) ── */}
				<Block b={L.start}>
					<SimBlock
						name="Start"
						color={BLOCK_COLORS.start}
						glyph={<StartGlyphW size={22} />}
						rows={[{title: "Inputs", value: RUN_INPUT_TEMPLATE}]}
						hideTargetHandle
					/>
				</Block>

				{/* ── Triage Agent ── */}
				<Block b={L.triage}>
					<SimBlock name="Agent" color={BLOCK_COLORS.agent} glyph={<AgentGlyphW size={22} />} rows={triageRows} />
				</Block>

				{/* ── Condition ── */}
				<Block b={L.cond}>
					<SimBlock name="Condition" color={BLOCK_COLORS.condition} glyph={<ConditionGlyphW size={22} />} branches={condBranches} />
				</Block>

				{/* ── Loop container (top arm) — holds its inner pipeline ── */}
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

				{/* ── Workflow (middle arm — subworkflow) ── */}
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

				{/* ── Enrich A / B (bottom arm — parallel agents) ── */}
				<Block b={L.enrichA}>
					<SimBlock name="Agent" color={BLOCK_COLORS.agent} glyph={<AgentGlyphW size={22} />} rows={[{title: "Model", value: AGENT_MODEL}]} />
				</Block>
				<Block b={L.enrichB}>
					<SimBlock name="Agent" color={BLOCK_COLORS.agent} glyph={<AgentGlyphW size={22} />} rows={[{title: "Model", value: AGENT_MODEL}]} />
				</Block>

				{/* ── Compose (fan-in target) ── */}
				<Block b={L.compose}>
					<SimBlock name="Agent" color={BLOCK_COLORS.agent} glyph={<AgentGlyphW size={22} />} rows={composeRows} />
				</Block>

				{/* ── Response ── */}
				<Block b={L.resp}>
					<SimBlock name="Response" color={BLOCK_COLORS.response} glyph={<ResponseGlyphW size={22} />} rows={respRows} hideSourceHandle />
				</Block>
			</div>
		</AbsoluteFill>
	);
};

// ── The Loop container box (a block that holds blocks), drawn parametrically. ──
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
				{/* target handle (left) */}
				<div style={{position: "absolute", left: -8 * S, top: loop.h / 2 - 10 * S, width: 7 * S, height: 20 * S, backgroundColor: COLORS.wire, borderRadius: `${2 * S}px 0 0 ${2 * S}px`}} />
				{/* source handle (right) */}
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
