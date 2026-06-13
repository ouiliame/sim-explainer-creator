// Authored demo content for support-triage-v1 — see script-v1.md grounding.
// Every on-screen value comes from here.

import type {SimCell, SimColumn} from "../../components";

export const TICKET_COLUMNS: SimColumn[] = [
	{name: "subject", type: "text"},
	{name: "status", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const SUBJECT_COL = 0;
export const STATUS_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

export type Ticket = {
	subject: string;
	status: string; // pre-seeded "open" (the run classifies; it never closes)
	category: string; // Agent-written: billing / bug / account / how-to
	urgency: string; // Agent-written: high / low
};

/** Row order = table order. category + urgency are the run's authored
 *  output; status is pre-seeded "open". Urgency `high` keeps a stronger
 *  cell residue so it reads as color, not a parsed word. Classification
 *  framing only — no reply/close fields exist. */
export const TICKETS: Ticket[] = [
	{subject: "Refund never arrived", status: "open", category: "billing", urgency: "high"},
	{subject: "How do I export data?", status: "open", category: "how-to", urgency: "low"},
	{subject: "App crashes on upload", status: "open", category: "bug", urgency: "high"},
	{subject: "Change my email address", status: "open", category: "account", urgency: "low"},
	{subject: "Charged twice this month", status: "open", category: "billing", urgency: "high"},
];

/** The followed lane classifies row 0 (`Refund never arrived`) in scene
 *  7; scene 8's scramble finish order for the other four instances
 *  (docs: parallel result order not guaranteed). */
export const FOLLOWED_ROW = 0;
export const GHOST_FINISH_ORDER = [2, 4, 1, 3] as const;

/** Which ticket row each runtime instance classifies (lane 0 = top ghost
 *  … lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW).
 *  Consistent with GHOST_FINISH_ORDER: spatial lanes 0,3,1,4 finish rows
 *  2,4,1,3 — the docs' scrambled order, drawn. */
export const ROW_FOR_LANE = [2, 1, FOLLOWED_ROW, 4, 3] as const;

/** Cell matrix for a per-row fill mix (0 = before: category/urgency
 *  empty; 1 = after: classified). Text switches at 0.5 — DipSwap
 *  semantics; the dip itself is carried by cellTextOpacity in the rig. */
export const ticketRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((tk, r) => {
		const mix = fillMix(r);
		const filled = mix >= 0.5;
		return [
			{text: tk.subject},
			{text: tk.status},
			{text: filled ? tk.category : ""},
			{text: filled ? tk.urgency : ""},
		];
	});

/** Rows the high-urgency flag burns on (urgency === "high"). */
export const isUrgent = (r: number) => TICKETS[r]?.urgency === "high";

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Hourly"},
	{title: "Minute", value: "0"},
];

export const UPDATE_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "billing", …}'},
];

export const CLASSIFY_MODEL = "claude-sonnet-4-6";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[Refund never arrived]";
export const ITEMS_REF = "<tickets>";

// ── The followed instance's chat (scene 7 — ChatPanel interior) ─────────────
export const CHAT_TICKET = "Refund never arrived";
export const CHAT_CATEGORY = "billing";
export const CHAT_URGENCY = "high";

// ── The armed schedule pill (cronstrue phrase + schedule-info format) ───────
export const SCHED_PHRASE = "Every hour";
export const NEXT_BEFORE = "Jun 13, 3:00 PM";
export const NEXT_AFTER = "Jun 13, 4:00 PM";
