# The Support-Inbox Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten). The
visual build only — narration skipped per the cold-start mandate. The
arc is ported beat-for-beat from market-desk (the #1 graded exemplar,
same composition shape), swapping the mechanism: a support inbox instead
of a prediction-market desk, and — because the lesson here is the Agent
itself classifying — the one-instance scene uses the `ChatPanel` interior
(the case-19 grammar market-desk left open), not exterior chip rings.

**The one idea:** a support-inbox triage desk is three Sim primitives
composed — a Table holds the incoming tickets (subject + status, with
category + urgency EMPTY), a Schedule fires periodically, and a Parallel
container turns one lane (an Agent that classifies the ticket → a Table
block that writes the classification back) into one instance per ticket.
The table IS the desk: each ticket's category and urgency fill in row by
row as the run completes. It classifies and records — it never sends a
reply.

**Macro arc (market-desk's shape, new mechanism):** the inbox (known
object) → the desk workflow assembles (Schedule + the container holding
one classify lane) → one reference wires the tickets into the parallel →
deploy arms the clock → the schedule fires, and the rest of the video is
that one run at three scales: the fan (container), one instance (the
Agent's chat interior), then the pull-back for the records landing, and
the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless (inbox, assembly, wiring,
arming); scene 9 holds the settled run.

**Honesty line:** the desk never replies. The Agent writes a `category`
and an `urgency`; the Table block `Upsert Row` records them on the
ticket's row. Nothing on screen drafts, sends, or closes a ticket.

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`
@ `79d98b3`)

- **Tickets table** = `SimTable` (verbatim app table-grid port, native
  ×2; market-desk's module-2 derivation — 37px row pitch incl. border,
  36px header). Columns subject / status / category / urgency, 5 rows.
  Authored demo content in `data.ts` (`TICKETS`). Lowercase cell
  vocabulary (`open`, `billing`, `high`) follows the docs-verbatim
  lowercase style and the registry's lowercase ids.
- **Schedule block**: registry `apps/sim/blocks/blocks/schedule.ts` —
  name `Schedule`, bgColor `#6366F1`, subBlock titles verbatim
  `Run frequency` (option label `Hourly`, line 31) and `Minute`
  (hourly-mode short input, line 55; value `0`). Same grounding as
  market-desk. Armed pill = the schedules grammar (SchedulePill port);
  phrase `Every hour` = cronstrue for `0 * * * *`; `Next:` format from
  the product's schedule-info caption.
- **Parallel container**: identity from `parallel-config.ts` (SplitIcon,
  bgColor `#FEE12B`, dark glyph on the light chip — the product's
  luminance rule). Anatomy = the docs' preview-container-node port
  (market-desk's `DeskContainer`). Editor labels verbatim: `Parallel
  Type` / `Parallel Each` (use-subflow-editor.ts typeLabels.collection)
  and `Parallel Items` (subflow-editor.tsx line 158). Semantics from
  `workflows/blocks/parallel.mdx`: a collection is distributed one item
  per instance as `<parallel.currentItem>`; instances run concurrently;
  result order is NOT guaranteed (line 103 / FAQ line 111) — the
  scrambled finish order is the docs' own sentence, drawn. THE CANVAS
  SHOWS ONE LANE; the fan is runtime animation only.
- **Agent block** ("Classify"): registry `agent.ts` — name `Agent`,
  bgColor `var(--brand)`. Per CLAUDE.md's known-drift note (registry
  wins; the chip is `var(--brand-agent)` = `#701ffc` dark, NOT the stale
  docs green `#33C482`), the chip renders the purple brand. subBlock
  titles `Model`, `Messages` (agent.ts:88/129). Model `claude-sonnet-4-6`
  and the Messages value `Classify <parallel.currentItem>` follow the
  docs' authored `CLASSIFY_WORKFLOW` (examples.ts:22–34, `Classify
  <start.input>`) — the input here is the parallel's per-instance item,
  so the reference is `<parallel.currentItem>`. NO external tool chips:
  classification is the model reading the ticket text, so the Agent has
  no Tools row and the chat interior shows no tool-call rows (honest — a
  classify needs no search).
- **Table block** ("Update Inbox"): registry `table.ts` — name `Table`,
  bgColor `#10B981`, operation label verbatim `Upsert Row` (`upsert_row`,
  line 195 — write-or-refresh by ticket, the right honest op), `Row Data
  (JSON)` (line 242) shown truncated as `{"category": "billing", …}`
  (the full write is simultaneously visible in the row it lands in).
  Glyph = lucide `Table` (the market-desk port).
- **`category` / `urgency` provenance:** both are VALUES the Agent writes
  (inside the truncated Row Data), not invented UI — the only surface
  they live on is the real table. Category vocabulary
  (billing/bug/account/how-to) and urgency (high/low) are the demo
  corpus; the high-urgency rows keep a stronger residue so urgency reads
  as color, never a parsed word.
- ⟨pending⟩ (off screen): a real workspace's next-run timestamp, real
  run durations. No run-record (OutputBundle) scene in v1 (no real run
  artifact) — additive later.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + parallel; the set piece composes the
   canonical rigs (market-desk's `Stage` minus Polymarket). Composition
   is the video's subject. Swap cost: n/a.
2. **Lane = Classify (Agent) → Update Inbox (Table) inside the
   container.** Classification is the Agent's act; the write is the only
   drawn side effect. No external tools on the Agent. Swap cost: medium
   (lane geometry).
3. **Table pre-seeded with subject + status `open`; the run writes
   category + urgency.** The inbox exists before the run (the desk's
   standing object); Upsert refreshes by ticket subject key. The status
   column stays static during the run (the ticket is still open — the run
   classifies, it doesn't close). Swap cost: low (data + flip columns).
4. **Container named `Triage`.** User-named blocks are product-legal;
   inner references are `<parallel.*>` by definition. Swap cost: trivial.
5. **5 tickets / 5 runtime instances.** market-desk's five-row
   precedent; countable lanes; the parallel distributes the table's five
   rows one per instance. Swap cost: low (constants).
6. **No external pull block.** market-desk's Polymarket is dropped — the
   table is the item source, so `Parallel Items` references the tickets
   directly, not a block's output. The chain is Schedule → Triage (two
   blocks), so CAM_ALL re-centers and the fire is one edge, not two.
   Swap cost: low (one fewer block + edge in the Stage; layout
   re-centers).
7. **Inside-one-instance uses the ChatPanel interior** (case-19 / the
   teardown's named gap). The lesson IS the Agent classifying, so the
   chat shows the ticket as the user message → thinking dots → the
   assistant's `{category, urgency}` answer, beside the dimmed lane (no
   connector lines; synchrony only — the assistant answer lands the same
   frame the lane settles ok and its row fills). Swap cost: medium.
8. **Ghost lanes compact** (header-only Classify→Update pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE
   carries their results. Swap cost: trivial.
9. **Plain `#1b1b1b` ground, no canvas dots** (market-desk precedent for
   table-over-chain stages).

## Motion language (the Phase-B contract market-desk used)

Values live in rows and cells (`ResolvedTag` in the Classify Agent's
Messages; cell text dips in table cells); wires carry light only
(`WirePulse` outer, `PathPulse` on the curved inner fan wires); state via
product language (blue live ring, green ok ring, 0.35 dim, no chip rings
here — the Agent has no tools). Fills land as cell dips with the green
output tint (`rgba(51,196,130)`) pulsing to a 0.35 residue; the
accumulating residue across category/urgency IS the inbox getting
triaged. The high-urgency rows keep a full-strength urgency-cell residue
— urgency reads as color, not a word you must parse. No sentences on
screen, no state words outside table cell VALUES.

## Locked scene list (~78s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera (CAM_TABLE). The `tickets` grid assembles:
   header row (subject / status / category / urgency with type icons),
   five rows stagger in — subject + status (`open`) filled,
   category/urgency empty. Row 1 takes a brief product range selection
   and releases.
   *Beat intent: the inbox is a Sim table — five open tickets, two empty
   columns waiting for the desk to triage them.*

2. **the-desk-takes-shape** (~11s) — [assemble + camera ease]
   Camera eases out to CAM_ALL; the table glides to the top (camera move
   only). Below, the workflow assembles in flow order: Schedule (Run
   frequency Hourly / Minute 0) → edge → the Triage container (yellow
   Split chip, inner Start pill) — and inside it, ONE lane: inner wire →
   Classify (Model claude-sonnet-4-6 / Messages
   `Classify <parallel.currentItem>`) → Update Inbox (Upsert Row /
   `{"category": "billing", …}`).
   *Beat intent: the desk is one workflow — a clock and a container
   holding a single classify lane: read the ticket, label it, write it
   back.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <tickets>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Beat intent: one reference wires the inbox to the desk — each ticket
   becomes one instance.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot +
   `Every hour · Next: Jun 13, 3:00 PM`. Ring releases; pill stays.
   *Beat intent: deploy once and the desk triages the inbox every hour,
   attended or not.*

5. **the-fire** (~8s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dips forward
   (3:00 PM → 4:00 PM — fired and re-armed). IN SYNC the five table rows
   light as one product selection range (the run reading the inbox;
   synchrony only). The range releases as a pulse crosses the edge into
   the container; the container's live ring comes on — HOLDS through the
   cut.
   *Beat intent: on the hour the clock fires and the whole inbox heads
   into the desk.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container. The
   single lane fans five wide AT RUNTIME: four compact instances separate
   out above/below the followed lane. The Start pill blips once; five
   pulses leave together; five Classify Agents go live at the same
   moment; in the followed lane `<parallel.currentItem>` resolves to
   `[Refund never arrived]`. HOLDS through the cut.
   *Beat intent: the parallel splits the batch — one instance per ticket,
   isolated, all starting at once.*

7. **inside-one-instance** (~12s) — [camera lean-in + ChatPanel interior]
   Camera onto the followed lane; the lane dims and the `ChatPanel` aside
   slides in beside it (NO connector lines — synchrony carries the link).
   The chat plays: the user message is the ticket
   (`Refund never arrived`) → thinking dots → the assistant answers with
   the classification (`category: billing · urgency: high`). The Agent
   flips ok the same frame the assistant bubble lands; pulse → Update
   Inbox goes live; camera eases back out to the full frame in time to
   see the lane close its loop: row 1's category dips in `billing`,
   urgency `high` — green tint pulse decaying to residue (the high-urgency
   cell keeps it strong). Lane settles ok; the chat fades. Other four
   instances still live. HOLDS.
   *Beat intent: one instance end to end — the Agent reads the ticket,
   decides category and urgency, and the Table block records it. The row
   filling IS the instance finishing.*

8. **the-records-land** (~9s) — [the money shot]
   Full frame, steady camera. The remaining four instances finish in
   scramble order (parallel result order not guaranteed — the docs'
   sentence, drawn) — each finish a pair: lane settles ok, then
   category + urgency fill, the green output tint decaying to residue
   (high-urgency cells keep a strong residue; low stays quiet). The two
   written columns become a fully triaged inbox with the urgent tickets
   burning. Then the fan folds back to ONE lane, the container settles
   ok, and the chain settles green in causal order — Schedule, Triage.
   *Beat intent: the desk lands its labels row after row — order not
   guaranteed, every instance independent — and the urgent tickets stand
   out.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every ticket triaged, the urgent rows
   flagged by color, the chain green, the pill armed for the next hour.
   Camera eases back ~6% and holds.
   *Beat intent: an hour from now it does this again — the inbox is a
   self-triaging surface, not a manual queue.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the `tickets` SimTable
  (top), the chain Schedule → Triage container (bottom), ONE lane (+ four
  runtime ghosts) inside, the pill above Schedule. Scenes render one
  `<Stage/>` (scenes/_rig.tsx) and differ ONLY in state props and camera.
  Nothing relayouts, ever.
- Fan exists only between scene 6's fan-out and scene 8's fold; at every
  boundary inside that span fan = 1 exactly. Outside it the canvas shows
  exactly ONE inner lane.
- Per boundary (exit == enter, pixel-verified):
  - 1→2: table assembled, selection released, CAM_TABLE.
  - 2→3: chain assembled idle, CAM_ALL.
  - 3→4: same (card gone, ring released), CAM_ALL.
  - 4→5: armed — pill `Next: Jun 13, 3:00 PM`, CAM_ALL.
  - 5→6: freeze-cut — container live ring ON; pill reads 4:00 PM; range
    released; CAM_ALL.
  - 6→7: freeze-cut — fan = 1, five instances live, followed tag
    resolved, container live, CAM_CONT.
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 0 filled
    (billing / high + residue), tag reverted, chat gone, four ghosts
    live, container live, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green (Schedule/Triage ok), pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, resolutions, and the chat revert/clear
  before their scene ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration skipped in this build.
