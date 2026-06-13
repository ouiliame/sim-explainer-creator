# support-triage demo corpus

Authored dummy content for `support-triage-v1`. Every on-screen value comes
from here; nothing is invented at render time.

## The `tickets` table

The standing inbox object — five open support tickets. `ticket` (subject) and
`from` (sender) are pre-seeded (they exist before any run). `category` and
`urgency` are EMPTY until the scheduled run's Record block writes them.

| # | ticket                  | from               | category | urgency |
|---|-------------------------|--------------------|----------|---------|
| 1 | Refund didn't arrive    | dana@acme.co       | billing  | high    |
| 2 | Can't reset my password | lee@northwind.io   | account  | med     |
| 3 | Dark mode request       | sam@orbit.dev      | feature  | low     |
| 4 | App crashes on upload   | priya@bolt.sh      | bug      | high    |
| 5 | Update billing address  | ravi@summit.com    | billing  | low     |

- **Followed lane** (scene 7) classifies row 1 (`Refund didn't arrive`) →
  `category: billing · urgency: high`. The agent reads the ticket subject +
  sender inside the ChatPanel and answers with the two fields.
- **Scramble finish** (scene 8): the other four instances finish out of order
  (rows 4, 2, 5, 3 in table terms) — the docs' "result order not guaranteed,"
  drawn.
- **Urgency flags**: rows 1 and 4 (`high`) keep a full-strength green residue
  on the `urgency` cell — the priority reads as color across the room. The
  `med` / `low` rows go quiet after their write.

## Categories / urgency vocabulary

- `category`: `billing` · `account` · `feature` · `bug`
- `urgency`: `high` · `med` · `low`

A classification record, not a routing action. There is no reply/send field —
the desk classifies and records, it does not respond.

## Block config values (registry-grounded; see script-v1.md grounding)

- **Schedule**: `Run frequency | Hourly`, `Minute | 0`. Armed pill
  `Every hour · Next: Jun 13, 3:00 PM` (→ `4:00 PM` after the fire).
- **Query Tickets** (Table): `Operation | Query Rows`, `Table | tickets`.
  Output `<querytickets.rows>` wires into the Parallel's items.
- **Triage** (Parallel): `Parallel Type | Parallel Each`,
  `Parallel Items | <querytickets.rows>`.
- **Classifier** (Agent): `Messages | <parallel.currentItem>`,
  `Model | claude-sonnet-4-6`. No tools.
- **Record** (Table): `Operation | Upsert Row`,
  `Row Data | {"category": "billing", …}`.
