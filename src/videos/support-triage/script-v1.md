# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten).
Built by porting market-desk's shape (the #1-ranked exemplar) onto a new
mechanism: a support-inbox triage desk. Phase A locks the scene list +
the static set piece; motion is Phase B. Narration is OUT OF SCOPE for
this build (visual-only test).

**The one idea:** a support-inbox triage desk is four Sim primitives
composed — a Table holds the incoming tickets (subject + status `new`,
category + urgency EMPTY), a Schedule fires periodically, a Parallel
container turns ONE lane (an Agent that classifies each ticket → a Table
block that writes the classification back) into one instance per ticket.
The table IS the desk: `category` and `urgency` fill row by row as the
run completes. It classifies and records — it never sends a reply.

**Macro arc (market-desk's loved shape, new mechanism):** the inbox
(known object) → the triage workflow assembles (known grammar) → one
reference wires the queried tickets to the parallel → arm the clock → the
schedule fires, and the REST OF THE VIDEO is that one run at three
scales: the query (macro), the fan (container), one ticket (lane) — then
the pull-back for the rest of the rows landing, and the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless; scene 9 holds the settled
state of the same run.

**Honesty line:** the desk never replies. The agent writes a `category`
and an `urgency` back to the row; nothing on screen claims a sent email,
a ticket close, or a customer message. Triage/record only.

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`
@ the pinned submodule commit)

- **Inbox table** = `SimTable` (verbatim app table-grid port, native ×2;
  module-2 derivation). Columns `ticket` / `status` / `category` /
  `urgency`, 5 rows — authored demo content in `demo-corpus/README.md`.
  Lowercase cell vocabulary (`new` / `billing` / `high` / `—`) follows
  the docs-verbatim lowercase status style and the authored
  `status = 'unprocessed'` filter idiom.
- **Schedule block**: registry `apps/sim/blocks/blocks/schedule.ts` —
  name `Schedule`, bgColor `#6366F1`, subBlock titles verbatim
  `Run frequency` (option label `Hourly`, line 31) and `Minute`
  (hourlyMinute short-input, line 55; value `0`). Armed pill =
  schedules-v1 SchedulePill grammar; phrase `Every hour` = cronstrue for
  `0 * * * *`; `Next:` format from the product's schedule-info caption.
- **Inbox Table block (Query Rows)**: registry
  `apps/sim/blocks/blocks/table.ts` — name `Table`, bgColor `#10B981`,
  operation label verbatim `Query Rows` (`query_rows`, the registry's
  DEFAULT operation, line 193/204). Filter row idiom from the authored
  docs example `TABLE_ROUNDTRIP_WORKFLOW`
  (apps/docs/components/workflow-preview/examples.ts:1681) which is
  literally "query rows, classify them, write the results back" — its
  filter `status = 'unprocessed'` adapted to this inbox's
  `status = 'new'`. `query_rows` outputs `rows` (array, registry outputs
  block line 651) → the wiring reference `<table.rows>` (the authored
  example's reference idiom, examples.ts:1704).
- **Parallel container** ("Triage"): identity from
  `app/.../subflows/parallel/parallel-config.ts` — SplitIcon, bgColor
  `#FEE12B`, dark glyph on the light chip (the product's luminance rule).
  Anatomy = the docs' preview-container-node port (market-desk rig).
  Editor labels verbatim: `Parallel Type` (subflow-editor.tsx:135) /
  `Parallel Each` (use-subflow-editor.ts:39 collection label) /
  `Parallel Items` (search-replace/subflow-fields.ts:109). Semantics:
  the queried `rows` collection distributed one item per instance as
  `<parallel.currentItem>`; instances isolated; result order not
  guaranteed — the scrambled finish order is the docs' own sentence,
  drawn. THE CANVAS SHOWS ONE LANE; the fan is runtime animation only.
- **Agent block** ("Classify"): registry `agent.ts` — name from the
  authored `TABLE_ROUNDTRIP_WORKFLOW` agent block (`Classify`,
  examples.ts:1700), subBlock titles `Messages` (line 88), `Model`
  (line 129). Messages value `Classify <parallel.currentItem>` (the
  authored example's `Classify <table.rows>` idiom, re-pointed at the
  per-instance item since this lane lives INSIDE the parallel). Model
  `claude-sonnet-4.6` (authored landing value, market-desk precedent).
  NO tool chips: classification is the agent reasoning over the ticket
  text, not a tool call — so this Agent has Messages + Model only (the
  authored `Classify` block carries no tools either, examples.ts:1699).
- **Update Row Table block** ("Update Row"): registry `table.ts` — name
  `Table`, bgColor `#10B981`, operation label verbatim `Upsert Row`
  (`upsert_row`, line 195 — write-or-refresh by ticket key; `Row Data`
  carries the classification). `Row Data (JSON)` shown truncated as
  `{"category": "billing", …}` (module-5 truncation rule — the full
  write is simultaneously visible in the table row it lands in). Glyph =
  lucide `Table` (block-icons.tsx; module-2 port).
- **`category` / `urgency` provenance:** both are VALUES the lane writes
  (inside the truncated Row Data), not invented UI — the agent reads the
  ticket and emits `{category, urgency}` per its Messages instruction.
  No scorecard, no panel: the only surface they live on is the real
  inbox table.
- **Agent-anatomy beat (scene 7):** the lesson of scene 7 is the Agent
  block DECIDING — it reads a ticket and emits a label. Per the hard
  rule, that beat uses the `ChatPanel` interior beside the dimmed lane:
  the ticket as the user message → thinking dots → the assistant's
  classification bubble (`category: billing · urgency: high`), synced
  same-frame to the Update Row write landing on the board. No tool-call
  rows (this agent calls no tools); synchrony carries the link, never
  connector lines.
- ⟨pending⟩ (not shown on screen): real ticket ids, real run durations, a
  real workspace's next-run timestamp. No OutputBundle scene in v1.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** The
   `TABLE_ROUNDTRIP_WORKFLOW` docs example is the Query→Classify→Update
   lane verbatim; this video WRAPS that lane in a Parallel and adds a
   Schedule trigger — the composition is the subject. Swap cost: n/a.
2. **Lane = Classify (Agent) → Update Row (Table) inside the container.**
   No tools on the agent (classification is reasoning, the authored
   block carries none); the write is the only drawn side effect. Swap
   cost: medium (lane geometry).
3. **Inbox pre-seeded with ticket + status `new`; the run writes
   category / urgency.** The tickets exist before the run (the desk's
   standing object); Upsert refreshes by ticket key. The `status` column
   stays static during the run (it's the queue state the query filtered
   on; animating it would double the noise). Swap cost: low (data).
4. **Container named `Triage`.** User-named blocks are product-legal;
   inner references are `<parallel.*>` by definition. Swap cost: trivial.
5. **5 tickets / 5 runtime instances.** Module-2 five-row precedent;
   countable lanes. Swap cost: low (constants).
6. **Urgency vocabulary `high` / `low`; category vocabulary
   `billing` / `bug` / `how-to` / `feature` / `outage`.** Research/record
   flags, not actions. The two `high` rows keep a full-strength urgency
   residue — urgency reads as color, not a word you must parse. Swap
   cost: trivial.
7. **Ghost lanes compact** (header-only Classify→Update pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE
   carries their results.
8. **Plain `#1b1b1b` ground, no canvas dots** (table-over-chain
   precedent; CanvasDots default-off).

## Motion language (Phase B contract)

Values live in rows and cells (`ResolvedTag` in the Classify agent's
Messages / the ChatPanel bubble; cell text dips in table cells); wires
carry light only (`WirePulse` outer, a curved `PathPulse` on the inner
fan wires); state via product language (blue live ring, green ok ring,
0.35 dim, ChatPanel for the agent's decision). Fills land as cell dips
with the green output tint pulsing to a 0.35 residue; the accumulating
residue across category/urgency IS the inbox getting triaged. The two
`high`-urgency rows keep a full-strength urgency-cell residue — the flag
reads as color. No sentences on screen, no state words outside table
cell VALUES.

## Locked scene list (~81s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera. The inbox grid assembles: header row
   (ticket / status / category / urgency with type icons), five rows
   stagger in — ticket + status `new` filled, category/urgency empty.
   Row 1 takes a brief product range selection and releases.
   *Intent: the inbox is a Sim table — five incoming tickets, all `new`,
   two empty columns waiting for the desk.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out; the table glides to the top. Below, the workflow
   assembles in flow order: Schedule (Run frequency Hourly / Minute 0)
   → edge → Inbox Table (Query Rows / Filter `status = 'new'`) → edge →
   the Triage container (yellow Split chip, inner Start pill) — and
   inside it, ONE lane: inner wire → Classify (Messages
   `Classify <parallel.currentItem>` / Model claude-sonnet-4.6) → Update
   Row (Upsert Row / `{"category": …}`).
   *Intent: the desk is one workflow — a clock, a query, and a container
   holding a single triage lane: read, classify, write it back.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <table.rows>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Intent: one reference wires the queried tickets to the desk —
   whatever the query returns, the parallel triages each one.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot +
   `Every hour · Next: Jun 13, 3:00 PM`. Ring releases; pill stays.
   *Intent: deploy once and the desk re-triages the inbox every hour,
   attended or not.*

5. **the-query** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dips forward
   (3:00 PM → 4:00 PM). Pulse crosses edge 1; the Inbox Table goes live
   and IN SYNC the five ticket+status rows light as one product
   selection range (the query confirming the queue). Range releases as
   the pulse crosses edge 2; the container's live ring comes on — HOLDS
   through the cut.
   *Intent: on the hour the clock fires, the Table block queries the new
   tickets, and the whole batch heads into the desk.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container. The
   single lane fans five wide AT RUNTIME. The Start pill blips once;
   five pulses leave together; five Classify agents go live at the same
   moment; in the followed lane `<parallel.currentItem>` resolves to
   `[Refund not received]`. HOLDS through the cut.
   *Intent: the parallel splits the batch — one ticket per instance,
   isolated, all starting at once.*

7. **one-ticket** (~13s) — [camera lean-in + ChatPanel interior, same run]
   Camera onto the followed lane; the lane dims and a `ChatPanel` rises
   beside it (agent-anatomy grammar). The ticket arrives as the user
   message (`Refund not received…`) → thinking dots → the assistant
   classifies: `category: billing · urgency: high`. SAME FRAME the chat
   answers, the Update Row goes live and the lane's row closes its loop:
   row 4's category dips in `billing`, urgency `high` — green tint pulse
   decaying to residue (urgency cell keeps it strong). Chat fades; lane
   settles ok. Other four instances still live. HOLDS.
   *Intent: inside one instance — the Agent reads the ticket and decides
   a category and an urgency; the row filling IS the write landing.*

8. **the-desk-clears** (~10s) — [the money shot]
   Full frame, steady camera. The remaining instances finish in scramble
   order — each finish a triplet: lane settles ok, category + urgency
   fill, urgency lands (`high` on the outage row with a strong residue;
   `low` on the calm rows). The category column becomes a filled board
   with two urgency flags burning. Then the fan folds back to ONE lane,
   the container settles ok, and the chain settles green in causal order
   — Schedule, Inbox Table, Triage.
   *Intent: the desk lands its labels row after row — order not
   guaranteed, every instance independent — and the urgent tickets flag
   themselves.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row classified, two urgency flags, the
   chain green, the pill armed for the next hour. Camera eases back ~6%.
   *Intent: an hour from now it does this again — the inbox is a living,
   self-triaging queue, not a manual sort.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the inbox `SimTable`
  (top), the chain Schedule → Inbox Table → Triage container (bottom),
  ONE lane (+ four runtime ghosts) inside, the pill above Schedule.
  Scenes render one `<Stage/>` (scenes/_rig.tsx) and differ ONLY in
  state props and camera. Nothing relayouts, ever.
- Fan exists only between scene 6's fan-out and scene 8's fold; at every
  boundary inside that span fan = 1 exactly. Outside it the canvas shows
  exactly ONE inner lane.
- Per boundary (exit == enter, pixel-verified in Phase B):
  - 1→2: table assembled, selection released, CAM_TABLE.
  - 2→3: chain assembled idle, CAM_ALL.
  - 3→4: same (card gone, ring released).
  - 4→5: armed — pill `Next: Jun 13, 3:00 PM`, CAM_ALL.
  - 5→6: freeze-cut — container live ring ON; pill reads 4:00 PM; range
    released; CAM_ALL.
  - 6→7: freeze-cut — fan = 1, five instances live, followed tag
    resolved, container live, CAM_CONT.
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 4 filled
    (billing / high + residue), chat gone, four ghosts live, container
    live, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green, pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, chat panels, and resolutions revert before
  their scene ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration out of scope for this build.
