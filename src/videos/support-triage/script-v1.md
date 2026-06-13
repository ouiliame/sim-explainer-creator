# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten). The
shape is ported beat-for-beat from **market-desk** (the #1 graded
exemplar) — the same "table-over-chain, one run at three scales,
freeze-cuts carrying live state" arc — with one mechanism swap and one
grammar addition:

- **Mechanism swap:** market-desk's external Polymarket pull becomes a
  *source Table* (`Query Rows` on the tickets table). The batch isn't
  fetched from outside; it's read from the desk's own ticket table.
- **Grammar addition:** the Agent's *classifying* is the lesson here, so
  the one-instance scene uses the **`ChatPanel` agent-anatomy archetype**
  (CLAUDE.md hard rule; teardown "the one gap") — the ticket as the user
  message → thinking dots → the assistant's classification bubble — beside
  the dimmed lane, then the Table write fills the row.

**The one idea:** a support-inbox triage desk is four Sim primitives
composed — a Table holds incoming tickets (subject + sender; `category`
and `urgency` EMPTY), a Schedule fires periodically, the Tickets table is
queried for the unprocessed batch, and a Parallel container turns one
triage lane (an Agent that reads each ticket and returns a category and
urgency, then a Table block that writes the classification back) into one
instance per ticket. The table IS the desk: `category` and `urgency` fill
row by row as the run completes. It classifies and records — it never
sends a reply.

**Macro arc (market-desk's shape, new mechanism):** the inbox table
(known object) → the triage workflow assembles (Schedule → Tickets →
Triage container holding one lane) → one reference wires the tickets to
the parallel → the schedule is armed → the schedule fires, and the REST
OF THE VIDEO is that one run at three scales: the query (macro), the fan
(container), one instance with its chat interior (lane) — then the
pull-back for the remaining rows landing, and the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless; scene 9 holds the settled
state of the same run.

**Honesty line:** the desk never replies. The Agent returns a `category`
(one of a fixed set) and an `urgency` (high / normal / low) — both are
VALUES the inner Table block writes back, visible only in the real table
row. Nothing on screen claims a sent reply, an assignment, or an SLA
action.

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`
at the shared read-only checkout)

- **Tickets / classification table** = `SimTable` (verbatim app
  table-grid port, native ×2; market-desk derivation). Columns
  `subject` / `sender` / `category` / `urgency`, 5 rows — authored demo
  content in `data.ts`. Lowercase cell vocabulary (`billing`, `high`,
  `—`) follows the docs-verbatim lowercase status style.
- **Schedule block**: registry `apps/sim/blocks/blocks/schedule.ts` —
  name `Schedule`, bgColor `#6366F1`, subBlock titles verbatim
  `Run frequency` (option label `Hourly`, line 31) and `Minute`
  (hourly-mode short-input, line 55; value `0`). Armed pill = market-desk
  SchedulePill grammar; phrase `Every hour` = cronstrue for `0 * * * *`;
  `Next:` format from the product's schedule-info caption.
- **Tickets (source Table) block**: registry
  `apps/sim/blocks/blocks/table.ts` — name `Table`, bgColor `#10B981`,
  operation label verbatim `Query Rows` (`query_rows`) and the bulk
  `Filter` short-input. Displayed rows `Operation | Query Rows` and
  `Filter | status = new` (the unprocessed batch — TABLE_ENRICH authored
  example precedent: `Query Rows` / `status = unprocessed`). Outputs
  `rows` (json array) → the wiring reference `<tickets.rows>`. Block is
  user-named `Tickets` (user-named blocks are product-legal). Glyph =
  lucide `Table` (block-icons.tsx; market-desk port).
- **Parallel container**: identity from
  `subflows/parallel/parallel-config.ts` — `SplitIcon`, bgColor
  `#FEE12B`, dark glyph on the light chip (the product's luminance rule).
  Anatomy = the docs' preview-container-node port (market-desk rig).
  Editor labels verbatim: `Parallel Type` / `Parallel Each` /
  `Parallel Items` (subflow-editor). Semantics from parallel.mdx:
  collection distributed one item per instance as
  `<parallel.currentItem>`; instances isolated; result order not
  guaranteed — the scrambled finish order is the docs' own sentence,
  drawn. THE CANVAS SHOWS ONE LANE; the fan is runtime animation only.
  Container user-named `Triage`.
- **Agent block** ("Classify"): registry `apps/sim/blocks/blocks/agent.ts`
  — subBlock titles `Messages`, `Model`. Model `claude-sonnet-4-6` (the
  registry default, line 132; the authored CLASSIFY_WORKFLOW value).
  Messages value `Classify <parallel.currentItem>` (authored
  CLASSIFY_WORKFLOW uses `Classify <start.input>`; inside a parallel the
  per-instance reference is `<parallel.currentItem>`). bgColor `#33C482`
  (the authored examples' agent green, market-desk precedent; the rig's
  `BLOCK_COLORS.agent`). **No external tool chips** — classifying is the
  agent's own act, not a tool call (honest to this workflow; contrast
  market-desk's Exa/Perplexity research).
- **Update (inner Table) block** ("Update"): registry `table.ts` — name
  `Table`, bgColor `#10B981`, operation label verbatim `Upsert Row`
  (`upsert_row`: tableId + Row Data, no row-id subBlock — the right honest
  operation for write-or-refresh by ticket), `Row Data (JSON)` shown
  truncated as `{"category": "billing", …}` (the full write is
  simultaneously visible in the table row it lands in). Glyph = lucide
  `Table`.
- **`category` / `urgency` provenance:** both are VALUES the lane writes
  (inside the truncated Row Data) — the agent reads the ticket and emits
  `{category, urgency}` per its Messages instruction. No scorecard, no
  panel: the only surface they live on is the real table.
- **ChatPanel interior (scene 7):** `src/components/ChatPanel.tsx`
  (promoted, real chat port). Items: `user` = the ticket subject; one
  `thinking` row; `assistant` = the classification (`category: billing ·
  urgency: high`). No `tool` rows — the agent calls no external tool here.
  The assistant bubble's values equal the row the Table block then writes
  (synchrony carries the link; no connector lines).
- ⟨pending⟩ (not shown on screen): real ticket ids/timestamps, real run
  durations, a real workspace's next-run timestamp, the agent's full
  system prompt. No run-record (OutputBundle) scene in v1 — additive
  later with a real run artifact.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + parallel + write-back as one canvas; the set
   piece composes the canonical rigs (market-desk table-over-chain frame,
   schedule pill, container, run grammar). Composition is the subject.
   Swap cost: n/a.
2. **Lane = Classify (Agent) → Update (Table) inside the container.** The
   agent classifies; the Table `Upsert Row` is the only drawn side
   effect (the write-back). Swap cost: medium (lane geometry).
3. **Source = a Table (`Query Rows`), not an external block.** The batch
   is the tickets table's own unprocessed rows; the same table is
   upserted in place. Swap cost: low (block identity + the items ref).
4. **Table pre-seeded with subject + sender; the run writes category /
   urgency.** The inbox exists before the run (the desk's standing
   object); Upsert refreshes by ticket key. subject/sender cells stay
   static during the run. Swap cost: low (data + flip columns).
5. **Container named `Triage`, source named `Tickets`, agent named
   `Classify`, writer named `Update`.** User-named blocks are
   product-legal; the items reference is `<tickets.rows>`; inner
   references are `<parallel.*>`. Swap cost: trivial.
6. **5 tickets / 5 runtime instances.** market-desk's five-row precedent;
   countable lanes. Swap cost: low (constants).
7. **Classification vocabulary** — categories `billing` / `bug` /
   `how-to` / `feature` / `account`; urgency `high` / `normal` / `low`.
   A record, not an action (the honesty line). Swap cost: trivial.
8. **Agent-anatomy via ChatPanel in scene 7** (CLAUDE.md hard rule). The
   classification is shown inside the chat (ticket in → category/urgency
   out), then the Table write lands the row. Swap cost: medium (scene 7).
9. **Ghost lanes compact** (header-only Classify→Update pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE
   carries their results. Swap cost: low.
10. **Plain `#1b1b1b` ground, no canvas dots** — market-desk precedent.

## Motion language (Phase B contract)

Values live in rows and cells (`ResolvedTag`/`Tag` in the Agent's
Messages and the ChatPanel; cell text dips in table cells); wires carry
light only (`WirePulse` outer, `PathPulse` on curved inner fan wires);
state via product language (blue live ring, green ok ring, 0.35 dim, chat
synchrony for the agent's decision). Fills land as cell dips with the
green output tint (`rgba(51,196,130)`) pulsing to a 0.35 residue; the
accumulating residue across `category`/`urgency` IS the desk lighting up.
The high-urgency rows keep a full-strength urgency-cell residue — the
flag reads as color, not a word to parse. No sentences on screen, no
state words outside table cell VALUES and the chat.

## Locked scene list (~81s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera. The tickets grid assembles: header row
   (subject/sender/category/urgency with type icons), five rows stagger
   in — subject + sender filled, category/urgency empty. Row 1 takes a
   brief product range selection and releases.
   *Beat intent: the inbox is a Sim table — five incoming tickets, who
   sent them, and two empty columns waiting for the desk to triage.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out; the table glides up (camera move only). Below, the
   workflow assembles in flow order: Schedule (Run frequency Hourly /
   Minute 0) → edge → Tickets (Query Rows / Filter status = new) → edge →
   the Triage container (yellow Split chip, inner Start pill) — and inside
   it, ONE lane: inner wire → Classify (Messages `Classify
   <parallel.currentItem>` / Model claude-sonnet-4-6) → Update (Upsert Row
   / `{"category": …}`).
   *Beat intent: the desk is one workflow — a clock, a ticket query, and a
   container holding a single triage lane: read, classify, write it back.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <tickets.rows>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Beat intent: one reference wires the ticket query to the desk —
   whatever tickets come back, the parallel triages each one.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot + `Every hour ·
   Next: Jun 13, 3:00 PM`. Ring releases; pill stays.
   *Beat intent: deploy once and the desk re-triages the inbox every hour,
   attended or not.*

5. **the-fire** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dips forward
   (3:00 PM → 4:00 PM). Pulse crosses edge 1; Tickets goes live and IN
   SYNC the five subject+sender rows light as one product selection range
   (the query confirming the batch). Range releases as the pulse crosses
   edge 2; the container's live ring comes on — HOLDS through the cut.
   *Beat intent: on the hour the clock fires, the Tickets block queries the
   five unprocessed rows, and the whole batch heads into the desk.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container. The
   single lane fans five wide AT RUNTIME: four compact instances separate
   out above/below the followed lane. The Start pill blips once; five
   pulses leave together; five Classify agents go live at the same moment;
   in the followed lane `<parallel.currentItem>` resolves to the ticket
   subject.
   *Beat intent: the parallel splits the batch — one instance per ticket,
   isolated, all starting at once.*

7. **one-instance** (~13s) — [camera lean-in + ChatPanel agent-anatomy]
   Camera onto the followed lane; the lane dims and a ChatPanel rises
   beside it. The chat shows the agent's work: the ticket subject as the
   user message → thinking dots → the assistant's classification bubble
   (`category: billing · urgency: high`). Same-frame, the Classify block
   settles ok. Pulse → Update goes live; camera eases back out in time to
   see the lane's row close its loop: row 1's category dips in `billing`,
   urgency `high` — green tint pulse decaying to residue (the high-urgency
   cell keeps it strong). Lane settles ok. Other four instances still
   live. HOLDS.
   *Beat intent: one instance end to end — the agent reads the ticket,
   decides a category and urgency, and the Table block writes it back. The
   row filling IS the instance finishing.*

8. **the-records** (~10s) — [the money shot]
   Full frame, steady camera. The remaining instances finish in scramble
   order — each finish a triplet: lane settles ok, category + urgency
   fill, the urgency cell lands (`high` on the second urgent row with a
   strong residue; `normal`/`low` quiet). The two columns become a filled
   table with the urgent rows burning. Then the fan folds back to ONE
   lane, the container settles ok, and the chain settles green in causal
   order — Schedule, Tickets, Triage.
   *Beat intent: the desk records its classification row after row — order
   not guaranteed, every instance independent — and the urgent tickets
   flag themselves.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row triaged, two urgent flags, the
   chain green, the pill armed for the next hour. Camera eases back ~6%
   and holds.
   *Beat intent: an hour from now it does this again — the inbox is a
   living triage record, not a reply bot.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the tickets `SimTable`
  (top), the chain Schedule → Tickets → Triage container (bottom), ONE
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
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 0 filled (billing /
    high + residue), tag reverted, four ghosts live, container live,
    CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green, pill armed, CAM_ALL.
- The ChatPanel in scene 7 is a viewport-space overlay over the dimmed
  world (zoom-aside grammar; no connector lines); it is fully gone before
  the scene's exit so the 7→8 boundary is the clean canvas state above.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, and resolutions revert before their scene
  ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration SKIPPED for this build (visual test).
