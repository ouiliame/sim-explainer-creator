// Authored demo content for support-triage-v1. Every on-screen value comes
// from here. Topic + vocabulary ported from the docs' authored
// CLASSIFY_WORKFLOW (apps/docs/components/workflow-preview/examples.ts):
// "takes an incoming customer message, classifies its category and urgency."

import type {SimCell, SimColumn} from "../../components";

export const INBOX_COLUMNS: SimColumn[] = [
	{name: "ticket", type: "text"},
	{name: "customer", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const TICKET_COL = 0;
export const CUSTOMER_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

export type Ticket = {
	ticket: string;
	customer: string;
	category: string;
	urgency: string; // "high" flags the urgent rows (kept full-strength residue)
};

/** Row order = table order. category + urgency are the run's authored
 *  output (the Agent's structured classification); ticket + customer are
 *  pre-seeded. Triage/record framing only — no reply field exists. */
export const TICKETS: Ticket[] = [
	{ticket: "#4815 · login broken", customer: "Acme Corp", category: "billing", urgency: "high"},
	{ticket: "#4816 · how do I export?", customer: "Lumen", category: "how-to", urgency: "low"},
	{ticket: "#4817 · double charged", customer: "Northwind", category: "billing", urgency: "high"},
	{ticket: "#4818 · feature request", customer: "Globex", category: "feedback", urgency: "low"},
	{ticket: "#4819 · slow dashboard", customer: "Initech", category: "bug", urgency: "medium"},
];

/** The followed lane classifies row 0 (#4815) in scene 7; scene 8's
 *  scramble finish order for the other four instances (docs: parallel
 *  result order not guaranteed). */
export const FOLLOWED_ROW = 0;
export const GHOST_FINISH_ORDER = [2, 4, 1, 3] as const;

/** Which inbox row each runtime instance classifies (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW).
 *  Consistent with GHOST_FINISH_ORDER: lanes 0,3,1,4 finish rows
 *  2,4,1,3 — the docs' scrambled order, drawn. */
export const ROW_FOR_LANE = [2, 1, FOLLOWED_ROW, 3, 4] as const;

/** Rows flagged urgent — the urgency cell keeps a full-strength residue. */
export const isUrgent = (row: number) => TICKETS[row]?.urgency === "high";

/** Cell matrix for a per-row fill mix (0 = before: category/urgency empty;
 *  1 = after: classified). Text switches at 0.5 — DipSwap semantics; the
 *  dip is carried by cellTextOpacity in the rig. */
export const inboxRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((tk, r) => {
		const mix = fillMix(r);
		const filled = mix >= 0.5;
		return [
			{text: tk.ticket},
			{text: tk.customer},
			{text: filled ? tk.category : ""},
			{text: filled ? tk.urgency : ""},
		];
	});

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Hourly"},
	{title: "Minute", value: "0"},
];

// Read-tickets Table block (query_rows). Produces <tickets.rows>.
export const READ_ROWS = [
	{title: "Operation", value: "Query Rows"},
	{title: "Table", value: "tickets"},
];

// Write-back Table block (upsert_row). Row Data truncated; full write is
// simultaneously visible in the table row it lands in.
export const UPDATE_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "billing", …}'},
];

export const CLASSIFY_MODEL = "claude-sonnet-4-6";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
// The followed lane's item: ticket #4815 as the resolved value (a short
// label; the full ticket text shows in the chat user message in scene 7).
export const CURRENT_ITEM_VALUE = "[#4815 · login broken]";
export const ITEMS_REF = "<tickets.rows>";

// The followed ticket's full text (scene 7 chat user message) + the
// structured classification the agent returns (scene 7 assistant answer).
export const FOLLOWED_TICKET_TEXT =
	"#4815 — Can't log in since the billing update. Acme Corp.";
export const FOLLOWED_CATEGORY = "billing";
export const FOLLOWED_URGENCY = "high";

// ── The armed schedule pill (cronstrue phrase + schedule-info format) ───────
export const SCHED_PHRASE = "Every hour";
export const NEXT_BEFORE = "Jun 13, 3:00 PM";
export const NEXT_AFTER = "Jun 13, 4:00 PM";
