// Authored demo content for support-triage-v1 — see demo-corpus/README.md
// for the full trace. Every on-screen value comes from here.

import type {SimCell, SimColumn} from "../../components";

export const QUEUE_COLUMNS: SimColumn[] = [
	{name: "subject", type: "text"},
	{name: "body", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const SUBJECT_COL = 0;
export const BODY_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

export type Ticket = {
	subject: string;
	body: string;
	category: string; // billing | account | bug | feature
	urgency: string; // high | med | low — "high" rows flag themselves
};

/** Row order = table order. category + urgency are the run's authored
 *  output (the Agent returns them; the Record block writes them).
 *  Triage/record only — no reply field exists. */
export const TICKETS: Ticket[] = [
	{subject: "Card declined at checkout", body: "payment keeps failing", category: "billing", urgency: "high"},
	{subject: "How do I export my data?", body: "looking for a CSV option", category: "account", urgency: "low"},
	{subject: "Dashboard won't load", body: "blank screen after update", category: "bug", urgency: "med"},
	{subject: "Whole workspace is down", body: "no one can sign in", category: "bug", urgency: "high"},
	{subject: "Add dark mode please", body: "would love a dark theme", category: "feature", urgency: "low"},
];

/** The followed lane classifies row 1 (index 0) in scene 7; scene 8's
 *  scramble finish order for the other four instances (docs: parallel
 *  result order not guaranteed). Table-row terms: 4, 2, 5, 3. */
export const FOLLOWED_ROW = 0;
export const GHOST_FINISH_ORDER = [3, 1, 4, 2] as const;

/** Which queue row each runtime instance triages (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW). */
export const ROW_FOR_LANE = [1, 2, FOLLOWED_ROW, 3, 4] as const;

/** Cell matrix for a per-row fill mix (0 = before: category/urgency
 *  empty; 1 = after: triaged). Text switches at 0.5 — DipSwap semantics;
 *  the dip itself is carried by cellTextOpacity in the rig. */
export const queueRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((tkt, r) => {
		const mix = fillMix(r);
		const filled = mix >= 0.5;
		return [
			{text: tkt.subject},
			{text: tkt.body},
			{text: filled ? tkt.category : ""},
			{text: filled ? tkt.urgency : ""},
		];
	});

/** Which urgency rows keep a full-strength flag residue (the "high" ones). */
export const isFlagged = (row: number) => TICKETS[row]?.urgency === "high";

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Hourly"},
	{title: "Minute", value: "0"},
];

export const RECORD_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "billing", …}'},
];

// Agent ("Classify") — authored docs example `classify-message`:
// Model claude-sonnet-4-6, Messages "Classify <…>". No tools.
export const CLASSIFY_MODEL = "claude-sonnet-4-6";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[Card declined at checkout]";
export const ITEMS_REF = "<tickets.rows>";

// The followed ticket, shown in the ChatPanel interior (scene 7).
export const CHAT_TICKET_SUBJECT = "Card declined at checkout";
export const CHAT_TICKET_BODY = "payment keeps failing on pro plan";
export const CHAT_ANSWER_CATEGORY = "billing";
export const CHAT_ANSWER_URGENCY = "high";

// ── The armed schedule pill (cronstrue phrase + schedule-info format) ───────
export const SCHED_PHRASE = "Every hour";
export const NEXT_BEFORE = "Jun 13, 3:00 PM";
export const NEXT_AFTER = "Jun 13, 4:00 PM";
