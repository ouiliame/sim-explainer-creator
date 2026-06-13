// Authored demo content for lead-router-v1 — every on-screen value comes
// from here, traced in script-v1.md's grounding section to the registry
// (apps/sim/blocks/blocks/*.ts) and the docs' authored examples
// (CLASSIFY_WORKFLOW, CONDITION_ROUTE_WORKFLOW).

// ── Start trigger ────────────────────────────────────────────────────────────
// CONDITION_ROUTE_WORKFLOW: { title: 'Input', value: 'Ticket' } — ours is a
// lead. The bare label before the run; the concrete payload resolves in the
// run beat (DipSwap LEAD_LABEL → the lead's identity).
export const START_INPUT_LABEL = "Lead";

// ── Agent (Classifier) ───────────────────────────────────────────────────────
// CLASSIFY_WORKFLOW rows verbatim: Model claude-sonnet-4-6, Messages
// "Classify <start.input>". The <start.input> tag resolves to the lead.
export const AGENT_MODEL = "claude-sonnet-4-6";
export const START_INPUT_TAG = "<start.input>";

// ── Condition branches (registry condition.ts; docs branch anatomy) ─────────
// Labels follow the product's If / else if / else convention
// (CONDITION_ROUTE uses If / else; the third rung is the product's own
// `else if`). Values are JS expressions over the classifier's class output —
// the product's own <block.output> reference syntax (condition.ts
// bestPractices). The `else` branch carries no value (product renders "-").
export const BRANCH_LABELS = ["If", "else if", "else"] as const;
export const BRANCH_VALUES = [
	"<classifier.class> === 'hot'",
	"<classifier.class> === 'warm'",
	undefined, // else → catch-all (cold); product shows "-"
] as const;

// Which branch index each class matches.
export const HOT = 0;
export const WARM = 1;
export const COLD = 2;

// ── Three terminal Table blocks (registry table.ts) ─────────────────────────
// Operation label verbatim `Insert Row` (insert_row); Table-selector title
// verbatim `Table` with the per-class destination table name. Blocks are
// user-named after their branch.
export const TABLE_NAMES = ["Insert Hot", "Insert Warm", "Insert Cold"] as const;
export const TABLE_TARGETS = ["hot-leads", "warm-leads", "cold-leads"] as const;
export const tableRows = (i: number) => [
	{title: "Operation", value: "Insert Row"},
	{title: "Table", value: TABLE_TARGETS[i]},
];

// ── The runs ─────────────────────────────────────────────────────────────────
// Run 1 (scenes 3–7): an inbound hot lead.
export const LEAD1 = "Acme Corp · 250 seats";
export const LEAD1_CHAT = 'Acme Corp · 250 seats · "need a demo this week"';
export const LEAD1_CLASS = "hot";
export const LEAD1_MATCH = HOT;

// Run 2 (scene 8 coda): a different lead → a different branch.
export const LEAD2 = "Globex · trial signup";
export const LEAD2_CHAT = 'Globex · trial signup · "just exploring options"';
export const LEAD2_CLASS = "warm";
export const LEAD2_MATCH = WARM;
