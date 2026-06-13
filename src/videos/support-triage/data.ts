// Authored demo content for support-triage-v1 — every on-screen value
// comes from here. The inbox is a real Sim table; ticket + subject are
// pre-seeded, category + urgency are the run's authored output (the agent
// classifies, the Record block writes them back). See script-v1.md
// grounding.

import type {SimCell, SimColumn} from "../../components";

export const INBOX_COLUMNS: SimColumn[] = [
	{name: "ticket", type: "text"},
	{name: "subject", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const TICKET_COL = 0;
export const SUBJECT_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

export type Ticket = {
	ticket: string;
	subject: string;
	category: string;
	urgency: string; // "high" flags the row (strong residue)
};

/** Row order = table order. category + urgency are the run's authored
 *  classification output; "high" urgency flags the row. Triage framing
 *  only — no reply/draft/resolution fields exist. */
export const TICKETS: Ticket[] = [
	{ticket: "#4914", subject: "Refund not received", category: "Billing", urgency: "high"},
	{ticket: "#4915", subject: "How do I export data?", category: "How-to", urgency: "low"},
	{ticket: "#4916", subject: "App crashes on upload", category: "Bug", urgency: "high"},
	{ticket: "#4917", subject: "Change plan to annual", category: "Billing", urgency: "med"},
	{ticket: "#4918", subject: "Add dark mode please", category: "Feature", urgency: "low"},
];

/** The followed lane classifies row 0 (#4914) in scene 7; scene 8's
 *  scramble finish order for the other four instances (docs: parallel
 *  result order not guaranteed). */
export const FOLLOWED_ROW = 0;
export const GHOST_FINISH_ORDER = [3, 1, 4, 2] as const;

/** Which inbox row each runtime instance classifies (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW).
 *  Consistent with GHOST_FINISH_ORDER: the spatial lanes 0,3,1,4 finish
 *  rows 3,1,4,2 — the docs' scrambled order, drawn. */
export const ROW_FOR_LANE = [3, 4, FOLLOWED_ROW, 1, 2] as const;

/** Which rows flag (urgency "high") — keep a full-strength urgency-cell
 *  residue (the flag reads as color, not a word). */
export const isFlagged = (row: number) => TICKETS[row]?.urgency === "high";

/** Cell matrix for a per-row fill mix (0 = before: category/urgency
 *  empty; 1 = after: classified). Text switches at 0.5 — DipSwap
 *  semantics; the dip itself is carried by cellTextOpacity in the rig. */
export const inboxRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((m, r) => {
		const mix = fillMix(r);
		const filled = mix >= 0.5;
		return [
			{text: m.ticket},
			{text: m.subject},
			{text: filled ? m.category : ""},
			{text: filled ? m.urgency : ""},
		];
	});

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Hourly"},
	{title: "Minute", value: "0"},
];

export const TICKETS_ROWS = [
	{title: "Operation", value: "Query Rows"},
	{title: "Table", value: "support_inbox"},
];

export const RECORD_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "Billing", …}'},
];

export const CLASSIFY_MODEL = "claude-sonnet-4-6";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[#4914 · Refund not received]";
export const ITEMS_REF = "<tickets.rows>";

// ── The armed schedule pill (cronstrue phrase + schedule-info format) ───────
// Phrase MUST match the Schedule block config on screen (Run frequency
// Hourly / Minute 0 → cronstrue "0 * * * *" = "Every hour").
export const SCHED_PHRASE = "Every hour";
export const NEXT_BEFORE = "Jun 13, 3:00 PM";
export const NEXT_AFTER = "Jun 13, 4:00 PM";

// ── The ChatPanel interior (scene 7) — the followed ticket classified ───────
export const CHAT_TICKET = "#4914 · Refund not received";
export const CHAT_TICKET_BODY =
	"I was charged twice and the refund never arrived. This is urgent.";
export const CHAT_CATEGORY = "Billing";
export const CHAT_URGENCY = "high";
