// Authored demo content for support-triage-v1 — see demo-corpus/README.md
// for the full trace. Every on-screen value comes from here.

import type {SimCell, SimColumn} from "../../components";

export const TICKET_COLUMNS: SimColumn[] = [
	{name: "ticket", type: "text"},
	{name: "from", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const TICKET_COL = 0;
export const FROM_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

export type Ticket = {
	ticket: string;
	from: string;
	category: string;
	urgency: string; // high | med | low
};

/** Row order = table order. ticket + from are pre-seeded; category +
 *  urgency are the run's authored output. Classification record only —
 *  no reply/send field exists. */
export const TICKETS: Ticket[] = [
	{ticket: "Refund didn't arrive", from: "dana@acme.co", category: "billing", urgency: "high"},
	{ticket: "Can't reset my password", from: "lee@northwind.io", category: "account", urgency: "med"},
	{ticket: "Dark mode request", from: "sam@orbit.dev", category: "feature", urgency: "low"},
	{ticket: "App crashes on upload", from: "priya@bolt.sh", category: "bug", urgency: "high"},
	{ticket: "Update billing address", from: "ravi@summit.com", category: "billing", urgency: "low"},
];

/** Rows with urgency = high keep a full-strength residue on the urgency
 *  cell (the priority flag reads as color, not a word). */
export const URGENT_ROWS = [0, 3];

/** The followed lane classifies row 0 in scene 7; scene 8's scramble
 *  finish order for the other four instances (docs: parallel result order
 *  not guaranteed). */
export const FOLLOWED_ROW = 0;
export const GHOST_FINISH_ORDER = [3, 1, 4, 2] as const;

/** Which table row each runtime instance classifies (lane 0 = top ghost …
 *  lane 4 = bottom ghost; lane 2 = the followed lane → FOLLOWED_ROW = 0).
 *  The four ghost lanes 0,1,3,4 cover the four non-followed rows {1,2,3,4}
 *  (lane 2's row 0 is done in scene 7). Their finish times come from
 *  GHOST_FINISH_ORDER (rows 3,1,4,2), so the SPATIAL finish order scrambles
 *  too — lane 0 (row 1) finishes 2nd, lane 1 (row 2) finishes 4th, lane 3
 *  (row 3) finishes 1st, lane 4 (row 4) finishes 3rd. */
export const ROW_FOR_LANE = [1, 2, FOLLOWED_ROW, 3, 4] as const;

/** Cell matrix for a per-row fill mix (0 = before: category/urgency empty;
 *  1 = after: classified). Text switches at 0.5 — DipSwap semantics; the
 *  dip itself is carried by cellTextOpacity in the rig. */
export const ticketRows = (fillMix: (row: number) => number): SimCell[][] =>
	TICKETS.map((tk, r) => {
		const mix = fillMix(r);
		const filled = mix >= 0.5;
		return [
			{text: tk.ticket},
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

export const QUERY_ROWS = [
	{title: "Operation", value: "Query Rows"},
	{title: "Table", value: "tickets"},
];

export const RECORD_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{"category": "billing", …}'},
];

export const CLASSIFIER_MODEL = "claude-sonnet-4-6";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[Refund didn't arrive]";
export const ITEMS_REF = "<querytickets.rows>";

// ── The followed ticket as the agent reads it (ChatPanel, scene 7) ──────────
export const FOLLOWED_TICKET = TICKETS[FOLLOWED_ROW];
export const CLASSIFY_CATEGORY = FOLLOWED_TICKET.category; // "billing"
export const CLASSIFY_URGENCY = FOLLOWED_TICKET.urgency; // "high"

// ── The armed schedule pill (cronstrue phrase + schedule-info format) ───────
export const SCHED_PHRASE = "Every hour";
export const NEXT_BEFORE = "Jun 13, 3:00 PM";
export const NEXT_AFTER = "Jun 13, 4:00 PM";
