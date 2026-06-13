# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten). The
honest version: a triage/record workflow — it classifies and records, it
never sends a reply. Built by porting market-desk's #1-ranked shape
(same four-primitive composition, same one-run-at-three-scales economy)
onto a new mechanism: support-ticket triage instead of market pricing.

**The one idea:** a support-triage desk is four Sim primitives composed —
a Table holds the incoming ticket queue (subject + body), a Schedule
fires every hour, and a Parallel container turns one classify lane (an
Agent that reads a ticket and returns category + urgency, then a Table
block that writes those two fields back) into one instance per ticket.
The table IS the desk: the `category` and `urgency` columns fill in row
by row as each instance finishes.

**Macro arc (market-desk's loved shape, new mechanism):** the queue (a
known object) → the workflow assembles (known grammar) → one reference
wires the queue to the parallel → deploy arms the clock → the hour
strikes, and the REST OF THE VIDEO is that one run at three scales: the
fan (container) → one classifier with its chat interior (lane) → pull
back for the rows landing → the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless (assembly); scene 9 holds the
settled state of the same run.

**Honesty line:** the desk never replies. The Agent writes two fields
(`category`, `urgency`); the Table block records them by ticket key.
Nothing on screen claims a sent message, an email, or a resolution — this
is triage and record only.

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`
@ `79d98b3`)

- **Table grid** = `SimTable` (verbatim app table-grid port, native ×2;
  same derivation market-desk used). Columns `subject` / `body` /
  `category` / `urgency`, 5 rows — authored demo content in
  `demo-corpus/README.md`. Lowercase cell vocabulary
  (`billing` / `high` / `—`) follows the docs-verbatim lowercase style.
- **Schedule block**: registry `apps/sim/blocks/blocks/schedule.ts` —
  name `Schedule`, bgColor `#6366F1`, subBlock titles verbatim
  `Run frequency` (option label `Hourly`) and `Minute` (hourly-mode
  short-input; value `0`). Armed pill = SchedulePill grammar; phrase
  `Every hour` = cronstrue for `0 * * * *`; `Next:` format from the
  product's schedule-info caption.
- **Parallel container**: identity from the product —
  `SplitIcon` + bgColor `#FEE12B`
  (connection-blocks.tsx:124-125 / tag-dropdown.tsx:164 PARALLEL),
  dark glyph on the light chip (the luminance rule). Anatomy = the docs'
  preview-container-node port (market-desk proportions). Editor labels
  verbatim from the subflow/preview editor:
  `Parallel Type` / `Parallel Each` (use-subflow-editor.ts:39,
  preview-editor.tsx:579) / `Parallel Items` (preview-editor.tsx:640).
  Semantics: collection distributed one item per instance as
  `<parallel.currentItem>`; instances isolated; result order not
  guaranteed — the scrambled finish order is the docs' own sentence,
  drawn. THE CANVAS SHOWS ONE LANE; the fan is runtime animation only.
- **Agent block** ("Classify"): registry `apps/sim/blocks/blocks/agent.ts`
  — name `Agent`, bgColor `var(--brand)` → `BLOCK_COLORS.agent`
  (#33C482, the repo's grounded agent green); subBlock titles `Messages`,
  `Model`. Model `claude-sonnet-4-6` and the `Classify <…>` Messages verb
  are the authored docs example `classify-message`
  (apps/docs/components/workflow-preview/examples.ts) — verbatim. NO tool
  chips: classification is the model reading the ticket text, not a tool
  call (the honesty line — no search, no send). The Messages value is the
  bare reference `<parallel.currentItem>`.
- **Table block** ("Record"): registry `apps/sim/blocks/blocks/table.ts`
  — name `Table`, bgColor `#10B981`, operation label verbatim
  `Upsert Row` (`upsert_row`: tableId + Row Data — write-or-refresh by
  ticket), `Row Data` shown truncated as `{"category": "billing", …}`
  (truncation rule — the full write is simultaneously visible in the
  table row it lands in). Glyph = lucide `Table`.
- **`category` / `urgency` provenance:** both are VALUES the lane writes
  (inside the truncated Row Data), not invented UI — the Agent returns
  them and the Table block records them. The only surface they live on is
  the real table.
- ⟨pending⟩ (off screen): real ticket ids, real run durations, a real
  workspace's next-run timestamp. No OutputBundle/run-record scene in v1.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + parallel + classify lane; the set piece
   composes the canonical rigs (table-over-chain, SchedulePill,
   container, run grammar). Composition is the video's subject.
   Swap cost: n/a.
2. **Lane = Classify (Agent) → Record (Table) inside the container.**
   The Agent has NO tools — classification is the model reading the
   ticket; the write is the only drawn side effect. Swap cost: medium
   (lane geometry).
3. **Queue pre-seeded with subject + body; the run writes category /
   urgency.** The ticket queue exists before the run (the desk's standing
   object); Upsert refreshes by ticket key. subject/body cells stay
   static during the run (they're the input). Swap cost: low (data).
4. **Container named `Triage`.** User-named blocks are product-legal;
   inner references are `<parallel.*>` by definition. Swap cost: trivial.
5. **5 tickets / 5 runtime instances.** Five-row precedent; countable
   lanes. Swap cost: low (constants).
6. **Cell vocabulary** `billing`/`bug`/`account`/`feature` (category),
   `high`/`med`/`low` (urgency). A classification, not a reply. Swap
   cost: trivial (data).
7. **Ghost lanes compact** (header-only Classify→Record pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE
   carries their results. Swap cost: low.
8. **Plain `#1b1b1b` ground, no canvas dots** — the table-over-chain
   precedent (CanvasDots mounted but default-off).

## Where this DEPARTS from market-desk (deliberate)

- **No Polymarket pull block.** market-desk had Schedule → Polymarket →
  Parallel: an external pull confirmed the rows. Here the tickets are
  ALREADY in the Table (a support inbox is a standing queue, not a fetch),
  so the chain is just Schedule → Triage container. One fewer block; the
  "pull" beat becomes the clock firing straight into the container.
- **The Agent gets a CHAT INTERIOR scene (scene 7).** market-desk's gap
  note (case 19): when the Agent block itself is what's taught, exterior
  chip-rings aren't enough — and my Agent has NO tool chips to carry its
  work, so an exterior-only lane would be a dead block. So scene 7 is the
  `ChatPanel` zoom-aside: the ticket as the user message → thinking dots
  → the classification as the assistant answer (`billing · high`), synced
  same-frame to the lane going ok and the row filling. Synchrony carries
  the link; no connector lines.

## Motion language (Phase B contract)

Values live in rows and cells (`ResolvedTag` in the Classify Messages;
cell text DipSwaps in table cells); wires carry light only (`WirePulse`
outer, a local `PathPulse` on the curved inner fan wires). State via
product language (blue live ring, green ok ring, 0.35 dim, ChatPanel for
the agent interior). Fills land as cell dips with the green output tint
pulsing to a 0.35 residue; the accumulating residue across
category/urgency IS the desk filling in. The two `high`-urgency rows keep
a stronger urgency-cell residue — the flag reads as color, not a word you
parse. No sentences on screen, no state words outside table cell VALUES.
Imported tuned vocabulary from `src/motion/timing.ts` (`assembleStagger`,
`cameraEase`, `traverse`, `cellFill`/`cellTint`, `scrambleFinish` +
`finishTimes`, `settleAt`) so the rhythm matches the exemplar.

## Locked scene list (~82s visual minimum)

1. **the-queue** (~8s) — [assemble]
   Table-centered camera. The `tickets` grid assembles: header row
   (subject / body / category / urgency with type icons), five rows
   stagger in — subject + body filled, category/urgency empty. Row 1
   takes a brief product range selection and releases.
   *Beat intent: the inbox is a Sim table — five incoming tickets, their
   subject and body, and two empty columns waiting for triage.*

2. **the-desk-takes-shape** (~11s) — [assemble + camera ease]
   Camera eases out; the table glides to the top (camera move only).
   Below, the workflow assembles in flow order: Schedule (Run frequency
   Hourly / Minute 0) → edge → the Triage container (yellow Split chip,
   inner Start pill) — and inside it, ONE lane: inner wire → Classify
   (Messages `<parallel.currentItem>` / Model claude-sonnet-4-6) →
   Record (Upsert Row / `{"category": "billing", …}`).
   *Beat intent: the desk is one workflow — a clock and a container
   holding a single classify lane: read the ticket, label it, write it
   back.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <tickets.rows>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Beat intent: one reference wires the ticket queue to the parallel —
   every ticket in the table becomes one instance.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot +
   `Every hour · Next: Jun 13, 3:00 PM`. Ring releases; pill stays.
   *Beat intent: deploy once and the desk re-triages the queue every
   hour, attended or not.*

5. **the-fire** (~8s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dips forward
   (3:00 PM → 4:00 PM — fired and re-armed). Pulse crosses the edge; the
   container's live ring comes on, and IN SYNC the five subject+body rows
   light as one product selection range (the queue handed to the run;
   synchrony only). Range releases. Container live — HOLDS through the
   cut.
   *Beat intent: on the hour the clock fires and the whole ticket queue
   heads into the triage container.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container. The
   single lane fans five wide AT RUNTIME: four compact instances separate
   out above/below the followed lane. The Start pill blips once; five
   pulses leave together; five Classify blocks go live at the same
   moment; in the followed lane `<parallel.currentItem>` resolves to
   `[Card declined at checkout]`. HOLDS through the cut.
   *Beat intent: the parallel splits the queue — one classifier per
   ticket, isolated, all starting at once.*

7. **one-classifier** (~13s) — [camera lean-in + chat interior, same run]
   Camera onto the followed lane; the world dims and the `ChatPanel`
   aside opens beside the dimmed Classify block: the ticket arrives as the
   user message → thinking dots → the assistant answers `billing · high`
   — landing the SAME FRAME the Classify block settles ok. Chat closes,
   world undims; pulse → Record goes live; camera eases back out to the
   full frame in time to see the lane close its loop: row 1's category
   dips in `billing`, urgency fills `high` — green tint pulse decaying to
   residue (the high-urgency cell keeps it strong). Reference reverts.
   Other four instances still live. HOLDS.
   *Beat intent: inside one classifier — the ticket goes in, the model
   reads it, two labels come back, and the row records them. The row
   filling IS the classifier finishing.*

8. **the-records** (~10s) — [the money shot]
   Full frame, steady camera. The remaining four instances finish in
   scramble order (parallel result order isn't guaranteed) — each finish
   a triplet: lane settles ok, category + urgency fill, the urgency cell
   lands (`high` on the outage row with a strong residue; `low`/`med`
   elsewhere). The two columns fill row after row, two `high` flags
   burning. Then the fan folds back to ONE lane, the container settles
   ok, and the chain settles green in causal order — Schedule, Triage.
   *Beat intent: the desk records its labels row after row — order not
   guaranteed, every instance independent — and the urgent tickets flag
   themselves.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row triaged, two high flags, the chain
   green, the pill armed for the next hour. Camera eases back ~6% and
   holds for VO.
   *Beat intent: an hour from now it does this again — the inbox is a
   living triage surface, classified and recorded, never a reply.*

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
  - 3→4: same (card gone, ring released).
  - 4→5: armed — pill `Next: Jun 13, 3:00 PM`, CAM_ALL.
  - 5→6: freeze-cut — container live ring ON; pill reads 4:00 PM; range
    released; CAM_ALL.
  - 6→7: freeze-cut — fan = 1, five instances live, followed tag
    resolved, container live, CAM_CONT.
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 1 filled
    (billing / high + residue), tag reverted, four ghosts live, container
    live, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green (Schedule/Triage ok), pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, chat asides, and resolutions revert before
  their scene ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration carries the words (skipped in v1 —
  visual build only).
