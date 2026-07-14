// Authored demo content for support-triage-v1 — see script-v1.md grounding.
// Every on-screen value comes from here.

import type {SimCell, SimColumn} from "../../components";

export const INBOX_COLUMNS: SimColumn[] = [
	{name: "ticket", type: "text"},
	{name: "channel", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const TICKET_COL = 0;
export const CHANNEL_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

export type Ticket = {
	ticket: string;
	channel: string;
	category: string; // written by the run
	urgency: string; // written by the run
};

/** Row order = table order. category + urgency are the run's authored
 *  outputs (the Agent's classification, written by Upsert Row). ticket +
 *  channel are pre-seeded. category ∈ {billing, bug, how-to, outage,
 *  feature}; urgency ∈ {high, normal, low}. Triage only — no reply. */
export const TICKETS: Ticket[] = [
	{ticket: "#4914 — checkout 500s", channel: "email", category: "bug", urgency: "high"},
	{ticket: "#4915 — how do I export?", channel: "chat", category: "how-to", urgency: "low"},
	{ticket: "#4916 — double charged", channel: "email", category: "billing", urgency: "high"},
	{ticket: "#4917 — dashboard blank", channel: "chat", category: "outage", urgency: "high"},
	{ticket: "#4918 — dark mode please", channel: "email", category: "feature", urgency: "low"},
];

/** The followed lane classifies row 0 (#4914) in scene 7; scene 8's
 *  scramble finish order for the other four instances (docs: parallel
 *  result order not guaranteed). */
export const FOLLOWED_ROW = 0;
export const GHOST_FINISH_ORDER = [2, 4, 1, 3] as const;

/** Which inbox row each runtime instance triages (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW).
 *  Consistent with GHOST_FINISH_ORDER. */
export const ROW_FOR_LANE = [2, 1, FOLLOWED_ROW, 3, 4] as const;

/** Cell matrix for a per-row fill mix (0 = before: category/urgency
 *  empty; 1 = after: classified). Text switches at 0.5 — DipSwap
 *  semantics; the dip is carried by cellTextOpacity in the rig. */
export const inboxRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((m, r) => {
		const mix = fillMix(r);
		const filled = mix >= 0.5;
		return [
			{text: m.ticket},
			{text: m.channel},
			{text: filled ? m.category : ""},
			{text: filled ? m.urgency : ""},
		];
	});

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Hourly"},
	{title: "Minute", value: "0"},
];

export const INBOX_ROWS = [
	{title: "Operation", value: "Query Rows"},
	{title: "Filter", value: "status = open"},
];

export const UPDATE_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "bug", …}'},
];

export const CLASSIFIER_MODEL = "claude-sonnet-4-6";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[#4914 — checkout 500s]";
export const ITEMS_REF = "<inbox.rows>";

// ── The agent's chat (scene 7 ChatPanel interior) ───────────────────────────
// The followed ticket as the user message; the assistant's answer is the
// classification it writes. No reply is drafted — it classifies and records.
export const CHAT_TICKET = "#4914 — checkout returns 500 on submit";
export const CHAT_CATEGORY = "bug";
export const CHAT_URGENCY = "high";

// ── The armed schedule pill (cronstrue phrase + schedule-info format) ───────
export const SCHED_PHRASE = "Every hour";
export const NEXT_BEFORE = "Jun 13, 3:00 PM";
export const NEXT_AFTER = "Jun 13, 4:00 PM";
