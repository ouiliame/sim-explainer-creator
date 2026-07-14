# demo-corpus — support-triage-v1

The invented company-inbox content the video references. Every on-screen
value traces here, and from here to product truth (see `script-v1.md`
grounding). Nothing is real customer data.

## The inbox table (`tickets`)

Five incoming support tickets for a fictional SaaS ("Acme"). Columns
match the authored `TABLE_ROUNDTRIP_WORKFLOW` docs example shape
(query rows → classify → write back), adapted to a support inbox:

| # | ticket | status | category | urgency |
|---|--------|--------|----------|---------|
| 1 | Refund not received | new | billing | high |
| 2 | How do I export my data? | new | how-to | low |
| 3 | Dashboard won't load | new | bug | low |
| 4 | Add dark mode please | new | feature | low |
| 5 | API returning 500s | new | outage | high |

- `ticket` = the subject line (the agent reads this).
- `status` = the queue state the Query Rows block filters on
  (`status = 'new'`). Static during the run — the query selected on it.
- `category` / `urgency` = EMPTY before the run; the agent classifies and
  the Update Row block writes them back. These are the only animated
  columns.

## The classification rule (carried in the agent's Messages, not on screen)

The Classify agent reads `<parallel.currentItem>` (one ticket) and emits
`{category, urgency}`:
- `category` ∈ {billing, how-to, bug, feature, outage} — the topic.
- `urgency` = `high` when the ticket blocks the customer (lost money,
  hard outage), else `low`.

Two rows are `high` (Refund not received → money; API 500s → outage).
The rest are `low`. The `high` cells keep a full-strength residue so
urgency reads as color, not a word to parse.

## The followed instance (scene 7)

The followed lane (lane 2) classifies row 4 in table terms — index 3,
"Add dark mode please"? No: the followed ticket is the one whose
ChatPanel we show. We follow **row 1 "Refund not received"** (index 0)
because it is the clearest billing/high case for the agent-anatomy beat:
the ChatPanel shows the refund ticket as the prompt, thinking, then
`category: billing · urgency: high` as the answer — synced to its row
filling.

## Scramble finish (scene 8)

Parallel result order is not guaranteed (the docs' own sentence). The
remaining four instances finish out of spatial order; the inbox fills
row after row in that scrambled order. The two `high` rows
(Refund not received, API returning 500s) land their urgency residue
last/strongest.
