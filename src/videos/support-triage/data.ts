// Authored demo content for support-triage-v1 — see script-v1.md grounding.
// Every on-screen value comes from here. The Agent's Messages + Model are
// ported VERBATIM from the docs' authored `classify-message` example
// (apps/docs/components/workflow-preview/examples.ts).

import type {SimColumn} from "../../components";

export const TICKET_COLUMNS: SimColumn[] = [
	{name: "id", type: "text"},
	{name: "subject", type: "text"},
	{name: "category", type: "text"},
	{name: "urgency", type: "text"},
];

export const ID_COL = 0;
export const SUBJECT_COL = 1;
export const CATEGORY_COL = 2;
export const URGENCY_COL = 3;

export type Ticket = {
	id: string;
	subject: string;
	category: string;
	urgency: string; // "high" flags the urgency cell (full-strength residue)
};

/** Row order = table order. category + urgency are the run's authored
 *  outputs (the Classifier's structured result); id + subject are
 *  pre-seeded. Triage/record only — no reply field exists. */
export const TICKETS: Ticket[] = [
	{id: "#4827", subject: "Refund not received", category: "billing", urgency: "high"},
	{id: "#4828", subject: "How do I export my data?", category: "how-to", urgency: "low"},
	{id: "#4829", subject: "Login fails after reset", category: "bug", urgency: "high"},
	{id: "#4830", subject: "Add seats to my plan", category: "billing", urgency: "normal"},
	{id: "#4831", subject: "Feature idea: dark mode", category: "feedback", urgency: "low"},
];

/** "high" urgency = the flag (full-strength urgency-cell residue). */
export const isUrgent = (row: number) => TICKETS[row]?.urgency === "high";

/** The followed lane classifies row 0 (#4827) in scene 7; scene 8's
 *  scramble finish order for the other four instances (parallel result
 *  order not guaranteed). */
export const FOLLOWED_ROW = 0;
/** Table rows the four ghost instances finish, in scramble order. */
export const GHOST_FINISH_ORDER = [2, 4, 1, 3] as const;

/** Which table row each runtime instance (lane) classifies. Lane 2 = the
 *  followed lane → FOLLOWED_ROW. Lanes 0,1,3,4 map to the remaining rows
 *  so the SPATIAL finish order scrambles too. */
export const ROW_FOR_LANE = [1, 3, FOLLOWED_ROW, 2, 4] as const;

// ── Block row values (registry-verbatim titles; script-v1 grounding) ────────
export const SCHED_ROWS = [
	{title: "Run frequency", value: "Every X Minutes"},
	{title: "Interval (minutes)", value: "15"},
];

export const TICKETS_ROWS = [{title: "Operation", value: "Query Rows"}];

export const UPDATE_ROWS = [
	{title: "Operation", value: "Upsert Row"},
	{title: "Row Data", value: '{ "category": "billing", … }'},
];

export const CLASSIFIER_MODEL = "claude-sonnet-4-6";
export const CLASSIFIER_MESSAGES = "Classify";
export const RESPONSE_FORMAT = "{ category, urgency }";
export const CURRENT_ITEM_TAG = "<parallel.currentItem>";
export const CURRENT_ITEM_VALUE = "[#4827 · Refund not received]";
export const ITEMS_REF = "<tickets.rows>";

// ── The armed schedule pill (frequency phrase + schedule-info format) ───────
export const SCHED_PHRASE = "Every 15 minutes";
export const NEXT_BEFORE = "Jun 13, 2:15 PM";
export const NEXT_AFTER = "Jun 13, 2:30 PM";

// ── The agent-chat aside content (scene 7) — the followed ticket #4827 ──────
export const CHAT_TICKET = "Refund not received";
export const CHAT_CATEGORY = "billing";
export const CHAT_URGENCY = "high";
