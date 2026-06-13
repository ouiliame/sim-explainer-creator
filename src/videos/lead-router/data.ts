// Authored demo content for lead-router-v1 — see demo-corpus/README.md.
// Every on-screen value comes from here, traced to the registry / docs.

import type {SimCell, SimColumn} from "../../components";

// ── The chain block rows (registry-verbatim titles) ─────────────────────────
// Start: input-format row. Docs CONDITION_ROUTE / CLASSIFY use {title:"Input"}.
export const START_ROWS = [{title: "Input", value: "Lead"}];

// Agent: Model + Messages (CLASSIFY_WORKFLOW order/values). Model
// claude-sonnet-4-6 is the docs' authored value. The instruction is the
// classify task; <start.input> is the live reference into the agent's prompt.
export const AGENT_MODEL = "claude-sonnet-4-6";
export const CLASSIFY_TAG = "<start.input>";

// ── The Condition branch rows ───────────────────────────────────────────────
// condition.ts: subBlock `conditions` (condition-input) — JS expressions over
// <block.output> refs. Docs draw branches as {label, value}; the registry
// allows N condition rows (If / else if / else). We branch on the agent's
// classification field <agent.tier>. "else" carries no expression (the docs'
// trailing else has no value → renders "-").
export const TIER_TAG = "<agent.tier>";
export const BRANCHES = [
	{key: "hot", label: "If", expr: "'hot'"}, // <agent.tier> === 'hot'
	{key: "warm", label: "else if", expr: "'warm'"}, // <agent.tier> === 'warm'
	{key: "cold", label: "else", expr: null}, // the fallthrough
] as const;

export type BranchKey = "hot" | "warm" | "cold";

// The three destination Table blocks (Insert Row into a different table).
// table.ts: name "Table", operation label verbatim "Insert Row" (insert_row);
// the Table row names the destination table (tableSelector, title "Table").
export const TABLE_NAMES: Record<BranchKey, string> = {
	hot: "hot-leads",
	warm: "warm-leads",
	cold: "cold-leads",
};

// ── The destination table surface (one surface; caption swaps per run) ──────
export const DEST_COLUMNS: SimColumn[] = [
	{name: "lead", type: "text"},
	{name: "score", type: "text"},
];
export const LEAD_COL = 0;
export const SCORE_COL = 1;

// Pre-seeded rows that already live in each table before the run (so the
// appended lead reads as a NEW row, not the table's first). The new row lands
// in slot index 4 (the 5th row) when the matched Table block runs.
export const APPEND_ROW = 4;

type DestRow = {lead: string; score: string};
export const DEST_SEED: Record<BranchKey, DestRow[]> = {
	hot: [
		{lead: "Northwind Trading", score: "hot"},
		{lead: "Acme Robotics", score: "hot"},
		{lead: "Lumen Health", score: "hot"},
		{lead: "Vela Logistics", score: "hot"},
	],
	warm: [
		{lead: "Orchard Foods", score: "warm"},
		{lead: "Brightpath EDU", score: "warm"},
		{lead: "Cobalt Studio", score: "warm"},
		{lead: "Tindle Group", score: "warm"},
	],
	cold: [
		{lead: "Fenwick Tools", score: "cold"},
		{lead: "Maple & Co", score: "cold"},
		{lead: "Static Labs", score: "cold"},
		{lead: "Greylock Tea", score: "cold"},
	],
};

// ── The two runs (the lesson is visible only by contrast) ───────────────────
// Run 1: a HOT inbound lead → matches the first branch → hot-leads.
// Run 2: a COLD inbound lead → falls through to else → cold-leads.
export const RUNS: Record<
	"run1" | "run2",
	{lead: string; tier: BranchKey; branch: 0 | 1 | 2}
> = {
	run1: {lead: "Hyperion AI", tier: "hot", branch: 0},
	run2: {lead: "Dorne Bakery", tier: "cold", branch: 2},
};

export const branchIndex = (key: BranchKey): 0 | 1 | 2 =>
	key === "hot" ? 0 : key === "warm" ? 1 : 2;

/** Cell matrix for the destination surface of branch `key`, with the appended
 *  row revealed at `appendMix` (0 = seed only, 1 = lead row present). */
export const destRows = (key: BranchKey, appendMix: number): SimCell[][] => {
	const seed = DEST_SEED[key];
	const run = key === "hot" ? RUNS.run1 : key === "cold" ? RUNS.run2 : null;
	const rows: SimCell[][] = seed.map((r) => [{text: r.lead}, {text: r.score}]);
	// The appended lead row (only the matched table ever shows it).
	const appended =
		run && appendMix >= 0.5 ? [{text: run.lead}, {text: run.tier}] : [{text: ""}, {text: ""}];
	rows[APPEND_ROW] = appended;
	return rows;
};
