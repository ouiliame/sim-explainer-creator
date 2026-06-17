// Grounded strings for workflows-amb3. Every value traces to docs/sim-block-schemas.md
// (re-derived) — see script-v1.md's grounding table. No invented config fields.

import type {SimColumn, SimCell} from "../../components";

// ── Run values (series canon) ────────────────────────────────────────────────
export const RUN_INPUT_TEMPLATE = "Customer message";
export const RUN_INPUT = "I want a refund"; // the actual run input
export const CATEGORY_VALUE = "refund"; // Triage classification → Condition takes `if`

// ── Reference tags (the <block.field> system) ────────────────────────────────
export const START_INPUT_TAG = "<start.input>";
export const AGENT_CATEGORY_TAG = "<agent.category>"; // Triage responseFormat field
export const COMPOSE_CONTENT_TAG = "<agent.content>"; // Compose agent content output
export const LOOP_ITEM_TAG = "<loop.currentItem>"; // inside the Loop

// ── Spine block config rows ──────────────────────────────────────────────────
export const AGENT_MODEL = "claude-sonnet-4-6"; // agent.model default
export const TRIAGE_FORMAT = "category"; // responseFormat top-level field
export const RESP_STATUS = "200"; // response status default

// Condition branch routes (the categories each path handles).
export const COND_IF = "refund"; // If
export const COND_ELSEIF = "question"; // Else if
export const COND_ELSE = "other"; // Else

// Loop inner block rows.
export const LOOP_INNER_AGENT_MSG = "Extract"; // Messages: Extract <loop.currentItem>
export const LOOP_INNER_COND_IF = "valid"; // inner Condition If
export const LOOP_TABLE_OP = "Insert Row";

// Workflow block rows.
export const WF_SELECT = "enrich-account"; // the child workflow it calls
export const WF_INPUT_TAG = "<start.input>";

// Compose agent.
export const COMPOSE_MSG = "Compose reply";

// ── The Loop's SimTable grid (the surface the inner Table writes into) ───────
export const GRID_COLUMNS: SimColumn[] = [
	{name: "id", type: "number"},
	{name: "item", type: "text"},
	{name: "status", type: "text"},
];
export const GRID_BASE_ROWS: SimCell[][] = [
	[{text: "1"}, {text: "order #4821"}, {text: "valid"}],
	[{text: "2"}, {text: "card ending 0911"}, {text: "valid"}],
];
// The written row (appears when the inner Table runs). item = the run input.
export const GRID_WRITTEN_ROW: SimCell[] = [{text: "3"}, {text: RUN_INPUT}, {text: "valid"}];
export const WRITTEN_ROW_INDEX = 2;

// ── Logs panel (replay of the one run; representative real durations) ────────
export const LOG_DURATIONS = {
	start: "18ms",
	triage: "1.2s",
	condition: "6ms",
	loop: "2.1s",
	compose: "1.4s",
	response: "4ms",
} as const;
