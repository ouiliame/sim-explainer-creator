// Authored demo content for support-triage-v1 — see script-v1.md grounding.
// Every on-screen value comes from here. Ported in spirit from market-desk's
// data.ts (the #1 exemplar): a pre-seeded table whose run-written columns fill
// row by row, with a colour-only flag on the rows that matter.

import type {SimCell, SimColumn} from "../../components";

export const INBOX_COLUMNS: SimColumn[] = [
	{name: "subject", type: "text"},
	{name: "sender", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const SUBJECT_COL = 0;
export const SENDER_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

export type Ticket = {
	subject: string;
	sender: string;
	category: string; // billing | bug | how-to | feature | account
	urgency: string; // high | normal | low
};

/** Row order = table order. subject + sender are pre-seeded (the inbox);
 *  category + urgency are the run's authored output, written back per ticket.
 *  urgency = high marks a ticket the desk wants kept in view (colour flag).
 *  Triage/record only — no reply, assignment, or SLA field exists. */
export const TICKETS: Ticket[] = [
	{subject: "Double charged this month", sender: "rae@acme.io", category: "billing", urgency: "high"},
	{subject: "How do I export my data?", sender: "lin@hatch.co", category: "how-to", urgency: "low"},
	{subject: "Dashboard won't load", sender: "omar@volt.dev", category: "bug", urgency: "high"},
	{subject: "Add dark mode please", sender: "kai@nimbus.app", category: "feature", urgency: "low"},
	{subject: "Can't reset my password", sender: "tess@orbit.gg", category: "account", urgency: "normal"},
];

/** The followed lane triages row 1 (index 0) in scene 7; scene 8's scramble
 *  finish order for the other four instances (docs: parallel result order not
 *  guaranteed). */
export const FOLLOWED_ROW = 0;
export const GHOST_FINISH_ORDER = [2, 4, 1, 3] as const;

/** Which table row each runtime instance triages (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW).
 *  Consistent with GHOST_FINISH_ORDER: lanes 0,3,1,4 finish rows
 *  2,3,4,1 — a scrambled order, drawn. */
export const ROW_FOR_LANE = [2, 4, FOLLOWED_ROW, 3, 1] as const;

/** Cell matrix for a per-row fill mix (0 = before: category/urgency empty;
 *  1 = after: triaged). Text switches at 0.5 — DipSwap semantics; the dip
 *  itself is carried by cellTextOpacity in the rig. */
export const inboxRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((tk, r) => {
		const mix = fillMix(r);
		const filled = mix >= 0.5;
		return [
			{text: tk.subject},
			{text: tk.sender},
			{text: filled ? tk.category : ""},
			{text: filled ? tk.urgency : ""},
		];
	});

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Hourly"},
	{title: "Minute", value: "0"},
];

// The source Table block ("Tickets"): query the unprocessed batch.
export const TICKETS_ROWS = [
	{title: "Operation", value: "Query Rows"},
	{title: "Filter", value: "status = new"},
];

// The inner write-back Table block ("Update"): upsert the classification.
export const UPDATE_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "billing", …}'},
];

export const AGENT_MODEL = "claude-sonnet-4-6";
export const CLASSIFY_MESSAGES = "Classify <parallel.currentItem>";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[Double charged this month]";
export const ITEMS_REF = "<tickets.rows>";

// The followed ticket's classification, shown in the ChatPanel (scene 7) and
// written into row 0 — the chat's answer EQUALS the row the Table block writes.
export const FOLLOWED_CATEGORY = "billing";
export const FOLLOWED_URGENCY = "high";

// ── The armed schedule pill (cronstrue phrase + schedule-info format) ───────
export const SCHED_PHRASE = "Every hour";
export const NEXT_BEFORE = "Jun 13, 3:00 PM";
export const NEXT_AFTER = "Jun 13, 4:00 PM";
