// Authored demo content for lead-router-v1 — every on-screen value comes
// from here, traced to the registry / docs in script-v1.md grounding.

import type {SimCell, SimColumn} from "../../components";

// ── The chain blocks (registry-verbatim titles) ─────────────────────────────

export const START_ROWS = [{title: "Input", value: "Inbound lead"}];

export const CLASSIFY_MODEL = "claude-sonnet-4-6"; // docs CLASSIFY_WORKFLOW
export const CLASSIFY_MESSAGES_TAG = "<start.input>"; // resolves to the lead
// The inbound lead the run routes (resolves in Classify's Messages, scene 4).
export const LEAD_VALUE = "[Acme Corp — 250 seats, eval now]";

// ── The Condition branches (condition-input: if / else if / else) ───────────
// Branch values are JS expressions referencing the classifier's tier via the
// product's <> reference syntax (registry bestPractices; docs CONDITION_ROUTE).
export const CLASSIFY_TIER_TAG = "<classify.tier>";

export type Tier = "hot" | "warm" | "cold";

// label = the product's if/else-if/else; the `tier` is the value the branch
// expression compares to; matched = which branch the demo run takes.
export const BRANCHES: {label: string; tier: Tier; matched: boolean}[] = [
	{label: "if", tier: "hot", matched: true},
	{label: "else if", tier: "warm", matched: false},
	{label: "else", tier: "cold", matched: false},
];

export const MATCHED_LANE = 0; // index into BRANCHES / lanes — the hot lane

// ── The three Table branch targets (Insert Row into a named table) ──────────
export const TABLE_BLOCKS: {name: string; table: string}[] = [
	{name: "Hot leads", table: "hot-leads"},
	{name: "Warm leads", table: "warm-leads"},
	{name: "Cold leads", table: "cold-leads"},
];

// Row Data shown truncated (module-5 truncation rule) — the full write is
// visible in the destination table row it lands in.
export const TABLE_ROWDATA = '{"lead": <start.input>, …}';

// ── The hot-leads destination table (the surface the hot branch writes) ─────
export const HOT_COLUMNS: SimColumn[] = [
	{name: "lead", type: "text"},
	{name: "company", type: "text"},
	{name: "tier", type: "text"},
];

export type LeadRow = {lead: string; company: string; tier: string};

// Pre-seeded prior hot leads + ONE empty row the run fills (scene 6).
export const HOT_SEEDED: LeadRow[] = [
	{lead: "Dana Wu", company: "Northwind", tier: "hot"},
	{lead: "Raj Patel", company: "Globex", tier: "hot"},
	{lead: "Mei Lin", company: "Initech", tier: "hot"},
];

// The new row the Insert Row write appends (the lead just routed).
export const HOT_NEW_ROW: LeadRow = {lead: "Sam Cole", company: "Acme Corp", tier: "hot"};

export const HOT_NEW_ROW_INDEX = HOT_SEEDED.length; // 3 — the empty/filling row

/** Destination-table rows for a fill mix (0 = new row empty; 1 = filled). */
export const hotRows = (fillMix: number): SimCell[][] => {
	const rows = HOT_SEEDED.map((r) => [{text: r.lead}, {text: r.company}, {text: r.tier}]);
	const filled = fillMix >= 0.5;
	rows.push([
		{text: filled ? HOT_NEW_ROW.lead : ""},
		{text: filled ? HOT_NEW_ROW.company : ""},
		{text: filled ? HOT_NEW_ROW.tier : ""},
	]);
	return rows;
};
