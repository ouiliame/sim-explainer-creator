# support-triage demo corpus

Authored dummy content for `support-triage-v1`. Every on-screen value
comes from `../data.ts`, which is traced here.

## The inbox (`tickets` table)

Five incoming support tickets. `ticket` + `received` are pre-seeded (the
standing inbox). `category` + `urgency` are EMPTY until the run writes
them — they are the Agent's structured output, recorded by the Record
(Table `Upsert Row`) block.

| # | ticket (subject)            | received | category  | urgency | flag  |
|---|-----------------------------|----------|-----------|---------|-------|
| 1 | Payment failed at checkout  | 2:01 PM  | billing   | high    | ★     |
| 2 | How do I export my data?    | 2:03 PM  | how-to    | low     |       |
| 3 | App crashes on upload       | 2:06 PM  | bug       | high    | ★     |
| 4 | Update billing address      | 2:09 PM  | account   | med     |       |
| 5 | Love the new dashboard      | 2:12 PM  | feedback  | low     |       |

- **category** ∈ {billing, how-to, bug, account, feedback} — the Agent's
  free classification of what the ticket is about.
- **urgency** ∈ {high, med, low} — the Agent's triage. `high` = needs a
  human now (a failed payment, a crash); these rows keep a full-strength
  green residue (the standing flag). `med`/`low` settle to the faint
  provenance residue.
- The classification is the Agent's **structured output** (Response
  Format → `{"category": ..., "urgency": ...}`, agent.ts:472/78). It is
  recorded by ticket via `Upsert Row` — write-or-refresh, idempotent
  across runs.

## The followed instance (scene 7)

Lane 2 (the followed lane) prices **row 1** — `Payment failed at
checkout` → `billing` / `high`. In the ChatPanel aside the ticket is the
user message, the structured result is `category: billing` / `urgency:
high`, the assistant bubble confirms the record. This is the worked
single instance; the other four finish in scene 8's scramble.

## Scramble finish order (scene 8)

Parallel result order is not guaranteed (the docs' own sentence, drawn).
After the followed lane (row 1) finishes in scene 7, the remaining four
finish in rows order [3, 5, 2, 4] — i.e. the bug ticket (row 3, the
second `high`) lands second so both flags are burning before the fair
rows fill.

## Honesty line

The desk classifies and RECORDS. There is no reply, no send, no customer
message out. `category`/`urgency` are a triage record, not an action.
