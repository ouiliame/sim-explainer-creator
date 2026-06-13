# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten).
Visual build only — narration skipped this pass (testing the visual
floor). The one run = a scheduled triage pass that classifies a batch of
support tickets and records each ticket's category + urgency back into
the table. Money shot = the `category` / `urgency` columns filling in
scramble order as instances finish; the high-urgency tickets read as a
stronger residue (color = the signal, never a word).

**The one idea:** a support-inbox triage desk is four Sim primitives
composed — a Table holds the incoming tickets (subject pre-seeded;
category + urgency EMPTY), a Schedule fires every hour, a Table block
(`Query Rows`) reads the batch, and a Parallel container turns one
classifier lane (an Agent that reads the ticket and decides category +
urgency, then a Table block that upserts the classification back) into
one instance per ticket. The table IS the desk: category + urgency fill
row by row as the run completes. **It classifies and records — it never
replies.** No email block, no send, no draft on screen.

**Macro arc (market-desk's loved shape, new mechanism — itself
swe-fleet's arc):** the inbox table (known object) → the triage workflow
assembles (known grammar) → one reference wires the read tickets to the
parallel → deploy arms the clock → the hour strikes and the batch is
read, and the REST OF THE VIDEO is that one run at three scales: the read
(macro), the fan (container), one classifier (lane, ChatPanel interior) —
then the pull-back for the records landing, and the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless; scene 9 holds the settled
state of the same run.

**Honesty line:** the desk never sends a reply. The Agent writes
`category` (one of a fixed taxonomy) and `urgency` (low/med/high); the
Table block records them. Nothing on screen claims an email, a reply, or
a resolution. (Hard rule: it triages and records, full stop.)

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`
read read-only at `/Users/william/sim/sim-explainer-creator/_reference/sim`)

- **Tickets table** = `SimTable` (verbatim app table-grid port, native
  ×2; same metrics market-desk derived). Columns `ticket` / `category` /
  `urgency`, 5 rows — authored demo content in `data.ts` /
  `demo-corpus/README.md`. `ticket` pre-seeded; `category` + `urgency`
  start empty and fill on the run. Lowercase cell vocabulary
  (`high` / `billing`).
- **Schedule block**: registry `apps/sim/blocks/blocks/schedule.ts` —
  name `Schedule`, bgColor `#6366F1`, subBlock titles verbatim
  `Run frequency` (option `Hourly`, line 31) and `Minute` (hourly-mode
  short input, line 55; value `0`). Armed pill phrase `Every hour` =
  cronstrue for `0 * * * *`; `Next:` format from the schedule-info
  caption (market-desk precedent).
- **Read Tickets block** (Table, `Query Rows`): registry
  `apps/sim/blocks/blocks/table.ts` — name `Table`, bgColor `#10B981`,
  operation label verbatim `Query Rows` (`query_rows`, line 193).
  Displayed row `Table | Tickets`. `query_rows` outputs `rows`
  (`type: 'array'`, line 651) → the wiring reference
  `<read tickets.rows>`. Glyph = lucide `Table` (block-icons port,
  market-desk's `TableGlyphW`).
- **Parallel container** ("Triage"): identity from
  `app/.../subflows/parallel/parallel-config.ts` — `SplitIcon`, bgColor
  `#FEE12B`, dark glyph on the light chip (luminance rule). Anatomy =
  the docs preview-container-node port (market-desk's `DeskContainer`).
  Editor labels verbatim: `Parallel Type` (subflow-editor.tsx:135) →
  option `Parallel Each` (use-subflow-editor.ts:39
  `collection: 'Parallel Each'`), `Parallel Items` (subflow-editor.tsx:158).
  Semantics from `parallel.mdx`: collection distributed one item per
  instance as `<parallel.currentItem>` (line 51); instances isolated;
  result order not guaranteed — the scrambled finish order is the docs'
  own sentence, drawn. THE CANVAS SHOWS ONE LANE; the fan is runtime
  animation only.
- **Agent block** ("Classifier"): registry `agent.ts` — name `Agent`,
  bgColor `var(--brand)` = `#33c482` (globals.css:773; the repo's
  `BLOCK_COLORS.agent`). subBlock titles `Messages`, `Model`. Model
  `claude-sonnet-4.6` (market-desk precedent). **No tool chips** — pure
  classification is reasoning over the ticket text; there is no external
  tool to call. The agent-anatomy beat is taught via the **ChatPanel
  interior** (the required grammar for an agent-deciding beat, per the
  market-desk teardown gap note): user message = the ticket, thinking
  dots, assistant bubble = `{category, urgency}`. No connector lines;
  synchrony carries the link.
- **Update Table block** ("Record"): registry `table.ts` — name `Table`,
  bgColor `#10B981`, operation label verbatim `Upsert Row` (`upsert_row`,
  line 195: tableId + Row Data, no row-id subBlock — write-or-refresh by
  ticket). `Row Data (JSON)` (line 242) shown truncated as
  `{"category": "Billing", …}` (the full write is simultaneously visible
  in the table row it lands in).
- **`category` / `urgency` provenance:** both are VALUES the lane writes
  (inside the truncated Row Data), not invented UI — the Agent decides
  them from the ticket per its Messages instruction. No scorecard, no
  panel: the only surface they live on is the real table.
- ⟨pending⟩ (not shown on screen): a real workspace's next-run
  timestamp, real run durations, real ticket IDs. No run-record
  (OutputBundle) scene in v1 for exactly this reason.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + read + parallel(agent→table); the set piece
   composes the canonical rigs. Composition is the subject. Swap: n/a.
2. **Lane = Classifier (Agent) → Record (Table) inside the container.**
   The Agent has no tools — classification is the agent's reasoning act;
   the upsert is the only drawn side effect. Swap: medium (lane geometry).
3. **Table pre-seeded with `ticket`; the run writes `category` /
   `urgency`.** The inbox exists before the run (the desk's standing
   object); Upsert refreshes by ticket key. `ticket` cells stay static
   during the run. Swap: low (data + columns).
4. **Container named `Triage`.** User-named blocks are product-legal;
   inner references are `<parallel.*>`. Swap: trivial.
5. **5 tickets / 5 runtime instances.** market-desk's five-row precedent;
   countable lanes; the read returns five rows. Swap: low (constants).
6. **Urgency reads as color, not a word to parse.** `high`-urgency rows
   keep a full-strength residue on the `urgency` cell; med/low decay to
   the provenance residue. The text is the recorded value; the COLOR is
   the at-a-glance signal. Swap: trivial.
7. **Ghost lanes compact** (header-only Classifier→Record pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE
   carries their results. Swap: reversible.
8. **Plain `#1b1b1b` ground, no canvas dots** (default-off per repo).
9. **One-classifier uses the ChatPanel interior** (scene 7). The Agent
   block is the platform's most confusing primitive; the chat showing
   *what's happening inside it* is what hammers it home. The ticket is
   the user message; the `{category, urgency}` is the assistant answer;
   the SAME frame the assistant lands, the lane's Record block goes live
   and the row fills — synchrony, not a connector line. Swap: medium.

## Motion language

Values live in rows and cells (`ResolvedTag` in the Classifier's
Messages; `<parallel.currentItem>` → the ticket; cell text dips in table
cells); wires carry light only (`WirePulse` outer, `PathPulse` on curved
inner fan wires — defined locally in `_rig`, no cross-video import in the
fresh harness); state via product language (blue live ring, green ok
ring, 0.35 dim, no state words). Fills land as cell dips with the green
output tint (`rgba(51,196,130)`) pulsing to a 0.35 residue; the
accumulating residue across `category`/`urgency` IS the desk filling in.
The high-urgency rows keep a full-strength `urgency`-cell residue. No
sentences on screen.

## Locked scene list (~83s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera (CAM_TABLE). The `tickets` grid assembles:
   header row (`ticket`/`category`/`urgency` with type icons), five rows
   stagger in — `ticket` filled, `category`/`urgency` empty. Row 1 takes
   a brief product range selection and releases.
   *Beat: the inbox is a Sim table — five incoming tickets, two empty
   columns waiting for the desk.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out to CAM_ALL; the table glides up (camera move only).
   Below, the workflow assembles in flow order: Schedule (Run frequency
   Hourly / Minute 0) → edge → Read Tickets (Query Rows / Table Tickets)
   → edge → the Triage container (yellow Split chip, inner Start pill) —
   and inside it ONE lane: inner wire → Classifier (Messages
   `<parallel.currentItem>` / Model claude-sonnet-4.6) → Record (Upsert
   Row / `{"category": "Billing", …}`).
   *Beat: the desk is one workflow — a clock, a read, and a container
   holding a single classifier lane: read the ticket, decide, record it.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <read tickets.rows>` — the tag glows. Card leaves,
   ring releases, world undims.
   *Beat: one reference wires the read to the desk — whatever tickets
   come back, the parallel triages each one.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot +
   `Every hour · Next: Jun 13, 3:00 PM`. Ring releases; pill stays.
   *Beat: deploy once and the desk re-triages the inbox every hour.*

5. **the-read** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dips forward
   (3:00 → 4:00 PM — fired and re-armed). Pulse crosses edge 1; Read
   Tickets goes live and IN SYNC the five `ticket` cells light as one
   product selection range (the read confirming the inbox; synchrony
   only). Range releases as the pulse crosses edge 2; the container's
   live ring comes on — HOLDS through the cut.
   *Beat: on the hour the clock fires, the Table block reads the batch,
   and the whole batch heads into the desk.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container
   (CAM_CONT). The single lane fans five wide AT RUNTIME; the Start pill
   blips once; five pulses leave together; five Classifiers go live at
   the same moment; in the followed lane `<parallel.currentItem>`
   resolves to `[Refund not received — order #2231]`. HOLDS.
   *Beat: the parallel splits the batch — one classifier per ticket,
   isolated, all starting at once.*

7. **one-classifier** (~13s) — [camera lean-in, ChatPanel interior]
   Camera onto the followed lane (CAM_LANE); the world dims and a
   `ChatPanel` rises beside the lit Classifier block. The chat plays:
   user message = the ticket text, thinking dots, then the assistant
   bubble = `category: Billing · urgency: high`. SAME FRAME as the
   assistant lands, the lane's Record block goes live; camera eases back
   (CAM_ALL) in time to watch the followed row close its loop: row 1's
   `category` dips in `Billing`, `urgency` flags `high` — green tint
   pulse decaying to residue (the high-urgency cell keeps it strong).
   Lane settles ok; chat fades. Other four instances still live. HOLDS.
   *Beat: one classifier end to end — read the ticket, decide category +
   urgency, record it. The row filling IS the classifier finishing.*

8. **the-records** (~10s) — [the money shot]
   Full frame (CAM_ALL), steady camera. The remaining four instances
   finish in scramble order — each finish a triplet: lane settles ok,
   `category` + `urgency` fill, the high-urgency cells land with a strong
   residue. The two columns become a filled board with the urgent
   tickets burning. Then the fan folds to ONE lane, the container settles
   ok, and the chain settles green in causal order — Schedule, Read
   Tickets, Triage.
   *Beat: the desk records its classifications row after row — order not
   guaranteed, every instance independent — and the urgent tickets stand
   out.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row classified + recorded, the urgent
   rows flagged by color, the chain green, the pill armed for the next
   hour. Camera eases back ~6% and holds.
   *Beat: an hour from now it does this again — the inbox is a living
   triage surface; it classifies and records, it does not reply.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the `tickets` SimTable
  (top), the chain Schedule → Read Tickets → Triage container (bottom),
  ONE lane (+ four runtime ghosts) inside, the pill above Schedule.
  Scenes render one `<Stage/>` (scenes/_rig.tsx) and differ ONLY in state
  props + camera. Nothing relayouts, ever. The ChatPanel (scene 7) is a
  viewport-space sibling overlay over the dimmed world (zoom-aside
  grammar), not part of the canvas geometry.
- Fan exists only between scene 6's fan-out and scene 8's fold; at every
  boundary inside that span fan = 1 exactly. Outside it the canvas shows
  exactly ONE inner lane.
- Per boundary (exit == enter, pixel-verified):
  - 1→2: table assembled, selection released, CAM_TABLE.
  - 2→3: chain assembled idle, CAM_ALL.
  - 3→4: same (card gone, ring released), CAM_ALL.
  - 4→5: armed — pill `Next: 3:00 PM`, CAM_ALL.
  - 5→6: freeze-cut — container live ring ON; pill reads 4:00 PM; range
    released; CAM_ALL.
  - 6→7: freeze-cut — fan = 1, five instances live, followed tag
    resolved, container live, CAM_CONT. (Scene 7 opens at CAM_CONT and
    leans to CAM_LANE; chat has reveal 0 at frame 0 → boundary-safe.)
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 1 filled (Billing /
    high + residue), chat gone, four ghosts live, container live, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green, pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, chat, and resolutions revert before their
  scene ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat + every
  boundary; `bun scripts/verify-boundaries.ts support-triage-v1`
  (structural zero); `bun scripts/lint-vocabulary.ts` clean.
- No sentences on screen.
