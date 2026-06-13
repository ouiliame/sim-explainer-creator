# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten). Built
by porting the market-desk shape beat-for-beat (the same-shaped graded-best
exemplar) onto a new mechanism: an inbox-triage desk that classifies and
RECORDS, never replies.

**The one idea:** a support-triage desk is four Sim primitives composed —
a Table holds the inbox (subject + from pre-seeded; category + urgency
EMPTY), a Schedule fires periodically, the same Table's `Query Rows` pulls
the new tickets, and a Parallel container turns one classifier lane (an
Agent that reads the ticket and decides category + urgency → a Table block
that upserts the classification back) into one instance per ticket. The
table IS the desk: category and urgency fill row by row as the run
completes. It triages and records — it does not send replies (no email,
no Slack, no Response block on canvas).

**Macro arc (market-desk's loved shape, new mechanism):** the inbox
(known object) → the triage workflow assembles (clock, query, container,
one lane) → one reference wires the queried rows to the parallel → deploy
arms the clock → the schedule fires, and the REST OF THE VIDEO is that one
run at three scales: the query (macro) → the fan (container) → one
classifier (lane) → the pull-back for the rest landing, and the at-rest
bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless (inbox, assembly, wiring,
arming); scene 9 holds the settled state of the same run.

**Honesty line:** the desk never replies. The Agent writes a category and
an urgency; nothing on screen claims a sent message, an assignment, or an
SLA action. The only side effect drawn is the Table upsert.

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`
read-only at the absolute path; block registry `apps/sim/blocks/blocks/*.ts`)

- **Inbox table** = `SimTable` (verbatim app table-grid port, native ×2;
  same derivation as market-desk: 37px row pitch incl. border, 36px
  header). Columns `subject / from / category / urgency`, 5 rows —
  subject + from pre-seeded, category + urgency EMPTY until the run
  upserts them. Lowercase cell vocabulary (`billing`, `urgent`, `low`)
  follows the product's lowercase status style.
- **Schedule block**: registry `schedule.ts` — name `Schedule`, bgColor
  `#6366F1`, subBlock titles verbatim `Run frequency` (option label
  `Hourly`) and `Minute` (hourly-mode short-input, value `0`). Armed pill
  reuses the SchedulePill grammar; phrase `Every hour` = cronstrue for
  `0 * * * *`; `Next:` format from the product's schedule-info caption.
- **Inbox query (Table block, `Inbox`)**: registry `table.ts` — name
  `Table`, bgColor `#10B981`, glyph lucide `Table`. Operation label
  verbatim `Query Rows` (`query_rows`); `Filter` title verbatim
  (table.ts:350) with value `status = new` — directly modeled on the
  docs' authored `TABLE_ENRICH_WORKFLOW`
  (apps/docs/components/workflow-preview/examples.ts:138, "Using tables
  in workflows": query unprocessed rows → classify → write back, with
  `<table1.rows>` references). `query_rows` returns `rows` → the wiring
  reference `<inbox.rows>`.
- **Parallel container**: identity from
  `subflows/parallel/parallel-config.ts` — name `Parallel`, SplitIcon,
  bgColor `#FEE12B`, dark glyph on the light chip (the product's
  luminance rule). Anatomy = the docs' preview-container-node port (the
  market-desk DeskContainer, re-used). Editor labels verbatim:
  `Parallel Type` / `Parallel Each` / `Parallel Items`. Semantics from
  the docs: collection distributed one item per instance as
  `<parallel.currentItem>`; instances isolated; result order not
  guaranteed — the scrambled finish order is the docs' own sentence,
  drawn. THE CANVAS SHOWS ONE LANE; the fan is runtime animation only.
- **Agent block** ("Classify"): registry `agent.ts` — name `Agent`,
  bgColor `var(--brand)` = **`#701ffc`** (the brand-agent dark token,
  globals.css:384 — registry wins over the stale docs-example green
  `#33C482`). subBlock titles `Messages`, `Model`. Model
  `claude-sonnet-4-6` (registry `agent.ts` defaultValue). NO tools — the
  classifier decides from the ticket text alone (no Exa/Perplexity; tool
  chips would be invented UI). Messages resolves `<parallel.currentItem>`
  to the ticket. The agent's OUTPUT (category + urgency) appears only in
  the real table row it upserts — never a floating chip.
- **Table block** ("Record" / write-back): registry `table.ts` — name
  `Table`, bgColor `#10B981`, operation label verbatim `Upsert Row`
  (`upsert_row`: tableId + Row Data, the right operation to write-or-
  refresh by ticket), `Row Data (JSON)` shown truncated as
  `{"category": "billing", …}` (the full write is simultaneously visible
  in the table row it lands in). Glyph = lucide `Table`.
- **`category` / `urgency` provenance:** both are VALUES the lane writes
  (inside the truncated Row Data), not invented UI — the agent classifies
  per its Messages instruction. No scorecard, no panel: the only surface
  they live on is the real inbox table. `urgency ∈ {urgent, high, low}`
  drives the residue strength (urgent rows keep a full-strength tint —
  the priority reads as color, not a parsed word).
- ⟨pending⟩ (not shown on screen): real ticket ids/bodies, real run
  durations, a real workspace's next-run timestamp. No run-record
  (OutputBundle) scene in v1 for exactly that reason — additive later
  with a real run artifact.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + table-query + parallel; the set piece
   composes the market-desk rig (table-over-chain frame, schedule pill,
   container, run grammar) onto this mechanism. Swap cost: n/a.
2. **Lane = Classify (Agent) → Record (Table) inside the container.**
   The Agent has NO tool chips (classification is pure reasoning over the
   ticket); the upsert is the only drawn side effect. Swap cost: medium
   (lane geometry).
3. **Inbox pre-seeded with subject + from; the run writes
   category + urgency.** The inbox exists before the run (the desk's
   standing object); Upsert refreshes by ticket key. The pre-seeded
   columns stay static during the run. Swap cost: low (data).
4. **Container named `Parallel`.** The product's default container name;
   inner references are `<parallel.*>` by definition. Swap cost: trivial.
5. **5 tickets / 5 runtime instances.** Countable lanes; one instance per
   queried row. Swap cost: low (constants).
6. **Category / urgency vocabulary** (`billing`/`bug`/`account`/…;
   `urgent`/`high`/`low`). Lowercase, product status style. Swap cost:
   trivial (data).
7. **Ghost lanes compact** (header-only Classify→Record pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE
   carries their results. Swap cost: reversible flag.
8. **Plain `#1b1b1b` ground, no canvas dots** — the table-over-chain
   precedent.

## Motion language

Values live in rows and cells (`ResolvedTag` in the Agent's Messages;
cell text dips in table cells); wires carry light only (`WirePulse` outer,
`PathPulse` on the curved inner fan wires); state via product language
(blue live ring, green ok ring, 0.35 dim). Fills land as cell dips with
the green output tint pulsing to a 0.35 residue; the accumulating residue
across category/urgency IS the inbox filling in. Urgent rows keep a
full-strength urgency-cell residue — priority reads as color, not a word
you must parse. No sentences on screen, no state words outside table cell
VALUES. Common beats are imported from `src/motion/timing.ts`
(assembleStagger, cameraEase, traverse, edgeHeat, chipRing-free here,
cellFill/cellTint, selectionPulse, scrambleFinish/finishTimes, settleAt).

## Locked scene list (~81s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera. The inbox grid assembles: header row
   (subject/from/category/urgency with type icons), five rows stagger in
   — subject + from filled, category/urgency empty. Row 1 takes a brief
   product range selection (one ticket) and releases.
   *Intent: the inbox is a Sim table — five incoming tickets, who they're
   from, and two empty columns waiting for triage.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out; the table glides up (camera move only). Below, the
   workflow assembles in flow order: Schedule (Run frequency Hourly /
   Minute 0) → edge → Inbox (Query Rows / Filter status = new) → edge →
   the Parallel container (yellow Split chip, inner Start pill) — and
   inside it, ONE lane: inner wire → Classify (Messages
   `<parallel.currentItem>` / Model claude-sonnet-4-6) → Record
   (Upsert Row / `{"category": "billing", …}`).
   *Intent: the desk is one workflow — a clock, a query, and a container
   holding a single classifier lane: read the ticket, decide, record it.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Parallel), `Parallel Type | Parallel Each`,
   `Parallel Items | <inbox.rows>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Intent: one reference wires the query to the desk — whatever new
   tickets come back, the parallel triages each one.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot + `Every hour ·
   Next: Jun 13, 3:00 PM`. Ring releases; pill stays.
   *Intent: deploy once and the desk re-triages the inbox every hour,
   attended or not.*

5. **the-query** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dips forward
   (3:00 → 4:00 PM — fired and re-armed). Pulse crosses edge 1; Inbox
   goes live and IN SYNC the five subject+from rows light as one product
   selection range (the query confirming the rows; synchrony only). Range
   releases as the pulse crosses edge 2; the container's live ring comes
   on — HOLDS through the cut.
   *Intent: on the hour the clock fires, the Table query pulls the new
   tickets, and the whole batch heads into the desk.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container. The
   single lane fans five wide AT RUNTIME: four compact instances separate
   above/below the followed lane. The Start pill blips once; five pulses
   leave together; five Classify agents go live at the same moment; in
   the followed lane `<parallel.currentItem>` resolves to its ticket.
   HOLDS through the cut.
   *Intent: the parallel splits the batch — one classifier per ticket,
   isolated, all starting at once.*

7. **one-ticket** (~12s) — [camera lean-in, same run]
   Camera onto the followed lane. The Classify agent works (live → ok);
   pulse → Record goes live; camera eases back out in time to see the
   lane close its loop: the followed row's category dips in `billing`,
   urgency `urgent` — green tint pulse decaying to residue (the urgent
   cell keeps it strong). Lane settles ok; tag resolution reverts. Other
   four instances still live. HOLDS.
   *Intent: one classifier end to end — read the ticket, decide a
   category and an urgency, upsert it back. The row filling IS the agent
   finishing.*

8. **the-records** (~10s) — [the money shot]
   Full frame, steady camera. The remaining instances finish in scramble
   order — each finish a triplet: lane settles ok, category + urgency
   fill, the urgent cell lands with a strong residue. The columns become
   a filled inbox with the urgent tickets burning. Then the fan folds
   back to ONE lane, the container settles ok, and the chain settles
   green in causal order — Schedule, Inbox, Parallel.
   *Intent: the desk records its triage row after row — order not
   guaranteed, every instance independent — and the urgent tickets stand
   out.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row triaged, the urgent flags burning,
   the chain green, the pill armed for the next hour. Camera eases back
   ~6% and holds for VO.
   *Intent: an hour from now it does this again — the inbox is a living
   triage surface that classifies and records itself.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the inbox `SimTable`
  (top), the chain Schedule → Inbox → Parallel container (bottom), ONE
  lane (+ four runtime ghosts) inside, the pill above Schedule. Scenes
  render one `<Stage/>` (scenes/_rig.tsx) and differ ONLY in state props
  and camera. Nothing relayouts, ever.
- Fan exists only between scene 6's fan-out and scene 8's fold; at every
  boundary inside that span fan = 1 exactly. Outside it the canvas shows
  exactly ONE inner lane.
- Per boundary (exit == enter, pixel-verified):
  - 1→2: table assembled, selection released, CAM_TABLE.
  - 2→3: chain assembled idle, CAM_ALL.
  - 3→4: same (card gone, ring released).
  - 4→5: armed — pill `Next: Jun 13, 3:00 PM`, CAM_ALL.
  - 5→6: freeze-cut — container live ring ON; pill reads 4:00 PM; range
    released; CAM_ALL.
  - 6→7: freeze-cut — fan = 1, five instances live, followed tag
    resolved, container live, CAM_CONT.
  - 7→8: freeze-cut — fan = 1, followed lane ok, followed row filled
    (billing / urgent + residue), tag reverted, four ghosts live,
    container live, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green, pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, and resolutions revert before their scene
  ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration carries the words (SKIPPED for this
  visual build).
