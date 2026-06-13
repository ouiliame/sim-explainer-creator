# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten).
Built by porting market-desk's #1 arc onto a new mechanism: a support
inbox that classifies itself. The money shot is the `category` /
`urgency` columns filling row by row as each ticket's parallel instance
finishes — order not guaranteed — while the high-urgency tickets flag
themselves (a strong residue on the `urgency` cell).

**The one idea:** a support-triage desk is four Sim primitives composed —
a **Table** holds the inbox (ticket + subject pre-seeded; category +
urgency EMPTY), a **Schedule** fires periodically, a **Table read**
(`Query Rows`) pulls the open tickets, and a **Parallel** container turns
one lane (an **Agent** that classifies each ticket → a **Table** block
that writes the classification back) into one instance per ticket. The
table IS the desk: category and urgency fill in row by row as the run
completes. It triages and records — it never sends a reply.

**Macro arc (market-desk's loved shape, new mechanism):** the inbox
(known object) → the triage workflow assembles (known grammar) → one
reference wires the ticket pull to the parallel → the schedule arms →
the schedule fires, and the REST OF THE VIDEO is that one run at three
scales: the pull (macro) → the fan (container) → one classifier with its
chat interior open (lane) → pull back for the rest landing in scramble
order → the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless (inbox, assembly, wiring,
arming); scene 9 holds the settled state of the same run.

**Honesty line:** the desk never replies. The agent writes a `category`
and an `urgency`; nothing on screen claims a sent message, a draft, or a
resolution. It is a triage/record workflow.

## Grounding (product truth, re-derived 2026-06-13 from the read-only
checkout `/Users/william/sim/sim-explainer-creator/_reference/sim`)

- **Table grid** = `SimTable` (verbatim app table-grid port, native ×2;
  market-desk derivation). Columns `ticket` / `subject` / `category` /
  `urgency`, 5 rows. Lowercase cell vocabulary (`Billing` / `Bug` /
  `high` / `low` …) — the agent's authored classification output, written
  into the real table cells, not invented UI.
- **Schedule block**: registry `apps/sim/blocks/blocks/schedule.ts` —
  name `Schedule` (line 11), bgColor `#6366F1` (line 21), subBlock titles
  verbatim `Run frequency` (option `Hourly`, line 31) and `Minute`
  (line 55; value `0`). Armed pill = market-desk SchedulePill grammar;
  phrase `Every hour` = cronstrue for `0 * * * *`; `Next:` format
  from the product schedule-info caption.
- **Tickets block** (Table read, named "Tickets"): registry
  `apps/sim/blocks/blocks/table.ts` — name `Table`, bgColor `#10B981`
  (line 185), operation label verbatim `Query Rows` (`query_rows`, the
  registry's default operation, line 193/204). Output `rows`
  (json array, conditioned on `query_rows`, line 651) → the wiring
  reference `<tickets.rows>`. Displayed rows `Operation | Query Rows` and
  `Table | support_inbox` (the `Table` table-selector subBlock, line 210).
- **Parallel container**: identity from
  `apps/sim/app/workspace/.../subflows/parallel/parallel-config.ts` —
  `SplitIcon` (line 1/10), name `Parallel` (line 9), bgColor `#FEE12B`
  (line 11), dark glyph on the light chip (luminance rule). Anatomy =
  market-desk's `DeskContainer` port (docs preview-container-node).
  Editor labels `Parallel Type` / `Parallel Each` / `Parallel Items`
  (subflow editor). Semantics from `apps/docs/.../parallel.mdx`:
  collection distributed one item per instance as `<parallel.currentItem>`
  (line 26/51); instances isolated; result order not guaranteed (the
  scrambled finish order is the docs' own sentence, drawn). THE CANVAS
  SHOWS ONE LANE; the fan is runtime animation only.
- **Agent block** ("Classify"): registry `apps/sim/blocks/blocks/agent.ts`
  — name `Agent` (line 71), bgColor `var(--brand)` → `#33c482`
  (`globals.css:773`; the registry wins over docs — `BLOCK_COLORS.agent`),
  subBlock titles `Messages` (line 88), `Model` (line 129), `Tools`
  (line 315). Model `claude-sonnet-4-6` (registry `defaultValue`,
  line 134). No tool chips — classification is the model's own act, not a
  tool call (this lane teaches the AGENT itself, so the chat interior
  carries the work, not exterior chip rings).
- **Record block** (Table write, named "Record"): registry `table.ts` —
  name `Table`, bgColor `#10B981`, operation label verbatim `Upsert Row`
  (`upsert_row`, line 195), `Row Data (JSON)` (line 242) shown truncated
  as `{"category": "Billing", …}` (the full write is simultaneously
  visible in the table row it lands in). Glyph = lucide `Table`.
- **The ChatPanel interior** (scene 7): the shared `ChatPanel` beside the
  dimmed Classify block — user message (the ticket) → thinking → the
  classification as the assistant's structured answer. Synchrony carries
  the link to the block; no connector lines. This is the harness's
  required agent-anatomy archetype (CLAUDE.md hard rule).
- ⟨pending⟩ (not shown on screen): real ticket ids, real run durations, a
  real next-run timestamp. No run-record (OutputBundle) scene in v1.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + table-read + parallel; the set piece composes
   the canonical rigs (market-desk table-over-chain frame + container +
   run grammar). Composition is the video's subject. Swap cost: n/a.
2. **Lane = Classify (Agent) → Record (Table) inside the container.** No
   tool blocks — classification is the agent's own act; the write is the
   only drawn side effect. Swap cost: medium (lane geometry).
3. **Inbox pre-seeded with ticket + subject; the run writes category /
   urgency.** The inbox exists before the run (the desk's standing
   object). Upsert refreshes by ticket key. ticket/subject cells stay
   static during the run. Swap cost: low (data + flip columns).
4. **Container named `Triage`.** User-named blocks are product-legal;
   inner references are `<parallel.*>` by definition. Swap cost: trivial.
5. **5 tickets / 5 runtime instances.** Five-row precedent; countable
   lanes. Swap cost: low (constants).
6. **Urgency flag = strong residue on `high` rows.** The flag reads as
   color, not a parsed word. Threshold = urgency `high`. Swap cost: trivial.
7. **Ghost lanes compact** (header-only Classify→Record pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE
   carries their results. Swap cost: low.
8. **Plain `#1b1b1b` ground, no canvas dots** — table-over-chain
   precedent (CanvasDots default-off).

## Motion language (Phase B contract)

Values live in rows and cells (`<parallel.currentItem>` `ResolvedTag` in
Classify's Messages; cell text dips in table cells; the agent's answer in
the ChatPanel). Wires carry light only (`WirePulse` outer, `PathPulse` on
curved inner fan wires). State via product language (blue live ring,
green ok ring, 0.35 dim, blue editing ring). Fills land as cell dips with
the green output tint pulsing to a 0.35 residue; the accumulating residue
across category/urgency IS the desk lighting up. The `high` rows keep a
full-strength urgency-cell residue — the flag reads as color. No
sentences on screen, no state words outside table cell VALUES. All beats
import the tuned vocabulary from `src/motion/timing.ts`.

## Locked scene list (~81s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera (`CAM_TABLE`). The `support_inbox` grid
   assembles: header row (ticket/subject/category/urgency with type
   icons), five rows stagger in — ticket + subject filled,
   category/urgency empty. Row 1 takes a brief product range selection
   and releases.
   *Beat intent: the inbox is a Sim table — five open tickets, their
   subjects, and two empty columns waiting for the desk.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out (`CAM_TABLE`→`CAM_ALL`); the table glides up. Below,
   the workflow assembles in flow order: Schedule (Run frequency Hourly /
   Minute 0) → edge → Tickets (Query Rows / Table support_inbox) → edge →
   the Triage container (yellow Split chip, inner Start pill) — and inside
   it, ONE lane: inner wire → Classify (Messages `<parallel.currentItem>`
   / Model claude-sonnet-4-6) → Record (Upsert Row /
   `{"category": "Billing", …}`).
   *Beat intent: the desk is one workflow — a clock, a ticket pull, and a
   container holding a single classifier lane: read, classify, write
   back.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card
   (`DeskConfigCard`): header (Split chip + Triage), `Parallel Type |
   Parallel Each`, `Parallel Items | <tickets.rows>` — the tag glows.
   Card leaves, ring releases, world undims.
   *Beat intent: one reference wires the ticket pull to the desk — one
   instance per ticket that comes back.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot + `Every 15 min
   · Next: Jun 13, 3:00 PM`. Ring releases; pill stays.
   *Beat intent: arm it once and the desk re-triages the inbox on every
   tick, attended or not.*

5. **the-pull** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dip-swaps forward
   (3:00 PM → 4:00 PM — fired and re-armed). Pulse crosses edge 1; Tickets
   goes live and IN SYNC the five ticket+subject rows light as one
   product selection range (the read confirming the inbox; synchrony
   only). Range releases as the pulse crosses edge 2; the container's live
   ring comes on — HOLDS through the cut.
   *Beat intent: on the hour the clock fires, the Table read pulls the
   five open tickets, and the whole batch heads into the desk.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container
   (`CAM_CONT`). The single lane fans five wide AT RUNTIME: four compact
   instances separate above/below the followed lane. The Start pill blips
   once; five pulses leave together; five Classify blocks go live at the
   same moment; in the followed lane `<parallel.currentItem>` resolves to
   `[#4914 · Refund not received]`. HOLDS through the cut.
   *Beat intent: the parallel splits the batch — one classifier per
   ticket, isolated, all starting at once.*

7. **inside-the-classifier** (~13s) — [camera lean-in + ChatPanel interior]
   Camera onto the followed lane (`CAM_LANE`); the rest of the world dims.
   The `ChatPanel` rises beside the dimmed Classify block: the ticket as
   the user message → thinking dots → the classification as the
   assistant's answer (`category: Billing`, `urgency: high`), synced
   same-frame to the Classify block flipping ok. Pulse → Record goes live;
   camera eases back out in time to see the lane close its loop: row 1's
   category dips in `Billing`, urgency `high` — green tint pulse decaying
   to residue (the urgency cell keeps it strong). Lane settles ok; chat
   fades; tag reverts. Other four instances still live. HOLDS.
   *Beat intent: one classifier end to end — the ticket goes in, the model
   reads it and decides a category and an urgency, and the Table block
   writes that decision back. The row filling IS the classifier finishing.*

8. **the-record** (~10s) — [the money shot]
   Full frame, steady camera (`CAM_ALL`). The remaining instances finish
   in scramble order — each finish a triplet: lane settles ok, category +
   urgency fill, the `high` rows land with a strong residue. The two
   columns become a filled inbox with the high-urgency tickets burning.
   Then the fan folds back to ONE lane, the container settles ok, and the
   chain settles green in causal order — Schedule, Tickets, Triage.
   *Beat intent: the desk records its classifications row after row —
   order not guaranteed, every instance independent — and the urgent
   tickets flag themselves.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row classified, the high-urgency flags
   burning, the chain green, the pill armed for the next hour. Camera
   eases back ~6% (`CAM_OUT`) and holds.
   *Beat intent: an hour from now it does this again — the inbox
   is a self-triaging surface that classifies and records, never replies.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the `support_inbox`
  SimTable (top), the chain Schedule → Tickets → Triage container
  (bottom), ONE lane (+ four runtime ghosts) inside, the pill above
  Schedule. Scenes render one `<Stage/>` (scenes/_rig.tsx) and differ
  ONLY in state props and camera. Nothing relayouts, ever.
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
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 0 filled
    (Billing / high + residue), chat gone, tag reverted, four ghosts live,
    container live, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green (Schedule/Tickets/Triage ok), pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, chat, and resolutions revert before their
  scene ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration skipped for this build (visual test).
