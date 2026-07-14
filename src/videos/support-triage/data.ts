// Authored demo content for support-triage-v1 — see demo-corpus/README.md
// for the full trace. Every on-screen value comes from here.

import type {SimCell, SimColumn} from "../../components";

export const INBOX_COLUMNS: SimColumn[] = [
	{name: "ticket", type: "text"},
	{name: "status", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const TICKET_COL = 0;
export const STATUS_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

export type Ticket = {
	ticket: string;
	status: string;
	category: string;
	urgency: string; // "high" blocks the customer, else "low"
};

/** Row order = table order. category/urgency are the run's authored
 *  output; the agent reads the ticket and emits {category, urgency}.
 *  Triage/record framing only — no reply, no close. */
export const TICKETS: Ticket[] = [
	{ticket: "Refund not received", status: "new", category: "billing", urgency: "high"},
	{ticket: "How do I export my data?", status: "new", category: "how-to", urgency: "low"},
	{ticket: "Dashboard won't load", status: "new", category: "bug", urgency: "low"},
	{ticket: "Add dark mode please", status: "new", category: "feature", urgency: "low"},
	{ticket: "API returning 500s", status: "new", category: "outage", urgency: "high"},
];

/** The followed lane classifies row 1 (index 0, "Refund not received")
 *  in scene 7 — the clearest billing/high case for the ChatPanel beat.
 *  scene 8's scramble finish order for the other four instances (docs:
 *  parallel result order not guaranteed). */
export const FOLLOWED_ROW = 0;
export const GHOST_FINISH_ORDER = [2, 4, 1, 3] as const;

/** Which inbox row each runtime instance triages (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW).
 *  Consistent with GHOST_FINISH_ORDER: lanes 0,3,1,4 finish rows
 *  2,4,1,3 — the docs' scrambled order, drawn. */
export const ROW_FOR_LANE = [2, 1, FOLLOWED_ROW, 4, 3] as const;

/** Cell matrix for a per-row fill mix (0 = before: category/urgency
 *  empty; 1 = after: classified). Text switches at 0.5 — DipSwap
 *  semantics; the dip itself is carried by cellTextOpacity in the rig. */
export const inboxRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((tk, r) => {
		const mix = fillMix(r);
		const filled = mix >= 0.5;
		return [
			{text: tk.ticket},
			{text: tk.status},
			{text: filled ? tk.category : ""},
			{text: filled ? tk.urgency : ""},
		];
	});

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Hourly"},
	{title: "Minute", value: "0"},
];

// Query Rows = the table block's default operation; filter idiom from the
// authored TABLE_ROUNDTRIP_WORKFLOW (status = 'unprocessed' → 'new').
export const QUERY_ROWS = [
	{title: "Operation", value: "Query Rows"},
	{title: "Filter", value: "status = 'new'"},
];

export const UPDATE_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "billing", …}'},
];

export const CLASSIFY_MODEL = "claude-sonnet-4.6";
// Messages = the authored Classify block's idiom, re-pointed at the
// per-instance item (the lane lives inside the parallel).
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[Refund not received]";
export const ITEMS_REF = "<table.rows>";

// ── The ChatPanel content for scene 7 (the followed ticket) ─────────────────
export const CHAT_TICKET = "Refund not received — charged twice, money still missing.";
export const CHAT_CATEGORY = "billing";
export const CHAT_URGENCY = "high";

// ── The armed schedule pill (cronstrue phrase + schedule-info format) ───────
export const SCHED_PHRASE = "Every hour";
export const NEXT_BEFORE = "Jun 13, 3:00 PM";
export const NEXT_AFTER = "Jun 13, 4:00 PM";
