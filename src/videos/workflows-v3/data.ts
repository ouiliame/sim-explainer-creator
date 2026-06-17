// Grounded strings for workflows-v3. Every value traces to docs/sim-block-schemas.md
// (re-derived) — see script-v1.md's grounding table. No invented config fields.

import type {SimColumn, SimCell} from "../../components";

// ── Run values (series canon) ────────────────────────────────────────────────
export const RUN_INPUT_TEMPLATE = "Customer message";
export const RUN_INPUT = "I want a refund"; // the actual run input
export const CATEGORY_VALUE = "billing"; // canon classification of this input

// ── Reference tags (the <block.field> system) ────────────────────────────────
export const START_INPUT_TAG = "<start.input>"; // Agent reads this
export const AGENT_CATEGORY_TAG = "<agent.category>"; // Slack/Table/Response read this

// ── Block config rows (titles are verbatim registry/subblock titles) ─────────
export const AGENT_MODEL = "claude-sonnet-4-6"; // agent.model default
export const AGENT_FORMAT = "category"; // responseFormat top-level field

export const SLACK_CHANNEL = "#support"; // slack send: channel
export const TABLE_OP = "Insert Row"; // table insert_row operation
export const RESP_STATUS = "200"; // response status default

// ── The Table grid (the surface the Table block writes into) ─────────────────
export const GRID_COLUMNS: SimColumn[] = [
	{name: "id", type: "number"},
	{name: "message", type: "text"},
	{name: "category", type: "text"},
];

// Two resting demo records + the row this run inserts (row index 2).
export const GRID_BASE_ROWS: SimCell[][] = [
	[{text: "1"}, {text: "Where is my order?"}, {text: "shipping"}],
	[{text: "2"}, {text: "Reset my password"}, {text: "account"}],
];
// The written row (appears when the Table block runs). message = the run input,
// category = <agent.category> resolved.
export const GRID_WRITTEN_ROW: SimCell[] = [
	{text: "3"},
	{text: RUN_INPUT},
	{text: CATEGORY_VALUE},
];
export const WRITTEN_ROW_INDEX = 2;

// ── Logs panel (replay of the one run; representative real durations) ────────
export const LOG_DURATIONS = {
	start: "18ms",
	agent: "1.2s",
	slack: "240ms",
	table: "95ms",
	response: "4ms",
} as const;
