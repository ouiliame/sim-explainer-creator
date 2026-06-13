# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten). Visual
build only (narration skipped per the cold-start mandate). Phase delivers the
locked scene list + the static set piece + the nine motion scenes; every
on-screen value is grounded in `_reference/sim` or marked ⟨pending⟩ and kept
off screen.

**The one idea:** a support-inbox triage desk is four Sim primitives composed —
a Table holds the incoming tickets (subject + sender, category/urgency EMPTY),
a Schedule fires periodically, a Table `Query Rows` block pulls the open
tickets, and a Parallel container turns one classifier lane (an Agent that
reads the ticket and decides category + urgency, then a Table block that writes
the classification back) into one instance per ticket. The table IS the desk:
category and urgency fill in row by row as the run completes. It classifies and
records — it never sends a reply.

**Macro arc (market-desk's loved shape, new mechanism):** the inbox (known
object) → the triage workflow assembles (known grammar) → one reference wires
the ticket pull to the classifiers → deploy arms the clock → the schedule
fires, and the REST OF THE VIDEO is that one run at three scales: the pull
(macro), the fan (container), one classifier — shown INSIDE the Agent via the
ChatPanel — then the pull-back for the rows landing, and the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through three
freeze-cuts. Scenes 1–4 are runless; scene 9 holds the settled state of the
same run.

**Honesty line:** the desk never replies. The agent writes a `category` and an
`urgency` only; there is no send/email/reply field anywhere. The classifier
needs no external tools — classification is pure-LLM — so the Agent carries NO
tool chips, and its work is shown through the chat interior, not chip rings.

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`)

- **Tickets table** = `SimTable` (verbatim app table-grid port, native ×2;
  same derivation as market-desk: 37px row pitch incl. border, 36px header).
  Columns `ticket / from / category / urgency`, 5 rows — `ticket` + `from`
  pre-seeded, `category` + `urgency` EMPTY until the run writes them. Cell
  vocabulary is lowercase (`billing`, `high`, `—`) following the docs-verbatim
  lowercase status style. Authored content in `demo-corpus/README.md`.
- **Schedule block**: registry `apps/sim/blocks/blocks/schedule.ts` — name
  Schedule, bgColor `#6366F1`, subBlock titles verbatim `Run frequency`
  (option `Hourly`, line 31) and `Minute` (line 55; value `0`). Armed pill =
  market-desk's SchedulePill grammar; phrase `Every hour` from cronstrue for
  `0 * * * *`; `Next:` format from the product's schedule-info caption
  (`scheduled-tasks.tsx`).
- **Query Tickets block** (Table read): registry
  `apps/sim/blocks/blocks/table.ts` — name Table, bgColor `#10B981`, operation
  label verbatim `Query Rows` (`query_rows`, line 591/149). Output `rows`
  (array, outputs block line 651, condition `query_rows`) → the wiring
  reference `<querytickets.rows>`. Glyph = lucide Table (block-icons.tsx port,
  same as market-desk's TableGlyphW). Displayed rows `Operation | Query Rows`
  and `Table | tickets`.
- **Parallel container** (`Triage`): identity from
  `apps/sim/app/workspace/.../subflows/parallel/parallel-config.ts` — SplitIcon,
  bgColor `#FEE12B` (also `subflow-node.tsx:116`), dark glyph on the light chip
  (the product's luminance rule). Editor labels verbatim from
  `subflow-editor.tsx` / `use-subflow-editor.ts`: `Parallel Type` /
  `Parallel Each` / `Parallel Items`. Semantics from
  `apps/docs/content/docs/en/workflows/blocks/parallel.mdx`: collection
  distributed one item per instance as `<parallel.currentItem>` (line 26/51);
  result order not guaranteed (the scrambled finish order is the docs' own
  sentence, drawn). THE CANVAS SHOWS ONE LANE; the fan is runtime animation
  only (case-17 rule 4).
- **Classifier Agent**: registry `apps/sim/blocks/blocks/agent.ts` — name
  Agent (user-renamed `Classifier`), bgColor `var(--brand-agent)` = `#701ffc`
  dark (`globals.css:384` — the current product token; NOT the stale docs green
  `#33C482` that `BLOCK_COLORS.agent` still carries — CLAUDE.md known-drift
  note). subBlock titles `Messages`, `Model` (line 88/129). Model
  `claude-sonnet-4-6` (registry default, line 133). NO Tools row — classifying
  is pure-LLM, no integration needed. Messages value = the resolved
  `<parallel.currentItem>` (the ticket).
- **Record block** (`Record`, Table write): registry `table.ts` — name Table,
  bgColor `#10B981`, operation label verbatim `Upsert Row` (`upsert_row`, line
  195) — write-or-refresh by ticket key. `Row Data (JSON)` shown truncated as
  `{"category": "billing", …}` (the full write is simultaneously visible in the
  table row it lands in). Glyph = lucide Table.
- **The agent interior (ChatPanel)**: promoted `ChatPanel` component
  (apps/sim/app/chat/components/message styling). The classify beat shows the
  chat beside the dimmed Classifier block: the ticket as the user message →
  thinking dots → the assistant's answer (`category: billing · urgency: high`).
  No tool-call rows — the classifier calls no tools. Synchrony carries the
  link; no connector lines.
- ⟨pending⟩ (not shown): a real workspace's next-run timestamp, real ticket
  ids, real run durations. No OutputBundle/run-record scene in v1.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example draws
   table + schedule + table-read + parallel + agent; the set piece composes the
   market-desk rig (table-over-chain frame, schedule pill, container, run
   grammar) with the agent interior added. Composition is the subject. Cost: n/a.
2. **Lane = Classifier (Agent) → Record (Table upsert) inside the container.**
   The agent has no tools (pure-LLM classification); the write is the only drawn
   side effect. Cost: medium (lane geometry).
3. **Table pre-seeded with ticket + from; the run writes category / urgency.**
   The inbox exists before the run (the desk's standing object); Upsert
   refreshes by ticket key. Cost: low (data + flip columns).
4. **Chain is Schedule → Query Tickets → Triage** (3 outer blocks, same shape
   as market-desk's Schedule → Polymarket → Desk). The Query Tickets block
   reads the table the run will write back to — honest pull. Cost: medium.
5. **5 tickets / 5 runtime instances.** Countable lanes; market-desk's five-row
   precedent. Cost: low (constants).
6. **Vocabulary** — categories `billing` / `bug` / `account` / `feature`;
   urgency `high` / `med` / `low`. A classification record, not a routing
   action (the honesty line). Cost: trivial.
7. **Ghost lanes compact** (header-only Classifier→Record pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE carries
   their results. Cost: low.
8. **Plain `#1b1b1b` ground, no canvas dots** — market-desk precedent.

## Motion language

Values live in rows and cells (`ResolvedTag` in the Classifier's Messages; cell
text dips in table cells); wires carry light only (`WirePulse` outer, curved
`PathPulse` on inner fan wires); state via product language (blue live ring,
green ok ring, 0.35 dim, the agent interior for the classify decision). Fills
land as cell dips with the green output tint pulsing to a 0.35 residue; the
`urgency = high` cells keep a full-strength residue — the priority reads as
color, not a word to parse. No sentences on screen, no state words outside table
cell VALUES.

## Locked scene list (~80s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera. The `tickets` grid assembles: header row
   (ticket/from/category/urgency with type icons), five rows stagger in —
   ticket + from filled, category/urgency empty. Row 1 takes a brief product
   range selection and releases.
   *Beat: the inbox is a Sim table — five open tickets, who they're from, and
   two empty columns waiting for the desk.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out; the table glides to the top. Below, the workflow assembles
   in flow order: Schedule (Run frequency Hourly / Minute 0) → edge → Query
   Tickets (Query Rows / Table tickets) → edge → the Triage container (yellow
   Split chip, inner Start pill) — and inside it ONE lane: inner wire →
   Classifier (Messages `<parallel.currentItem>` / Model claude-sonnet-4-6) →
   Record (Upsert Row / `{"category": …}`).
   *Beat: the desk is one workflow — a clock, a ticket pull, and a container
   holding one classifier lane: read, decide, write it back.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card: header
   (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <querytickets.rows>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Beat: one reference wires the ticket pull to the classifiers — whatever
   tickets come back, the parallel classifies each one.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot +
   `Every hour · Next: Jun 13, 3:00 PM`. Ring releases; pill stays.
   *Beat: deploy once and the desk triages the inbox every hour, attended or
   not.*

5. **the-pull** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dips forward (3:00 PM →
   4:00 PM). Pulse crosses edge 1; Query Tickets goes live and IN SYNC the five
   ticket+from rows light as one product selection range (the read confirming
   the inbox; synchrony only). Range releases as the pulse crosses edge 2; the
   container's live ring comes on — HOLDS through the cut.
   *Beat: on the hour the clock fires, the Table block queries the open tickets,
   and the whole batch heads into triage.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container. The single
   lane fans five wide AT RUNTIME. The Start pill blips once; five pulses leave
   together; five Classifiers go live at the same moment; in the followed lane
   `<parallel.currentItem>` resolves to `[Refund didn't arrive]`. HOLDS.
   *Beat: the parallel splits the batch — one classifier per ticket, isolated,
   all starting at once.*

7. **one-classifier** (~13s) — [camera lean-in + agent interior, same run]
   Camera onto the followed lane; the Classifier takes the blue live ring and
   the world dims while a ChatPanel rises beside it (the agent-anatomy beat —
   the platform's most confusing primitive shown from the inside). User message
   = the ticket; thinking dots; assistant answer = `category: billing ·
   urgency: high`. As the answer lands the panel leaves, the agent settles ok,
   a pulse runs into Record (live), and the camera eases back out to see the
   lane close its loop: row 1's category dips in `billing`, urgency `high` —
   green tint pulse decaying to residue (urgency cell keeps it strong). Other
   four instances still live. HOLDS.
   *Beat: one classifier end to end — read the ticket inside the agent, decide
   category and urgency, write the record. The row filling IS the classifier
   finishing.*

8. **the-records** (~10s) — [the money shot]
   Full frame, steady camera. The remaining instances finish in scramble order
   — each finish a triplet: lane settles ok, category + urgency fill, the
   urgency cell lands (`high` with a strong residue on the two urgent tickets;
   the others quiet). The columns become a filled board with two priority cells
   burning. Then the fan folds back to ONE lane, the container settles ok, and
   the chain settles green in causal order — Schedule, Query Tickets, Triage.
   *Beat: the desk lands its classifications row after row — order not
   guaranteed, every instance independent — and the urgent tickets flag
   themselves.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row classified, two urgency flags, the chain
   green, the pill armed for the next hour. Camera eases back ~6% and holds.
   *Beat: an hour from now it does this again — the inbox is a self-triaging
   surface, classified and recorded, no replies sent.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the `tickets` SimTable (top),
  the chain Schedule → Query Tickets → Triage container (bottom), ONE lane (+
  four runtime ghosts) inside, the pill above Schedule. Scenes render one
  `<Stage/>` (scenes/_rig.tsx) and differ ONLY in state props and camera.
  Nothing relayouts, ever.
- Fan exists only between scene 6's fan-out and scene 8's fold; at every
  boundary inside that span fan = 1 exactly. Outside it the canvas shows exactly
  ONE inner lane.
- Per boundary (exit == enter, pixel-verified):
  - 1→2: table assembled, selection released, CAM_TABLE.
  - 2→3: chain assembled idle, CAM_ALL.
  - 3→4: same (card gone, ring released).
  - 4→5: armed — pill `Next: Jun 13, 3:00 PM`, CAM_ALL.
  - 5→6: freeze-cut — container live ring ON; pill reads 4:00 PM; range
    released; CAM_ALL.
  - 6→7: freeze-cut — fan = 1, five instances live, followed tag resolved,
    container live, CAM_CONT.
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 0 filled (billing / high +
    residue), tag reverted, ChatPanel gone, four ghosts live, container live,
    CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue, chain
    green, pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All selections,
  editing rings, resolutions, and the ChatPanel revert before their scene ends
  except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration skipped for this build.
