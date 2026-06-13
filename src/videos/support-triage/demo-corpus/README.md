# demo-corpus — support-triage-v1

Authored fake content the video references. Every on-screen value comes
from here (mirrored into `../data.ts`). Nothing here is a real customer
or workspace.

## The inbox (`tickets` table)

Five incoming support tickets. `ticket` is pre-seeded (the subject line
the customer sent). `category` and `urgency` are EMPTY until the triage
run writes them.

| # | ticket | category (run-written) | urgency (run-written) |
|---|--------|------------------------|-----------------------|
| 1 | Refund not received — order #2231 | Billing | high |
| 2 | How do I export my data? | Account | low |
| 3 | App crashes on upload | Bug | high |
| 4 | Add dark mode please | Feature | low |
| 5 | Double charged this month | Billing | med |

- **Taxonomy** (the Agent's fixed category set, stated in its Messages
  instruction, not drawn): `Billing` / `Bug` / `Account` / `Feature`.
- **Urgency**: `low` / `med` / `high`. The two `high` rows (1, 3) keep a
  full-strength residue on the `urgency` cell — color is the signal, not
  a word you must read.

## The run

- Schedule fires hourly (`0 * * * *` → "Every hour").
- `Read Tickets` (Table `Query Rows`) returns the five rows →
  `<read tickets.rows>`.
- `Triage` (Parallel, collection-based) distributes them, one ticket per
  instance as `<parallel.currentItem>`.
- Each instance: `Classifier` (Agent, no tools) reads the ticket and
  decides `{category, urgency}` → `Record` (Table `Upsert Row`) upserts
  it back into the `tickets` table by ticket key.

## The followed lane (scene 7)

The camera follows row 1 — `Refund not received — order #2231`. The
ChatPanel shows: user message = the ticket; assistant answer =
`category: Billing · urgency: high`. The SAME frame the answer lands, the
Record block runs and row 1 fills.

## Scramble finish (scene 8)

Parallel result order is not guaranteed (the docs' sentence). The other
four instances finish in scramble order — rows 3, 5, 2, 4 — each filling
its `category`/`urgency` 0.7s after its lane settles (cause → effect).
