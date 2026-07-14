// Authored demo content for support-triage-v1 — see demo-corpus/README.md
// for the full trace. Every on-screen value comes from here.

import type {SimCell, SimColumn} from "../../components";

export const TICKET_COLUMNS: SimColumn[] = [
	{name: "ticket", type: "text"},
	{name: "received", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const TICKET_COL = 0;
export const RECEIVED_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

// The first written column (anything >= this is run-produced and empty
// until fillMix >= 0.5).
export const FIRST_WRITTEN_COL = CATEGORY_COL;

export type Ticket = {
	ticket: string;
	received: string;
	category: string;
	urgency: string; // "high" | "med" | "low"
};

/** Row order = table order. category + urgency are the run's authored
 *  output (the Agent's structured classification, recorded by Upsert).
 *  Triage/record framing only — no reply fields exist. */
export const TICKETS: Ticket[] = [
	{ticket: "Payment failed at checkout", received: "2:01 PM", category: "billing", urgency: "high"},
	{ticket: "How do I export my data?", received: "2:03 PM", category: "how-to", urgency: "low"},
	{ticket: "App crashes on upload", received: "2:06 PM", category: "bug", urgency: "high"},
	{ticket: "Update billing address", received: "2:09 PM", category: "account", urgency: "med"},
	{ticket: "Love the new dashboard", received: "2:12 PM", category: "feedback", urgency: "low"},
];

/** A row is flagged when urgency is high — those cells keep a
 *  full-strength residue (the standing flag the desk wants you to see). */
export const isFlagged = (row: number) => TICKETS[row]?.urgency === "high";

/** The followed lane triages row 0 (Payment failed) in scene 7; scene 8's
 *  scramble finish order for the other four instances (docs: parallel
 *  result order not guaranteed). Row 2 (the bug, second `high`) lands
 *  first so both flags burn before the fair rows fill. */
export const FOLLOWED_ROW = 0;
export const GHOST_FINISH_ORDER = [2, 4, 1, 3] as const;

/** Which inbox row each runtime instance triages (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW).
 *  Consistent with GHOST_FINISH_ORDER. */
export const ROW_FOR_LANE = [2, 4, FOLLOWED_ROW, 1, 3] as const;

/** Cell matrix for a per-row fill mix (0 = before: category/urgency
 *  empty; 1 = after: triaged). Text switches at 0.5 — DipSwap semantics;
 *  the dip itself is carried by cellTextOpacity in the rig. */
export const ticketRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((t, r) => {
		const filled = fillMix(r) >= 0.5;
		return [
			{text: t.ticket},
			{text: t.received},
			{text: filled ? t.category : ""},
			{text: filled ? t.urgency : ""},
		];
	});

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Every 15 min"},
	{title: "Minute", value: "0"},
];

export const INBOX_ROWS = [
	{title: "Operation", value: "Query Rows"},
	{title: "Table", value: "tickets"},
];

export const RECORD_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "billing", …}'},
];

export const CLASSIFIER_MODEL = "claude-sonnet-4.6";
export const RESPONSE_FORMAT = "{category, urgency}";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[Payment failed at checkout]";
export const ITEMS_REF = "<inbox.rows>";

// ── The armed schedule pill (schedule-info caption format) ──────────────────
export const SCHED_PHRASE = "Every 15 min";
export const NEXT_BEFORE = "2:15 PM";
export const NEXT_AFTER = "2:30 PM";

// ── The ChatPanel aside content (scene 7 — the agent-anatomy beat) ──────────
// The followed ticket as the user message; the structured classification
// as the result; the assistant's recorded-confirmation bubble.
export const CHAT_TICKET = CURRENT_ITEM_VALUE.replace(/^\[|\]$/g, ""); // "Payment failed at checkout"
export const CHAT_CATEGORY = TICKETS[FOLLOWED_ROW].category; // "billing"
export const CHAT_URGENCY = TICKETS[FOLLOWED_ROW].urgency; // "high"
