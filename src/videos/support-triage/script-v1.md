# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten).
Built by porting market-desk's #1 shape (table-over-chain set piece, one
run at three scales, freeze-cuts) onto a new mechanism: a support-inbox
triage desk that classifies and RECORDS — it never sends a reply.

**The one idea:** a support-triage desk is four Sim primitives composed
— a Table holds the inbox (incoming tickets), a Schedule fires the desk
periodically, the Table block re-reads the open tickets, and a Parallel
container turns one lane (an Agent that classifies each ticket into a
category + urgency, then a Table block that writes the classification
back) into one instance per ticket. The table IS the desk: `category`
and `urgency` fill row by row as each instance lands its write.

**Macro arc (market-desk's loved shape, new mechanism):** the inbox
table (known object) → the triage workflow assembles (clock, read,
container with one lane) → one reference wires the open tickets to the
parallel → arm the schedule → the schedule fires, and the REST OF THE
VIDEO is that one run at three scales: the read (macro), the fan
(container), one ticket classified IN THE AGENT'S CHAT (lane) — then the
pull-back for the rest of the rows filling, and the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless (inbox, assembly, wiring,
arming); scene 9 holds the settled state of the same run.

**The triage line (the assignment's constraint):** the desk never
replies. The Agent writes two values — `category` and `urgency`; the
Table block records them with `Upsert Row`. Nothing on screen drafts,
sends, or claims a reply. It classifies and records.

**The agent-anatomy beat (case-19 / CLAUDE.md hard rule):** the Agent
block is the subject of this video (classification is the lesson), so
scene 7 uses the `ChatPanel` interior beside the dimmed lane — the
ticket as the user message → thinking dots → the assistant's answer
(category + urgency) — synced same-frame to the Classifier's state ring,
synchrony only, no connector lines. (market-desk ran its Agent exterior
because the lesson there was parallelism; here the lesson is the Agent,
so the chat is required.)

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`)

- **Inbox table** = `SimTable` (verbatim app table-grid port, native ×2;
  same metrics as market-desk). Columns `ticket / channel / category /
  urgency`, 5 rows — `ticket` + `channel` pre-seeded, `category` +
  `urgency` EMPTY until a write lands. Lowercase cell vocabulary
  (`billing` / `bug` / `how-to` / `high` / `low` …) follows the
  docs-verbatim lowercase status style.
- **Schedule block**: registry `apps/sim/blocks/blocks/schedule.ts` —
  name `Schedule`, bgColor `#6366F1`, subBlock titles verbatim
  `Run frequency` (option `Hourly`, scheduleType `hourly`) and `Minute`
  (hourly-mode short-input, value `0`). Armed pill phrase `Every hour` =
  cronstrue for `0 * * * *` (market-desk's derivation); `Next:` format
  from the product's schedule-info caption.
- **Inbox read block** ("Inbox"): registry `table.ts` — name `Table`,
  bgColor `#10B981`, operation label verbatim `Query Rows`
  (`query_rows`). Displayed rows `Operation | Query Rows` and
  `Filter | status = open`. `query_rows` outputs `rows` (array, registry
  outputs block, condition `query_rows`) → the wiring reference
  `<inbox.rows>` (user-named block; `<inbox.*>` by definition).
- **Parallel container**: identity from
  `app/workspace/.../subflows/parallel/parallel-config.ts` — SplitIcon,
  bgColor `#FEE12B` (the canvas container color; also tag-dropdown
  `PARALLEL: '#FEE12B'` and terminal/utils), dark glyph on the light
  chip (the product's luminance rule). Editor labels verbatim
  `Parallel Type` / `Parallel Each` / `Parallel Items`. Semantics:
  collection distributed one item per instance as
  `<parallel.currentItem>`; instances isolated; result order not
  guaranteed — the scrambled finish order is drawn. THE CANVAS SHOWS ONE
  LANE; the fan is runtime animation only.
- **Agent block** ("Classifier"): registry `agent.ts` — name `Agent`,
  bgColor `var(--brand)`; here rendered with the component's
  `BLOCK_COLORS.agent` (#33C482) for continuity with the harness's
  SimBlock port (market-desk precedent — the Analyst used the same).
  subBlock titles verbatim `Messages`, `Model`. Model `claude-sonnet-4-6`
  and the Messages value `Classify <parallel.currentItem>` are the
  authored docs example `classify-message`
  (apps/docs/components/workflow-preview/examples.ts:9 — `Classify
  <start.input>` / `claude-sonnet-4-6`), with `<start.input>` swapped for
  the parallel's per-instance item. NO TOOL CHIPS — classification is a
  pure model decision (the authored example carries no tools), so the
  agent's work shows in the ChatPanel, not as tool rings.
- **Update block** ("Update Table"): registry `table.ts` — name `Table`,
  bgColor `#10B981`, operation label verbatim `Upsert Row`
  (`upsert_row`: tableId + Row Data), `Row Data (JSON)` shown truncated
  as `{"category": "bug", …}` (the full write is simultaneously visible
  in the table row it lands in). Glyph = lucide Table.
- **`category` / `urgency` provenance:** both are VALUES the Agent
  decides and the lane writes (inside the truncated Row Data), not
  invented UI — the only surface they live on is the real table cell and
  the assistant's answer bubble in the chat. Authored vocabulary:
  category ∈ {billing, bug, how-to, outage, feature}; urgency ∈
  {high, normal, low}.
- ⟨pending⟩ (not shown on screen): real ticket ids, real run durations,
  a real workspace's next-run timestamp. No run-record (OutputBundle)
  scene in v1.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + table-read + parallel; the set piece composes
   market-desk's canonical rig with a new mechanism. Swap cost: n/a.
2. **Lane = Classifier (Agent) → Update Table (Table) inside the
   container.** No tools on the agent — classification is a model
   decision. The write is the only drawn side effect. Swap cost: medium
   (lane geometry).
3. **Inbox pre-seeded with ticket + channel; the run writes category +
   urgency.** The inbox exists before the run (the desk's standing
   object); Upsert refreshes by ticket key. ticket/channel cells stay
   static during the run. Swap cost: low (data + flip columns).
4. **Container named `Triage`.** User-named blocks are product-legal;
   inner references are `<parallel.*>` by definition. Swap cost: trivial.
5. **5 tickets / 5 runtime instances.** market-desk's five-row
   precedent; countable lanes. Swap cost: low (constants).
6. **Two write columns (category, urgency), no signal column.** Triage
   records a classification; there's no edge/flag arithmetic. The money
   shot is the two columns filling, not a flag burning. Swap cost: low.
7. **Ghost lanes compact** (header-only Classifier→Update pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE
   carries their results. Swap cost: reversibility flag.
8. **Plain `#1b1b1b` ground, no canvas dots** — market-desk precedent.

## Motion language (Phase B contract)

Values live in rows and cells (`ResolvedTag` in the Classifier's
Messages; cell text dips in table cells); wires carry light only
(`WirePulse` outer, `PathPulse` on curved inner fan wires); state via
product language (blue live ring, green ok ring, 0.35 dim, NO state
words). Fills land as cell dips with the green output tint
(`rgba(51,196,130)`) pulsing to a 0.35 residue; the accumulating residue
across category/urgency IS the desk lighting up. The agent's decision
shows in the ChatPanel (user ticket → thinking → assistant answer), NOT
as a floating chip. No sentences on screen, no state words outside table
cell VALUES.

## Locked scene list (~84s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera (CAM_TABLE). The `tickets` grid assembles:
   header row (ticket/channel/category/urgency with type icons), five
   rows stagger in — ticket + channel filled, category/urgency empty.
   Row 1 takes a brief product range selection and releases.
   *Beat intent: the inbox is a Sim table — five incoming tickets, the
   channel each came in on, and two empty columns the desk will fill.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out (CAM_TABLE→CAM_ALL); the table glides up. Below, the
   workflow assembles in flow order: Schedule (Run frequency Hourly /
   Minute 0) → edge → Inbox (Query Rows / Filter status=open) → edge →
   the Triage container (yellow Split chip, inner Start pill) — and
   inside it, ONE lane: inner wire → Classifier (Messages
   `<parallel.currentItem>` / Model claude-sonnet-4-6) → Update Table
   (Upsert Row / `{"category": "bug", …}`).
   *Beat intent: the desk is one workflow — a clock, a read of the open
   tickets, and a container holding a single triage lane: classify, write
   it back.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <inbox.rows>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Beat intent: one reference wires the open tickets to the desk —
   whatever tickets are open, the parallel triages each one.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot + `Every hour ·
   Next: Jun 13, 3:00 PM`. Ring releases; pill stays.
   *Beat intent: arm it once and the desk re-triages the inbox every
   hour, attended or not.*

5. **the-read** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dip-swaps forward
   (3:00 PM → 4:00 PM — fired and re-armed). Pulse crosses edge 1; Inbox
   goes live and IN SYNC the five ticket+channel rows light as one
   product selection range (the read confirming the inbox). Range
   releases as the pulse crosses edge 2; the container's live ring comes
   on — HOLDS through the cut.
   *Beat intent: on the hour the clock fires, the Table block reads the
   five open tickets, and the whole batch heads into the desk.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment (CAM_CONT). Camera eases onto the
   container. The single lane fans five wide AT RUNTIME: four compact
   instances separate out above/below the followed lane. The Start pill
   blips once; five pulses leave together; five Classifiers go live at
   the same moment; in the followed lane `<parallel.currentItem>`
   resolves to `[#4914 — checkout 500s]`. HOLDS through the cut.
   *Beat intent: the parallel splits the batch — one instance per
   ticket, isolated, all starting at once.*

7. **one-ticket** (~13s) — [camera lean-in + agent chat interior]
   Camera onto the followed lane (CAM_LANE). The lane dims; the
   `ChatPanel` rises beside it: the ticket text as the user message →
   thinking dots → the assistant's answer `category: bug · urgency:
   high` — each chat row synced same-frame to the Classifier's state
   (thinking = live ring; answer = ok ring). The Classifier settles ok;
   pulse → Update Table goes live; chat fades, lane undims, camera eases
   back to CAM_ALL in time to see row 1 close its loop: category dips in
   `bug`, urgency `high` — green tint pulse decaying to residue. Lane
   settles ok; tag resolution reverts. Other four instances still live.
   HOLDS.
   *Beat intent: one ticket end to end — the Agent reads it, decides a
   category and an urgency in its own chat, and the row filling IS the
   write of that decision. It classifies and records; it never replies.*

8. **the-rest** (~10s) — [the money shot]
   Full frame (CAM_ALL), steady camera. The remaining instances finish
   in scramble order — row 3, row 5, row 2, row 4 — each finish a pair:
   lane settles ok, category + urgency fill, green tint pulse decaying to
   residue. The two write columns become a filled board. Then the fan
   folds back to ONE lane, the container settles ok, and the chain
   settles green in causal order — Schedule, Inbox, Triage.
   *Beat intent: the desk records its classifications row after row —
   order not guaranteed, every instance independent — and the inbox is
   fully triaged.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row classified, the chain green, the
   pill armed for the next hour. Camera eases back ~6% (CAM_ALL→CAM_OUT)
   and holds.
   *Beat intent: an hour from now it does this again — the inbox is a
   self-triaging surface, not a manual queue.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the `tickets` SimTable
  (top), the chain Schedule → Inbox → Triage container (bottom), ONE lane
  (+ four runtime ghosts) inside, the pill above Schedule. Scenes render
  one `<Stage/>` (scenes/_rig.tsx) and differ ONLY in state props and
  camera. Nothing relayouts, ever.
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
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 1 filled (bug /
    high + residue), tag reverted, four ghosts live, container live,
    chat gone, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green (Schedule/Inbox/Triage ok), pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, resolutions, and the chat revert before
  their scene ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration is out of scope for this build.

## Followed row + scramble order

Followed lane (lane 2) classifies row 0 (`#4914 — checkout 500s`,
channel email) → `category: bug · urgency: high` in scene 7. Scene 8's
scramble finish order for the other four instances: rows 2, 4, 1, 3
(spatial lanes scramble too) — the docs' "result order not guaranteed",
drawn.
