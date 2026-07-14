// Authored demo content for support-triage-v1 — see script-v1.md grounding.
// Every on-screen value comes from here, traced to the product registry.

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
	urgency: string; // "urgent"/"high" flag rows keep a strong residue
};

/** Row order = table order. category + urgency are the run's authored
 *  output (the Classifier's decision, recorded by the Table block).
 *  Triage/record framing only — no reply field exists anywhere. */
export const TICKETS: Ticket[] = [
	{ticket: "#4821", subject: "Can't log in after reset", category: "account", urgency: "high"},
	{ticket: "#4822", subject: "How do I export a run?", category: "how-to", urgency: "low"},
	{ticket: "#4823", subject: "Charts stopped loading", category: "bug", urgency: "normal"},
	{ticket: "#4824", subject: "Double charge on invoice", category: "billing", urgency: "urgent"},
	{ticket: "#4825", subject: "Add a teammate to seat", category: "account", urgency: "normal"},
];

/** A row's urgency reads as a priority flag when urgent/high. */
export const isFlagged = (r: number) =>
	TICKETS[r].urgency === "urgent" || TICKETS[r].urgency === "high";

/** The followed lane triages row 4 (index 3) in scene 7; scene 8's
 *  scramble finish order for the other four instances (docs: parallel
 *  result order not guaranteed). */
export const FOLLOWED_ROW = 3;
export const GHOST_FINISH_ORDER = [2, 0, 4, 1] as const;

/** Which inbox row each runtime instance triages (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW). */
export const ROW_FOR_LANE = [2, 0, FOLLOWED_ROW, 4, 1] as const;

/** Cell matrix for a per-row fill mix (0 = before: category/urgency
 *  empty; 1 = after: triaged). Text switches at 0.5 — DipSwap semantics;
 *  the dip is carried by cellTextOpacity in the rig. */
export const inboxRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((t, r) => {
		const mix = fillMix(r);
		const filled = mix >= 0.5;
		return [
			{text: t.ticket},
			{text: t.subject},
			{text: filled ? t.category : ""},
			{text: filled ? t.urgency : ""},
		];
	});

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Every 15 min"},
	{title: "Minute", value: "0"},
];

export const RECORD_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "billing", …}'},
];

export const CLASSIFIER_MODEL = "claude-sonnet-4-6";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[Double charge on invoice]";
export const ITEMS_REF = "<inbox.tickets>";

// ── The followed ticket, as it appears in the agent chat (scene 7) ──────────
export const FOLLOWED_SUBJECT = TICKETS[FOLLOWED_ROW].subject;
export const FOLLOWED_BODY = "I was billed twice for the same invoice this month — please take a look.";
export const FOLLOWED_CATEGORY = TICKETS[FOLLOWED_ROW].category; // "billing"
export const FOLLOWED_URGENCY = TICKETS[FOLLOWED_ROW].urgency; // "urgent"

// ── The armed schedule pill (phrase + schedule-info caption format) ─────────
export const SCHED_PHRASE = "Every 15 min";
export const NEXT_BEFORE = "2:15 PM";
export const NEXT_AFTER = "2:30 PM";
