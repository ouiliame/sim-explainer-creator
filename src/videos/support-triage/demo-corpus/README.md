# support-triage demo corpus

Invented dummy content the video references as its "real" support inbox.
Every on-screen value in `data.ts` traces back to here. Nothing is a real
customer ticket.

## The ticket queue (the `tickets` table, pre-seeded)

Five incoming support tickets. `subject` + `body` are the input (present
before the run); `category` + `urgency` are written back by the run.

| # | subject                    | body (abbrev)                       | category | urgency |
|---|----------------------------|-------------------------------------|----------|---------|
| 1 | Card declined at checkout  | payment keeps failing on pro plan   | billing  | high    |
| 2 | How do I export my data?   | looking for a CSV download option   | account  | low     |
| 3 | Dashboard won't load       | blank screen after the last update  | bug      | med     |
| 4 | Whole workspace is down    | nobody on my team can sign in       | bug      | high    |
| 5 | Add dark mode please       | would love a dark theme for the app | feature  | low     |

## Classification rules (carried by the Agent's system prompt, off screen)

- `category` ∈ { billing, account, bug, feature } — what the ticket is about.
- `urgency` ∈ { high, med, low } — high when access/payment is blocked,
  med for a degraded-but-usable defect, low for questions and requests.

The two `high` rows (1 = a blocked payment, 4 = a full outage) are the
ones that flag themselves with a stronger urgency-cell residue.

## Demo flows this supports

- **the-queue** (scene 1): the table assembles with subject/body filled,
  category/urgency empty.
- **one-classifier** (scene 7): the followed instance prices ticket 1
  (`Card declined at checkout`) — the ChatPanel shows the ticket as the
  user message and `billing · high` as the assistant answer.
- **the-records** (scene 8): the other four instances finish in scramble
  order (4, 2, 5, 3 → the docs' "result order not guaranteed").

## Honesty line

This is a triage/record workflow. The Agent labels; the Table records.
Nothing sends a reply, an email, or marks a ticket resolved.
