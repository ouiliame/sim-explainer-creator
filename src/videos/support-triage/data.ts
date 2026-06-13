// Authored demo content for support-triage-v1 — see script-v1.md grounding.
// Every on-screen value comes from here. Modeled on the docs' authored
// TABLE_ENRICH_WORKFLOW ("Using tables in workflows": query unprocessed
// rows → Agent classifies → write the result back).

import type {SimCell, SimColumn} from "../../components";

export const INBOX_COLUMNS: SimColumn[] = [
	{name: "subject", type: "text"},
	{name: "from", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const SUBJECT_COL = 0;
export const FROM_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

export type Ticket = {
	subject: string;
	from: string;
	category: string; // run output
	urgency: string; // run output: "urgent" | "high" | "low"
};

/** Row order = table order. category + urgency are the run's authored
 *  outputs (the Agent's classification, upserted by the Record block);
 *  subject + from are pre-seeded. Triage/record framing only — no reply
 *  field exists. */
export const TICKETS: Ticket[] = [
	{subject: "Double charged this month", from: "ana@acme.io", category: "billing", urgency: "urgent"},
	{subject: "How do I export my data?", from: "lee@northwind.co", category: "how-to", urgency: "low"},
	{subject: "Typo on the pricing page", from: "sam@hooli.com", category: "feedback", urgency: "low"},
	{subject: "App crashes on upload", from: "pat@globex.net", category: "bug", urgency: "urgent"},
	{subject: "Reset my password", from: "kim@initech.org", category: "account", urgency: "high"},
];

/** Which urgency keeps a full-strength residue (priority reads as color). */
export const isUrgent = (urgency: string) => urgency === "urgent";

/** The followed lane triages row 4 (index 3) in scene 7; scene 8's
 *  scramble finish order for the other four instances (docs: parallel
 *  result order not guaranteed). */
export const FOLLOWED_ROW = 3;
export const GHOST_FINISH_ORDER = [1, 4, 0, 2] as const;

/** Which inbox row each runtime instance triages (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW).
 *  Consistent with GHOST_FINISH_ORDER: lanes 0,3,1,4 finish rows
 *  1,4,0,2 — the docs' scrambled order, drawn. */
export const ROW_FOR_LANE = [1, 0, FOLLOWED_ROW, 4, 2] as const;

/** Cell matrix for a per-row fill mix (0 = before: category/urgency
 *  empty; 1 = after: triaged). Text switches at 0.5 — DipSwap semantics;
 *  the dip itself is carried by cellTextOpacity in the rig. */
export const inboxRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((tk, r) => {
		const mix = fillMix(r);
		const filled = mix >= 0.5;
		return [
			{text: tk.subject},
			{text: tk.from},
			{text: filled ? tk.category : ""},
			{text: filled ? tk.urgency : ""},
		];
	});

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Hourly"},
	{title: "Minute", value: "0"},
];

export const INBOX_ROWS = [
	{title: "Operation", value: "Query Rows"},
	{title: "Filter", value: "status = new"},
];

export const RECORD_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "billing", …}'},
];

export const CLASSIFY_MODEL = "claude-sonnet-4-6";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[App crashes on upload]";
export const ITEMS_REF = "<inbox.rows>";

// ── The armed schedule pill (cronstrue phrase + schedule-info format) ───────
export const SCHED_PHRASE = "Every hour";
export const NEXT_BEFORE = "Jun 13, 3:00 PM";
export const NEXT_AFTER = "Jun 13, 4:00 PM";
