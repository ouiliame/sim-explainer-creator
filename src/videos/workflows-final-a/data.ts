// Grounded strings for workflows-final-a — the body reuses workflows-v3/data.ts
// verbatim (re-exported below); the grow-outro adds a handful of extra config
// strings for the blocks that accrete in. Every value traces to a real Sim
// block schema (docs/sim-block-schemas.md) — no invented config fields.

export {
	RUN_INPUT_TEMPLATE,
	RUN_INPUT,
	CATEGORY_VALUE,
	START_INPUT_TAG,
	AGENT_CATEGORY_TAG,
	AGENT_MODEL,
	AGENT_FORMAT,
	SLACK_CHANNEL,
	TABLE_OP,
	RESP_STATUS,
	GRID_COLUMNS,
	GRID_BASE_ROWS,
	GRID_WRITTEN_ROW,
	WRITTEN_ROW_INDEX,
	LOG_DURATIONS,
} from "../workflows-v3/data";

// ── Outro-only config strings (the blocks that grow in) ──────────────────────
// Condition that routes the triaged category into branches.
export const COND_IF = "category == billing";
export const COND_ELSEIF = "category == account";
export const COND_ELSE = "else";

// Loop over the line items of the ticket (a real-world "do this per item" arm).
export const LOOP_ITEM_TAG = "<loop.item>";
export const LOOP_INNER_AGENT_MSG = "Draft reply for";
export const LOOP_INNER_COND_IF = "needs refund";
export const LOOP_TABLE_OP = "Insert Row";

// The subworkflow arm (a saved workflow called as a block).
export const WF_SELECT = "escalate-to-human";
export const WF_INPUT_TAG = "<agent.category>";

// The enrich Agent arm.
export const ENRICH_MODEL = "claude-sonnet-4-6";
