// Authored demo content for support-triage-v1 — see demo-corpus/README.md
// for the full trace. Every on-screen value comes from here.

import type {SimCell, SimColumn} from "../../components";

export const TICKET_COLUMNS: SimColumn[] = [
	{name: "ticket", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const TICKET_COL = 0;
export const CATEGORY_COL = 1;
export const URGENCY_COL = 2;

export type Ticket = {
	ticket: string;
	category: string;
	urgency: string; // "high" rows keep a full-strength urgency-cell residue
};

/** Row order = table order. category + urgency are the run's authored
 *  output (the Agent's decision); ticket is pre-seeded. Classification
 *  only — no reply field exists. */
export const TICKETS: Ticket[] = [
	{ticket: "Refund not received", category: "Billing", urgency: "high"},
	{ticket: "How do I export data?", category: "Account", urgency: "low"},
	{ticket: "App crashes on upload", category: "Bug", urgency: "high"},
	{ticket: "Add dark mode please", category: "Feature", urgency: "low"},
	{ticket: "Double charged", category: "Billing", urgency: "med"},
];

/** Rows whose urgency reads as a strong (non-decaying) signal residue. */
export const isUrgent = (row: number) => TICKETS[row]?.urgency === "high";

/** The followed lane classifies row 1 (index 0) in scene 7; scene 8's
 *  scramble finish order for the other four instances (docs: parallel
 *  result order not guaranteed). */
export const FOLLOWED_ROW = 0;
export const GHOST_FINISH_ORDER = [2, 4, 1, 3] as const; // table rows

/** Which table row each runtime instance classifies (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW).
 *  Consistent with GHOST_FINISH_ORDER: ghost lanes 0,1,3,4 cover rows
 *  2,4,1,3 in a scrambled spatial order. */
export const ROW_FOR_LANE = [2, 4, FOLLOWED_ROW, 1, 3] as const;

/** Cell matrix for a per-row fill mix (0 = before: category/urgency
 *  empty; 1 = after: classified). Text switches at 0.5 — DipSwap
 *  semantics; the dip itself is carried by cellTextOpacity in the rig. */
export const ticketRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((tk, r) => {
		const mix = fillMix(r);
		const filled = mix >= 0.5;
		return [
			{text: tk.ticket},
			{text: filled ? tk.category : ""},
			{text: filled ? tk.urgency : ""},
		];
	});

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Hourly"},
	{title: "Minute", value: "0"},
];

export const READ_ROWS = [
	{title: "Operation", value: "Query Rows"},
	{title: "Table", value: "Tickets"},
];

export const RECORD_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "Billing", …}'},
];

export const CLASSIFIER_MODEL = "claude-sonnet-4.6";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[Refund not received]";
export const ITEMS_REF = "<read tickets.rows>";

// ── The followed ticket's chat (scene 7, ChatPanel interior) ────────────────
export const FOLLOWED_TICKET = "Refund not received — I was charged but no money came back on order #2231.";
export const FOLLOWED_CATEGORY = "Billing";
export const FOLLOWED_URGENCY = "high";

// ── The armed schedule pill (cronstrue phrase + schedule-info format) ───────
export const SCHED_PHRASE = "Every hour";
export const NEXT_BEFORE = "Jun 13, 3:00 PM";
export const NEXT_AFTER = "Jun 13, 4:00 PM";
