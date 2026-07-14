# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten).
Visual build only (narration skipped per this run's mandate). The arc and
4-layer architecture are ported beat-for-beat from the #1 worked example
`market-desk` (Schedule → reader → Parallel container → [Agent → Table
write]); the mechanism is swapped (no market pull, no estimates — a
support inbox is classified and recorded), and ONE scene is added that
market-desk did not have: an **agent-anatomy ChatPanel aside** (case-19),
because here the Agent block itself is what's being taught.

**The one idea:** a support-triage desk is four Sim primitives composed —
a **Table** holds the incoming tickets (subject + customer, with
`category` and `urgency` empty), a **Schedule** fires periodically, a
Table reader pulls the open tickets, and a **Parallel** container turns
ONE lane (an **Agent** that classifies each ticket → a **Table** block
that writes the classification back) into one instance per ticket. The
table IS the desk: `category` and `urgency` fill row by row, and the
high-urgency tickets flag themselves. It triages and records — it never
sends a reply.

**Macro arc (market-desk's loved shape, new mechanism):** the inbox
(known object) → the desk workflow assembles → one reference wires the
ticket pull to the parallel → deploy arms the clock → the schedule fires,
and the REST OF THE VIDEO is that one run at three scales: the pull
(macro), the fan (container), one instance with its agent's chat (lane +
ChatPanel aside) — then the pull-back for the classifications landing,
and the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless (assembly); scene 9 holds the
settled state of the same run.

**Honesty line:** the desk never replies. The Agent emits a category +
urgency (structured output); the Table block `Upsert Row` writes them
back keyed by ticket. Nothing on screen claims a sent message, an email,
or a resolution — only a classification recorded.

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`
@ submodule `79d98b3`)

- **Table grid** = `SimTable` (verbatim app table-grid port, native ×2;
  same metrics as market-desk). Columns subject / customer / category /
  urgency, 5 rows — authored demo content in `data.ts` (`TICKETS`).
  Lowercase / Title-case cell vocabulary follows the product's cell text.
- **Schedule block**: registry `schedule.ts` — name Schedule, bgColor
  `#6366F1`, subBlock titles verbatim `Run frequency` (option label
  `Hourly`, id `hourly`) and `Minute` (hourly-mode short input, value
  `0`). Armed pill = the schedules grammar reused from market-desk's
  `SchedulePill`; phrase `Every 15 min` = cronstrue-style for the chosen
  cadence; `Next:` format from the product's schedule-info caption.
  (We swap the displayed cadence to 15-minute because a triage inbox is
  drained more often than a market is re-priced; both are legal Schedule
  configs — value-only swap, no geometry change.)
- **Tickets reader (Table — `Query Rows`)**: registry `table.ts` — name
  Table, bgColor `#10B981`, glyph lucide Table. Operation label verbatim
  `Query Rows` (`query_rows`, registry line 591). Output `rows` (array,
  registry outputs block line 651, `condition: query_rows`) → the wiring
  reference `<tickets.rows>` (the block is user-named `Tickets`; output
  field `rows`). Displayed row `Table | support_tickets` (the
  `Select a table` subBlock, registry line 210–214).
- **Parallel container**: identity from
  `subflows/parallel/parallel-config.ts` — `icon: SplitIcon`, `bgColor:
  '#FEE12B'`, dark glyph on the light chip (the product's luminance
  rule). Editor labels verbatim: `Parallel Type` / `Parallel Each`
  (use-subflow-editor.ts `typeLabels.collection`) / `Parallel Items`
  (subflow-editor.tsx). Semantics: collection distributed one item per
  instance as `<parallel.currentItem>`; instances isolated; result order
  not guaranteed — the scrambled finish order is drawn. THE CANVAS SHOWS
  ONE LANE; the fan is runtime animation only.
- **Agent block** ("Classifier"): registry `agent.ts` — subBlock titles
  `Messages`, `Model`; bgColor `var(--brand-agent)` = `#701ffc`
  (globals.css line 384; the CLAUDE.md known-drift — NOT the stale docs
  green `#33c482`). Model `claude-sonnet-4-6` (agent.ts defaultValue).
  This agent classifies from its own reasoning — NO external tool chips
  (an honest classify-only agent needs no Exa/Perplexity). Its output is
  the structured `{category, urgency}` shown in the ChatPanel aside and
  written by the next block.
- **Record block** ("Record" — Table `Upsert Row`): registry `table.ts`
  — name Table, bgColor `#10B981`, operation label verbatim `Upsert Row`
  (`upsert_row`, registry line). `Row Data (JSON)` (subblock title verbatim
  `Row Data (JSON)`, registry line 242) shown truncated as
  `{"category": "Billing", …}` (truncation rule — the full write is
  simultaneously visible in the table row it lands in). Glyph = lucide
  Table.
- **`category` / `urgency` provenance:** both are VALUES the lane writes
  (inside the truncated Row Data), not invented UI — the Agent emits them
  and the Record block upserts them. The only surface they live on is the
  real table. `urgency: high` rows keep a full-strength residue — the
  triage flag reads as color, not a word you must parse.
- ⟨pending⟩ (not shown on screen): real ticket ids, real run durations,
  a real workspace's next-run timestamp. No run-record (OutputBundle)
  scene in v1 for exactly this reason.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + table-reader + parallel; the set piece
   composes the canonical market-desk rig with the mechanism swapped.
   Composition is the video's subject. Swap cost: n/a.
2. **Lane = Classifier (Agent) → Record (Table `Upsert Row`) inside the
   container.** The Agent classifies from its own reasoning — no tool
   chips. The write is the only drawn side effect. Swap cost: medium
   (lane geometry, ChatPanel content).
3. **Table is both source and sink.** `Tickets` (Query Rows) reads the
   open tickets; `Record` (Upsert Row) writes category/urgency back by
   ticket key — the inbox is one living surface. The subject/customer
   columns are pre-seeded; the run fills category/urgency. Swap cost: low
   (data + flip columns).
4. **Container named `Triage`.** User-named blocks are product-legal;
   inner references are `<parallel.*>`. Swap cost: trivial.
5. **5 tickets / 5 runtime instances.** Countable lanes; matches the rig
   geometry. Swap cost: low (constants).
6. **Urgency vocabulary `high` / `normal` / `low`.** `high` is the flag
   (full residue). Swap cost: trivial.
7. **Ghost lanes compact** (header-only Classifier→Record pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE
   carries their results. Same reversibility flag.
8. **The added agent-anatomy scene (case-19).** market-desk ran its agent
   exterior-only (chip rings). Here the Agent is the taught primitive, so
   scene 7 opens the `ChatPanel` beside the dimmed lane: the ticket as the
   user message → thinking dots → the assistant's `{category, urgency}`
   answer bubble; the answer resolves into the Record block's Row Data and
   the lane's table row IN SYNC. No connector lines — synchrony carries
   the link. Swap cost: medium (it IS the differentiating scene).
9. **Plain ground, no canvas dots** (default-off per the harness).

## Motion language

Values live in rows and cells (the agent's answer in the ChatPanel; the
Record block's Row Data; cell text dips in table cells); wires carry
light only (`WirePulse` outer, `PathPulse` on inner fan wires); state via
product language (blue live ring, green ok ring, 0.35 dim, no state
words). Fills land as cell dips with the green output tint pulsing to a
0.35 residue; the accumulating residue across category/urgency IS the
desk lighting up. The two `high` rows keep a full-strength urgency-cell
residue — the flag reads as color.

## Locked scene list (~83s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera. The `support_tickets` grid assembles: header
   row (subject/customer/category/urgency with type icons), five rows
   stagger in — subject + customer filled, category/urgency empty. Row 1
   takes a brief product range selection and releases.
   *Beat: the inbox is a Sim table — five open tickets, two empty columns
   the desk will fill.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out; the table glides up. Below, the workflow assembles
   in flow order: Schedule (Run frequency Hourly / Minute 0) → edge →
   Tickets (Query Rows / Table support_tickets) → edge → the Triage
   container (yellow Split chip, inner Start pill) — and inside it ONE
   lane: inner wire → Classifier (Messages `<parallel.currentItem>` /
   Model claude-sonnet-4-6) → Record (Upsert Row / `{"category": …}`).
   *Beat: the desk is one workflow — a clock, a ticket pull, and a
   container holding a single classify-and-record lane.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <tickets.rows>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Beat: one reference wires the ticket pull to the parallel — one
   instance per open ticket.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot +
   `Every 15 min · Next: 2:15 PM`. Ring releases; pill stays.
   *Beat: deploy once and the desk drains the inbox on a clock,
   attended or not.*

5. **the-pull** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dips forward
   (2:15 → 2:30 — fired and re-armed). Pulse crosses edge 1; Tickets
   goes live and IN SYNC the five subject+customer rows light as one
   product selection range (the read confirming the inbox). Range
   releases as the pulse crosses edge 2; the container's live ring comes
   on — HOLDS through the cut.
   *Beat: on the clock the schedule fires, the Tickets block reads the
   open tickets, and the whole batch heads into the parallel.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container. The
   single lane fans five wide AT RUNTIME. The Start pill blips once; five
   pulses leave together; five Classifiers go live at once; in the
   followed lane `<parallel.currentItem>` resolves to
   `[Card declined on renewal]`. HOLDS through the cut.
   *Beat: the parallel splits the batch — one instance per ticket,
   isolated, all starting at once.*

7. **inside-an-agent** (~14s) — [agent-anatomy ChatPanel aside, case-19]
   Camera onto the followed lane; the lane dims and the `ChatPanel`
   slides in beside it (no connector lines). The chat plays: the ticket
   as the user message (`Card declined on renewal — Acme Co`) →
   thinking dots → the assistant's structured answer bubble
   (`category: Billing · urgency: high`). The answer resolves into the
   Record block's Row Data AND, as the camera eases back out, the lane's
   table row closes its loop: row 1's category dips in `Billing`, urgency
   `high` — green tint pulse decaying to residue (the urgency cell keeps
   it strong). Lane settles ok; chat fades. Other four instances still
   live. HOLDS.
   *Beat: open one instance — the Agent reads the ticket and decides a
   category and an urgency, and the Record block writes that one row. The
   row filling IS the agent finishing.*

8. **the-fills** (~10s) — [the money shot]
   Full frame, steady camera. The remaining instances finish in scramble
   order — each finish a pair: lane settles ok, category + urgency fill
   (`high` on the mispriced Outage row with a strong residue; `normal` /
   `low` on the rest). The category column becomes a filled board with
   two urgency flags burning. Then the fan folds back to ONE lane, the
   container settles ok, the chain settles green in causal order —
   Schedule, Tickets, Triage.
   *Beat: the desk classifies and records ticket after ticket — order not
   guaranteed, every instance independent — and the urgent tickets flag
   themselves.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row classified, two urgency flags, the
   chain green, the pill armed for the next run. Camera eases back ~6%.
   *Beat: fifteen minutes from now it does this again — the inbox is a
   living triage surface, classified and recorded, never replied to.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the `support_tickets`
  SimTable (top), the chain Schedule → Tickets → Triage container
  (bottom), ONE lane (+ four runtime ghosts) inside, the pill above
  Schedule. Scenes render one `<Stage/>` and differ ONLY in state props
  and camera. Nothing relayouts, ever.
- Fan exists only between scene 6's fan-out and scene 8's fold; at every
  boundary inside that span fan = 1 exactly. Outside it the canvas shows
  exactly ONE inner lane.
- Per boundary (exit == enter, pixel-verified):
  - 1→2: table assembled, selection released, CAM_TABLE.
  - 2→3: chain assembled idle, CAM_ALL.
  - 3→4: same (card gone, ring released).
  - 4→5: armed — pill `Next: 2:15 PM`, CAM_ALL.
  - 5→6: freeze-cut — container live ring ON; pill reads 2:30 PM; range
    released; CAM_ALL.
  - 6→7: freeze-cut — fan = 1, five instances live, followed tag
    resolved, container live, CAM_CONT.
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 1 filled
    (Billing / high + residue), chat gone, four ghosts live, container
    live, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green, pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, chat panels, and resolutions revert before
  their scene ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration skipped for this build.
