# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1`. A triage/record workflow: it
**classifies and records**, it does not send replies. Built by porting
market-desk's #1-ranked shape (Table + Schedule + a collection-source
block + Parallel(Agent→Table)), swapping the mechanism from
prediction-market pricing to support-ticket classification, and ADDING
the agent-chat interior (the assignment teaches the Agent block itself —
the classify decision — so scene 7 shows the `ChatPanel` beside the
dimmed Classifier per the harness's agent-anatomy rule).

**The one idea:** a support-triage desk is four Sim primitives composed —
a Table holds the incoming tickets (id + subject pre-seeded; `category`
and `urgency` EMPTY), a Schedule fires every 15 minutes, a Table block
(`Query Rows`) reads the open tickets, and a Parallel container turns one
classifier lane (an Agent that reads the ticket and returns a structured
`{category, urgency}` → a Table block that writes it back with
`Upsert Row`) into one instance per ticket. The table IS the desk:
`category` and `urgency` fill in row by row as the run completes.

**Macro arc (market-desk's loved shape, new mechanism):** the inbox
(known object) → the desk workflow assembles → one reference wires the
tickets to the classifiers → deploy arms the clock → the schedule fires,
and the REST OF THE VIDEO is that one run at three scales: the read
(macro) → the fan (container) → ONE classifier seen from the inside via
its chat (lane + ChatPanel aside) → pull back for the scramble finish →
the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless (inbox, assembly, wiring,
arming); scene 9 holds the settled run.

**Honesty line:** the desk never replies. The agent writes a category
and an urgency; nothing on screen drafts, sends, or closes a ticket.

## Grounding (product truth, re-derived 2026-06-13 from the submodule
`_reference/sim` @ `79d98b395`)

- **Table grid** = `SimTable` (verbatim app table-grid port, native ×2,
  same module-2 derivation market-desk uses: 37px row pitch incl.
  border, 36px header). Columns `id` / `subject` / `category` /
  `urgency`, 5 rows. Authored demo content in `data.ts`. Lowercase cell
  vocabulary (`billing`, `high`, …) follows the docs-verbatim lowercase
  style.
- **Schedule block**: registry `apps/sim/blocks/blocks/schedule.ts` —
  name `Schedule`, bgColor `#6366F1`, subBlock titles verbatim
  `Run frequency` (line 28; option `Every X Minutes`, line 30) and
  `Interval (minutes)` (line 45; value `15`). Armed pill = the
  schedules-grammar SchedulePill (ported from market-desk's rig): green
  dot + `Every 15 minutes · Next: …`; `Next:` format from the product's
  schedule-info caption. (cronstrue-equivalent phrasing.)
- **Tickets read block** ("Tickets"): registry
  `apps/sim/blocks/blocks/table.ts` — name `Table`, bgColor `#10B981`,
  operation label verbatim `Query Rows` (`query_rows`, line 193). Output
  `rows` → the wiring reference `<tickets.rows>` (the block is
  user-named `Tickets`; `query_rows` returns `rows`). Glyph = lucide
  `Table` (TableGlyphW port). Shown row `Operation | Query Rows`.
- **Parallel container**: identity from
  `subflows/parallel/parallel-config.ts` — SplitIcon, bgColor `#FEE12B`,
  dark glyph on the light chip (the product's luminance rule). Anatomy =
  the docs' preview-container-node port (market-desk's `DeskContainer`,
  reused with a new name `Triage`). Editor labels verbatim from the
  subflow editor: `Parallel Type` / `Parallel Each` / `Parallel Items`.
  Semantics from parallel.mdx: the collection is distributed one item
  per instance as `<parallel.currentItem>`; instances isolated; result
  order not guaranteed — the scrambled finish order is that sentence,
  drawn. THE CANVAS SHOWS ONE LANE; the fan is runtime animation only.
- **Agent block** ("Classifier"): registry
  `apps/sim/blocks/blocks/agent.ts` — bgColor `var(--brand)` = `#701ffc`
  (the harness CLAUDE.md "known drift": the Agent chip is brand purple,
  NOT the stale docs green #33C482 — so this build uses `COLORS.brand`,
  diverging from market-desk's now-stale `BLOCK_COLORS.agent`). subBlock
  titles verbatim `Messages` (line 88), `Model` (line 129),
  `Response Format` (line 472). Messages `Classify <parallel.currentItem>`
  and Model `claude-sonnet-4-6` are PORTED VERBATIM from the docs'
  authored `classify-message` example
  (`apps/docs/components/workflow-preview/examples.ts:22-30`). Response
  Format value shown truncated as `{ category, urgency }` (module-5
  truncation rule — the full schema isn't drawn; the two fields are
  exactly the columns it writes). NO tool chips: classification is the
  model's own structured output, not a tool call — so the agent-chat
  aside shows thinking → an assistant bubble with the structured result,
  not tool-call rows.
- **Update block** ("Update Ticket"): registry `table.ts` — name
  `Table`, bgColor `#10B981`, operation label verbatim `Upsert Row`
  (`upsert_row`, line 195: write-or-refresh by ticket id). `Row Data`
  shown truncated as `{ "category": "billing", … }` (module-5 truncation;
  the full write is simultaneously visible in the table row it lands in).
  Glyph = lucide `Table` (TableGlyphW port).
- **`category` / `urgency` provenance:** both are VALUES the lane writes
  (inside the truncated Row Data) — the agent's structured output, not
  invented UI. The only surface they live on is the real table.
- ⟨pending⟩ (not shown on screen): real ticket ids/timestamps, real run
  durations, a real workspace's next-run timestamp. No run-record
  (OutputBundle) scene in v1 — additive later with a real run artifact.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + table-read + parallel + agent-chat; the set
   piece composes the canonical rigs (module-2 table-over-chain frame,
   the SchedulePill, the container, the run grammar, the ChatPanel
   aside). Composition is the video's subject. Swap cost: n/a.
2. **Chain = Schedule → Tickets(Query Rows) → Triage container.** The
   Schedule fires; the Tickets Table block reads the open rows; the
   Parallel fans them. The read block is the collection source (the
   market-desk Polymarket analogue) so `Parallel Items` has an honest
   `<tickets.rows>` reference to wire. Swap cost: low (one block + one
   edge).
3. **Lane = Classifier (Agent) → Update Ticket (Table) inside the
   container.** No external tools on the agent — the classify is its own
   structured output. The write is the only drawn side effect. Swap
   cost: medium (lane geometry / the chat aside).
4. **Container named `Triage`.** User-named blocks are product-legal;
   inner references are `<parallel.*>` by definition. Swap cost: trivial.
5. **5 tickets / 5 runtime instances.** The five-row precedent;
   countable lanes. Swap cost: low (constants).
6. **Inbox pre-seeded with id + subject; the run writes category /
   urgency.** The tickets exist before the run (the desk's standing
   object); `Upsert Row` refreshes by id. id + subject cells stay static
   during the run. Swap cost: low (data).
7. **Ghost lanes compact** (header-only Classifier→Update pairs) when
   the runtime fan is open — state rings carry their progress, the TABLE
   carries their results. Swap cost: trivial.
8. **Plain `#1b1b1b` ground, no canvas dots** (default-off).
9. **Scene 7 is the agent-anatomy beat** (the delta from market-desk).
   The Classifier is dimmed and a `ChatPanel` aside shows the interior:
   the ticket subject as the user message → thinking dots → the
   assistant bubble returning the structured `{ category, urgency }` —
   synced same-frame to the lane settling ok and the row filling.
   Synchrony carries the link; no connector lines. Swap cost: medium.

## Motion language (the tuned vocabulary — imported, not re-guessed)

Common beats come from `src/motion/timing.ts` (`assembleStagger`,
`cameraEase`, `traverse`/`edgeHeat`, `tagGlow`/`tagResolve`, `cellFill`/
`cellTint`, `selectionPulse`, `scrambleFinish`/`finishTimes`/`settleAt`).
Values live in rows and cells (`ResolvedTag` in the Classifier's
Messages; cell text dips in table cells); wires carry light only
(`WirePulse` outer, a local curved `PathPulse` port on the inner fan
wires). State via product language (blue live ring, green ok ring, 0.35
dim, chat reveal for the agent interior). Fills land as cell dips with
the green output tint pulsing to a 0.35 residue; the accumulating residue
across category/urgency IS the desk filling in. High-urgency rows keep a
full-strength urgency-cell residue — the flag reads as color, not a word
to parse. No sentences on screen, no state words outside table cell
VALUES.

## Locked scene list (~80s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera (CAM_TABLE). The `tickets` grid assembles:
   header row (id/subject/category/urgency with type icons), five rows
   stagger in — id + subject filled, category/urgency empty. Row 1 takes
   a brief product range selection (one ticket) and releases.
   *Beat intent: the inbox is a Sim table — five open tickets, their
   subjects, two empty columns waiting for the desk.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out to CAM_ALL; the table glides up (camera move only).
   Below, the workflow assembles in flow order: Schedule (Run frequency
   Every X Minutes / Interval 15) → edge → Tickets (Query Rows) → edge →
   the Triage container (yellow Split chip, inner Start pill) — and
   inside it, ONE lane: inner wire → Classifier (Messages
   `<parallel.currentItem>` / Model claude-sonnet-4-6 / Response Format
   `{ category, urgency }`) → Update Ticket (Upsert Row / `{ "category":
   …, … }`).
   *Beat intent: the desk is one workflow — a clock, a ticket read, and
   a container holding a single classifier lane: read, classify, write
   it back.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <tickets.rows>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Beat intent: one reference wires the ticket read to the desk —
   whatever tickets are open, the parallel classifies each one.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot + `Every 15
   minutes · Next: 2:15 PM`. Ring releases; pill stays.
   *Beat intent: deploy once and the desk triages the inbox every
   fifteen minutes, attended or not.*

5. **the-read** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dip-swaps forward
   (2:15 PM → 2:30 PM — fired and re-armed). Pulse crosses edge 1;
   Tickets goes live and IN SYNC the five id+subject rows light as one
   product selection range (the read confirming the inbox; synchrony
   only). Range releases as the pulse crosses edge 2; the container's
   live ring comes on — HOLDS through the cut.
   *Beat intent: every fifteen minutes the clock fires, the Tickets block
   reads the open rows, and the whole batch heads into the desk.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container
   (CAM_CONT). The single lane fans five wide AT RUNTIME: four compact
   instances separate out above/below the followed lane. The Start pill
   blips once; five pulses leave together; five Classifiers go live at
   the same moment; in the followed lane `<parallel.currentItem>`
   resolves to `[#4827 · Refund not received]`. HOLDS through the cut.
   *Beat intent: the parallel splits the batch — one classifier per
   ticket, isolated, all starting at once.*

7. **one-ticket** (~13s) — [camera lean-in + agent-chat aside, same run]
   Camera onto the followed lane (CAM_LANE_CHAT, a left-shifted lane
   framing that leaves room for the chat). The Classifier is the focus;
   a `ChatPanel` aside reveals beside it (the dimmed block + the chat —
   the agent-anatomy grammar): the ticket subject as the user message →
   thinking dots → the assistant bubble returns the structured
   `{ category: "billing", urgency: "high" }`, synced same-frame to the
   Classifier settling ok. Pulse → Update Ticket goes live; camera eases
   back out (CAM_ALL) in time to see the lane's row close its loop: row 1
   (`#4827`) category dips in `billing`, urgency `high` — green tint
   pulse decaying to residue (urgency cell keeps it strong on `high`).
   Chat fades; lane settles ok; tag reverts. Other four instances still
   live. HOLDS.
   *Beat intent: one classifier from the inside — it reads the ticket,
   decides a category and an urgency, and writes them back. The chat
   shows what the agent is doing; the row filling IS the classifier
   finishing.*

8. **the-records** (~10s) — [the money shot]
   Full frame, steady camera (CAM_ALL). The remaining four instances
   finish in scramble order — each finish a triplet: lane settles ok,
   category + urgency fill, the urgency flag lands (full-strength residue
   on the `high` rows; quiet on `low`/`normal`). The two columns become a
   filled board with the high-urgency tickets burning. Then the fan folds
   back to ONE lane, the container settles ok, and the chain settles
   green in causal order — Schedule, Tickets, Triage.
   *Beat intent: the desk records its classifications row after row —
   order not guaranteed, every instance independent — and the urgent
   tickets flag themselves.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row classified, the urgent flags
   burning, the chain green, the pill armed for the next run. Camera
   eases back ~6% and holds for VO.
   *Beat intent: fifteen minutes from now it does this again — the inbox
   is a self-triaging surface, classified and recorded, never replied to.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the `tickets` SimTable
  (top), the chain Schedule → Tickets → Triage container (bottom), ONE
  lane (+ four runtime ghosts) inside, the pill above Schedule, the chat
  aside (scene 7 only, a viewport-space overlay). Scenes render one
  `<Stage/>` and differ ONLY in state props + camera. Nothing relayouts.
- Fan exists only between scene 6's fan-out and scene 8's fold; at every
  boundary inside that span fan = 1 exactly. Outside it the canvas shows
  exactly ONE inner lane.
- The chat aside is a viewport overlay in scene 7 ONLY; it is fully
  faded (opacity 0) at both of scene 7's boundaries (7-enter and
  7→8-exit) so it never affects a boundary pair.
- Per boundary (exit == enter, pixel-verified):
  - 1→2: table assembled, selection released, CAM_TABLE.
  - 2→3: chain assembled idle, CAM_ALL.
  - 3→4: same (card gone, ring released).
  - 4→5: armed — pill `Next: 2:15 PM`, swap 0, CAM_ALL.
  - 5→6: freeze-cut — container live ring ON; pill reads 2:30 PM (swap
    1); range released; CAM_ALL.
  - 6→7: freeze-cut — fan = 1, five instances live, followed tag
    resolved, container live, chat opacity 0, CAM_CONT.
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 1 filled
    (billing / high + residue), tag reverted, chat opacity 0, four
    ghosts live, container live, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green, pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, chat, and resolutions revert before their
  scene ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration SKIPPED for this build (visual test).
