// Authored demo content for support-triage-v1 — see script-v1.md grounding.
// Every on-screen value comes from here.

import type {SimCell, SimColumn} from "../../components";

export const BOARD_COLUMNS: SimColumn[] = [
	{name: "subject", type: "text"},
	{name: "customer", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const SUBJECT_COL = 0;
export const CUSTOMER_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

export type Ticket = {
	subject: string;
	customer: string;
	category: string;
	urgency: string; // "high" is the triage flag (full residue), else "normal" / "low"
};

/** Row order = table order. category/urgency are the run's authored
 *  outputs (the Agent classifies, the Record block upserts). The two
 *  `high` rows flag themselves. Triage/record framing only — no reply
 *  fields exist. */
export const TICKETS: Ticket[] = [
	{subject: "Card declined on renewal", customer: "Acme Co", category: "Billing", urgency: "high"},
	{subject: "Export to CSV is empty", customer: "Lumen Labs", category: "Bug", urgency: "normal"},
	{subject: "Add dark mode please", customer: "Rivet", category: "Feature", urgency: "low"},
	{subject: "How do I invite teammates?", customer: "Nimbus", category: "How-to", urgency: "low"},
	{subject: "API returning 503s", customer: "Forge", category: "Outage", urgency: "high"},
];

/** The followed lane classifies row 1 (index 0, the Billing ticket) in
 *  scene 7; scene 8's scramble finish order for the other four instances
 *  (docs: parallel result order not guaranteed). */
export const FOLLOWED_ROW = 0;
export const GHOST_FINISH_ORDER = [3, 1, 4, 2] as const;

/** Which board row each runtime instance classifies (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW).
 *  Spatial lanes 0,1,3,4 finish rows 1,3,4,2 — a scrambled order. */
export const ROW_FOR_LANE = [1, 3, FOLLOWED_ROW, 4, 2] as const;

/** Cell matrix for a per-row fill mix (0 = before: category/urgency
 *  empty; 1 = after: classified). Text switches at 0.5 — DipSwap
 *  semantics; the dip is carried by cellTextOpacity in the rig. */
export const boardRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((tkt, r) => {
		const filled = fillMix(r) >= 0.5;
		return [
			{text: tkt.subject},
			{text: tkt.customer},
			{text: filled ? tkt.category : ""},
			{text: filled ? tkt.urgency : ""},
		];
	});

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Hourly"},
	{title: "Minute", value: "0"},
];

export const TICKETS_ROWS = [
	{title: "Operation", value: "Query Rows"},
	{title: "Table", value: "support_tickets"},
];

export const RECORD_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "Billing", …}'},
];

export const AGENT_MODEL = "claude-sonnet-4-6";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[Card declined on renewal]";
export const ITEMS_REF = "<tickets.rows>";

// ── The armed schedule pill (cronstrue-style phrase + schedule-info format) ──
export const SCHED_PHRASE = "Every 15 min";
export const NEXT_BEFORE = "2:15 PM";
export const NEXT_AFTER = "2:30 PM";

// ── The ChatPanel aside content (scene 7, case-19 agent-anatomy) ────────────
// The followed ticket as the user message; the agent's structured answer.
export const CHAT_TICKET_SUBJECT = "Card declined on renewal";
export const CHAT_TICKET_CUSTOMER = "Acme Co";
export const CHAT_ANSWER_CATEGORY = "Billing";
export const CHAT_ANSWER_URGENCY = "high";
