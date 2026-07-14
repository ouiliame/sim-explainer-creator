# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten).
Built by porting the market-desk #1 build's shape, swapping the
mechanism: a support-inbox triage desk that classifies and RECORDS
tickets — it never sends a reply. The money shot is the `category` and
`urgency` columns filling row by row as the parallel instances finish,
the urgent tickets flagging themselves with a standing residue.

**The one idea:** a support-triage desk is four Sim primitives composed —
a Table holds the inbox (ticket + received pre-seeded; category + urgency
EMPTY), a Schedule fires periodically, a Table block (`Query Rows`) reads
the batch, and a Parallel container turns one lane (an Agent that
classifies each ticket → a Table block that writes the classification
back) into one instance per ticket. The table IS the desk: category and
urgency fill row by row, and the high-urgency tickets flag themselves.

**The agent is the lesson.** Unlike market-desk (where the Agent ran
exterior-only, tool chips as proxy), triage's teaching beat is the Agent
block DECIDING — reading a ticket and producing a category + urgency.
Per the codified grammar (CLAUDE.md hard rule; teardown §"the one gap"),
the one-instance scene shows the `ChatPanel` interior beside the dimmed
lane: the ticket as the user message → thinking dots → the structured
result (category + urgency) → the assistant bubble, synced same-frame to
the lane settling. No tools (classification is reasoning, not search);
no connector lines (synchrony carries the link).

**Macro arc (market-desk's loved shape, new mechanism):** the inbox
(known object) → the desk workflow assembles (known grammar) → one
reference wires the read to the parallel → deploy arms the clock → the
schedule fires, and the REST OF THE VIDEO is that one run at three
scales: the read (macro), the fan (container), one classifier
(lane + chat) — then the pull-back for the rows landing, and the at-rest
bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless (assembly); scene 9 holds the
settled state of the same run.

**Honesty line:** the desk never replies. The Agent writes a
classification (category + urgency); the Table block records it by
ticket. Nothing on screen claims a reply, a send, or a customer message
out. It is a triage/record workflow.

## Grounding (product truth, re-derived 2026-06-13 from
`/Users/william/sim/sim-explainer-creator/_reference/sim` — read-only)

- **Table grid** = `SimTable` (verbatim app table-grid port, native ×2;
  market-desk derivation). Columns ticket/received/category/urgency,
  5 rows — authored demo content in `demo-corpus/README.md`. Lowercase
  cell vocabulary (`billing` / `high` / `med` / `low`) follows the
  series' docs-verbatim lowercase status style.
- **Schedule block**: registry `apps/sim/blocks/blocks/schedule.ts` —
  name Schedule, bgColor `#6366F1`, subBlock titles verbatim `Run
  frequency` (option label, line 28) and `Minute` (hourly-mode
  short-input, line 55). Armed pill = the series SchedulePill grammar;
  phrase `Every 15 min`; `Next:` format from the schedule-info caption.
- **Inbox / Record (Table blocks)**: registry
  `apps/sim/blocks/blocks/table.ts` — name Table, bgColor `#10B981`,
  glyph lucide Table (block-icons.tsx). Two instances, distinct
  operations (both registry-verbatim labels):
  - **Inbox** = `Query Rows` (`query_rows`, line 193) — the read.
    Outputs `rows` (array, registry outputs block, line ~382) → the
    wiring reference `<inbox.rows>`.
  - **Record** = `Upsert Row` (`upsert_row`, line 195) — write-or-refresh
    by ticket key. Row Data label verbatim `Row Data (JSON)` (line 242),
    shown truncated as `{"category": "billing", …}`.
- **Parallel container**: identity from
  `apps/sim/app/workspace/.../subflows/parallel/parallel-config.ts` —
  name Parallel, SplitIcon (lucide), bgColor `#FEE12B`, dark glyph on the
  light chip (the product luminance rule). Anatomy = the docs'
  preview-container-node port (market-desk proportions). Editor labels
  verbatim: `Parallel Type` / `Parallel Each` / `Parallel Items`
  (subflow-editor.tsx; use-subflow-editor.ts). `<parallel.currentItem>`
  is the docs reference (variables.mdx:19). THE CANVAS SHOWS ONE LANE;
  the fan is runtime animation only.
- **Agent block** ("Classifier"): registry
  `apps/sim/blocks/blocks/agent.ts` — name Agent, bgColor `var(--brand)`,
  which resolves in DARK (the default) to **`--brand-agent` `#701ffc`**
  (globals.css:384). NOTE: this corrects the stale `BLOCK_COLORS.agent`
  (#33C482) that market-desk used — CLAUDE.md flags exactly this drift.
  subBlock titles `Messages` (line 88), `Model` (129), `Response Format`
  (472), `Tools` (315). Model `claude-sonnet-4.6` (series precedent).
  **No tools** — classification is the agent reasoning, not a search;
  the structured output (category + urgency) is the agent's act, drawn
  in the ChatPanel interior (the agent-anatomy grammar).
- **`category` / `urgency` provenance:** both are the Agent's structured
  output (Response Format → JSON: `{category, urgency}`; agent.ts:78 —
  fields accessed as `<agent.field>`), written into the Row Data by the
  Record block. No scorecard, no panel: the only surface they live on is
  the real table (and transiently, the ChatPanel's structured result).
- ⟨pending⟩ (not shown on screen): real ticket ids, real run durations,
  a real workspace's next-run timestamp. No OutputBundle scene in v1 for
  this reason (no real run artifact).

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + table-read + parallel(agent→table-write);
   the set piece composes the canonical rigs (market-desk's table-
   over-chain frame + container + run grammar + the ChatPanel aside).
   Composition is the video's subject. Swap cost: n/a.
2. **Lane = Classifier (Agent) → Record (Table) inside the container.**
   The Agent has NO tool chips (classification needs none); its work is
   shown in the ChatPanel interior (scene 7). The write is the only
   drawn side effect. Swap cost: medium (lane geometry + chat content).
3. **Inbox pre-seeded with ticket + received; the run writes category /
   urgency.** The inbox exists before the run (the desk's standing
   object). `received` cells stay static during the run (the timestamp
   is what the read confirms; animating it would double the noise).
   Swap cost: low (data + which columns are pre-seeded).
4. **Chain blocks user-named `Inbox` / `Triage` / and lane `Classifier`
   / `Record`.** User-named blocks are product-legal; inner references
   are `<parallel.*>` and `<inbox.rows>` by definition. Swap cost:
   trivial.
5. **5 tickets / 5 runtime instances.** market-desk's five-row
   precedent; countable lanes. Swap cost: low (constants).
6. **Urgency residue vocabulary `high` (flagged) vs `med`/`low`.** The
   `high`-urgency rows keep a full-strength tint (the flag the desk
   wants you to keep seeing); `med`/`low` settle to provenance residue.
   Swap cost: trivial.
7. **Ghost lanes compact** (header-only Classifier→Record pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE
   carries their results. Swap cost: reversibility flag only.
8. **Plain `#1b1b1b` ground, no canvas dots** — the series precedent for
   table-over-chain stages.

## Motion language

Values live in rows and cells (the structured result in the ChatPanel;
cell text dips in table cells); wires carry light only (`WirePulse`
outer, `PathPulse` on curved inner fan wires); state via product
language (blue live ring, green ok ring, 0.35 dim). Fills land as cell
dips with the green output tint pulsing to a 0.35 residue; the
accumulating residue across category/urgency IS the desk lighting up.
The `high`-urgency rows keep a full-strength urgency-cell residue — the
flag reads as color, not a word you must parse. No sentences on screen,
no state words outside table cell VALUES.

## Locked scene list (~84s visual minimum)

1. **the-inbox** (~9s) — [assemble]
   Table-centered camera. The `tickets` grid assembles: header row
   (ticket/received/category/urgency with type icons), five rows
   stagger in — ticket + received filled, category/urgency empty. Row 1
   takes a brief product range selection and releases.
   *Beat intent: the inbox is a Sim table — five incoming tickets, when
   they arrived, and two empty columns waiting for the desk to triage.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out; the table glides to the top (camera move only).
   Below, the workflow assembles in flow order: Schedule (Run frequency
   Every 15 min / Minute 0) → edge → Inbox (Query Rows) → edge → the
   Triage container (yellow Split chip, inner Start pill) — and inside
   it, ONE lane: inner wire → Classifier (Messages `<parallel.currentItem>`
   / Model claude-sonnet-4.6 / Response Format `{category, urgency}`) →
   Record (Upsert Row / `{"category": "billing", …}`).
   *Beat intent: the desk is one workflow — a clock, a read of the
   inbox, and a container holding a single classifier lane: read a
   ticket, decide, write it back.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <inbox.rows>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Beat intent: one reference wires the inbox read to the desk —
   whatever tickets come back, the parallel triages each one.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot +
   `Every 15 min · Next: 2:15 PM`. Ring releases; pill stays.
   *Beat intent: deploy once and the desk re-triages the inbox every
   fifteen minutes, attended or not.*

5. **the-read** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dips forward
   (2:15 PM → 2:30 PM — fired and re-armed). Pulse crosses edge 1; Inbox
   goes live and IN SYNC the five ticket+received rows light as one
   product selection range (the read confirming the inbox; synchrony
   only). Range releases as the pulse crosses edge 2; the container's
   live ring comes on — HOLDS through the cut.
   *Beat intent: on the schedule the clock fires, the Inbox block reads
   the five tickets, and the whole batch heads into the desk.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container. The
   single lane fans five wide AT RUNTIME: four compact instances
   separate out above/below the followed lane. The Start pill blips
   once; five pulses leave together; five Classifiers go live at the same
   moment; in the followed lane `<parallel.currentItem>` resolves to
   `[Payment failed at checkout]`. HOLDS through the cut.
   *Beat intent: the parallel splits the batch — one classifier per
   ticket, isolated, all starting at once.*

7. **one-classifier** (~13s) — [camera lean-in + ChatPanel aside, same run]
   Camera onto the followed lane; the world dims and the `ChatPanel`
   aside rises beside it (agent-anatomy grammar). The chat plays: the
   ticket as the user message → thinking dots → the structured result
   (`category: billing` / `urgency: high`) → the assistant bubble —
   synced same-frame to the Classifier settling ok. Pulse → Record goes
   live; the chat fades and the camera eases back out in time to see the
   lane close its loop: row 1's category dips in `billing`, urgency flags
   `high` — green tint pulse decaying to residue (the high-urgency cell
   keeps it strong). Lane settles ok; tag reverts. Other four instances
   still live. HOLDS.
   *Beat intent: one classifier end to end — read the ticket, decide
   category and urgency as structured output, write it back. The row
   filling IS the classifier finishing.*

8. **the-record** (~10s) — [the money shot]
   Full frame, steady camera. The remaining instances finish in scramble
   order — each finish a triplet: lane settles ok, category + urgency
   fill, the urgency cell lands (`high` on the mispriced... the urgent
   rows with a strong residue; `med`/`low` on the rest). The category
   column becomes a filled board with two `high` flags burning. Then the
   fan folds back to ONE lane, the container settles ok, and the chain
   settles green in causal order — Schedule, Inbox, Triage.
   *Beat intent: the desk records its triage row after row — order not
   guaranteed, every instance independent — and the urgent tickets flag
   themselves.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row triaged, two high flags, the chain
   green, the pill armed for the next run. Camera eases back ~6% and
   holds for VO.
   *Beat intent: fifteen minutes from now it does this again — the inbox
   is a living triage surface, classified and recorded, never replied to.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the `tickets` SimTable
  (top), the chain Schedule → Inbox → Triage container (bottom), ONE
  lane (+ four runtime ghosts) inside, the pill above Schedule, the
  ChatPanel aside (scene 7 only, viewport overlay). Scenes render one
  `<Stage/>` (scenes/_rig.tsx) and differ ONLY in state props and camera.
  Nothing relayouts, ever.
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
    (billing / high + residue), chat gone, tag reverted, four ghosts
    live, container live, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green (Schedule/Inbox/Triage ok), pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, chat, and resolutions revert before their
  scene ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration carries the words (skipped in v1 —
  visual build only).
