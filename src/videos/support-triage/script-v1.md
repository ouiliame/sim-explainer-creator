# The Support Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video). Mechanism ported from
market-desk (#1 build) beat-for-beat onto a new topic: a support-inbox
triage desk that classifies and records, it does not reply. Same 4-layer
architecture (layout/data/_rig/scenes), same one-set-piece discipline,
same run economy — one scheduled run seen at three scales.

**The one idea:** a support-triage desk is four Sim primitives composed —
a Table holds the inbox (incoming tickets), a Schedule fires periodically,
a Table block reads the open tickets (`Query Rows`), and a Parallel
container turns one classify lane (an Agent that reads each ticket and
decides its category + urgency, then a Table block that writes the
classification back) into one instance per ticket. The table IS the desk:
`category` and `urgency` fill row by row as each ticket is classified. It
triages and records — no reply is ever sent.

**Macro arc (market-desk's loved shape, new mechanism):** the inbox
(known object) → the triage workflow assembles → one reference wires the
ticket batch to the desk → deploy arms the clock → the schedule fires, and
the REST OF THE VIDEO is that one run at three scales: the read (macro) →
the fan (container) → one classifier with its chat interior (lane) → then
the pull-back for the classifications landing, and the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
freeze-cuts. Scenes 1–4 are runless (assembly); scene 9 holds the settled
state of the same run.

**Honesty line:** the desk never replies. The agent writes a `category`
and an `urgency` only; no Reply/Gmail/Slack block exists in the lane; the
only side effect drawn is the Table write. Nothing on screen sends a
message.

**The agent-anatomy beat (the addition over market-desk):** classification
is the platform's confusing primitive and IS the lesson here, so scene 7
opens the `ChatPanel` interior beside the dimmed Classify block (the
ticket as the user message → thinking dots → tool-less reasoning →
the structured `{category, urgency}` as the assistant answer), synced
same-frame to the lane settling. Synchrony carries the link; no connector
lines. (market-desk ran its agent exterior-only because parallelism was
its lesson; here the agent's decision is the lesson — teardown's documented
gap, closed.)

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`
@ `79d98b395de013068af77822f3a6e251d9ee17bc`)

- **Inbox table** = `SimTable` (verbatim app table-grid port, native ×2;
  module-2 derivation). Columns `ticket` / `customer` / `category` /
  `urgency`, 5 rows — `ticket` + `customer` pre-seeded; `category` +
  `urgency` EMPTY until the run writes them. Authored demo content in
  `data.ts`. Lowercase cell vocabulary (`billing` / `high`).
- **Schedule block**: registry `schedule.ts` — name `Schedule`, bgColor
  `#6366F1`, subBlock titles verbatim `Run frequency` (option label
  `Hourly`, line 31) and `Minute` (hourly-mode short-input, line 55; value
  `0`). Armed pill = the schedules grammar; phrase `Every hour` =
  cronstrue for `0 * * * *`; `Next:` format from the schedule-info caption.
- **Read-tickets block** ("Read Inbox"): registry `table.ts` — name
  `Table`, bgColor `#10B981`, operation label verbatim `Query Rows`
  (`query_rows`, line 193). Displayed rows `Operation | Query Rows` and
  `Table | tickets`. `query_rows` produces the row collection → the wiring
  reference `<tickets.rows>` feeds Parallel Items. (Mirrors market-desk's
  Polymarket-produces-the-collection move with a real Table read.)
- **Parallel container** ("Triage"): identity from
  `parallel-config.ts` — SplitIcon, bgColor `#FEE12B`, dark glyph on the
  light chip (the product's luminance rule). Editor labels verbatim:
  `Parallel Type` / `Parallel Each` (collection, use-subflow-editor.ts:39)
  / `Parallel Items` (subflow-editor.tsx:158). Semantics from parallel.mdx:
  collection distributed one item per instance as `<parallel.currentItem>`;
  instances isolated; result order not guaranteed — the scrambled finish
  is the docs' own sentence, drawn. THE CANVAS SHOWS ONE LANE; the fan is
  runtime animation only.
- **Agent block** ("Classify"): registry `agent.ts` — bgColor `var(--brand)`
  → ported as `BLOCK_COLORS.agent` (#33C482, the harness's static port,
  consistent with the docs' authored CLASSIFY_WORKFLOW). subBlock titles
  `Model`, `Messages`. Model `claude-sonnet-4-6` (docs' authored
  CLASSIFY_WORKFLOW value, verbatim). Messages = `Classify
  <parallel.currentItem>` (the docs example is `Classify <start.input>`;
  swapped to the parallel item, which is what feeds an instance). NO tool
  chips — classification is pure agent reasoning, no external tool (the
  honest difference from market-desk's research agent).
- **Write-back block** ("Update Inbox"): registry `table.ts` — name
  `Table`, bgColor `#10B981`, operation label verbatim `Upsert Row`
  (`upsert_row`, line 195: write-or-refresh by ticket key). `Row Data
  (JSON)` (line 242) shown truncated as `{"category": "billing", …}` —
  the full write is simultaneously visible in the table row it lands in.
  Glyph = lucide Table (module-2 port).
- **Authored-example provenance:** the docs' `CLASSIFY_WORKFLOW`
  (examples.ts:8) is literally "takes an incoming customer message,
  classifies its category and urgency, and returns the result" — this is
  the canonical demo for exactly this topic; category/urgency vocabulary
  and the Agent's Messages line are ported from it.
- ⟨pending⟩ (not shown): real ticket ids, real run durations, a real
  workspace's next-run timestamp. No OutputBundle scene in v1.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + table-read + parallel; the set piece composes
   the canonical rigs (table-over-chain, schedule pill, container, run
   grammar). Composition is the video's subject. Swap cost: n/a.
2. **Lane = Classify (Agent) → Update Inbox (Table upsert) inside the
   container.** No reply block — the honesty line. Swap cost: medium
   (lane geometry).
3. **Inbox pre-seeded with ticket + customer; the run writes category +
   urgency.** The inbox exists before the run (the desk's standing object).
   Upsert refreshes by ticket key. ticket/customer cells stay static
   during the run. Swap cost: low (data + flip columns).
4. **Container named `Triage`.** User-named blocks are product-legal;
   inner references are `<parallel.*>` by definition. Swap cost: trivial.
5. **5 tickets / 5 runtime instances.** Countable lanes; module-2's
   five-row precedent. Swap cost: low (constants).
6. **Agent shown with the ChatPanel interior in scene 7** (the agent's
   decision is the lesson). No tool chips — pure reasoning to a structured
   answer. Swap cost: medium (scene 7 is the only chat scene).
7. **Ghost lanes compact** (header-only Classify→Update pairs) when the
   runtime fan is open — state rings carry their progress; the TABLE
   carries their results. Swap cost: low.
8. **Plain `#1b1b1b` ground, no canvas dots** (table-over-chain precedent).

## Motion language

Values live in rows and cells (`ResolvedTag` in the Classify Messages;
cell text dips in table cells); wires carry light only (`WirePulse` outer,
a local `PathPulse` on the curved inner fan wires). State via product
language (blue live ring, green ok ring, 0.35 dim, no tool chips here).
Fills land as cell dips with the green output tint pulsing to a 0.35
residue; the accumulating residue across category/urgency IS the desk
lighting up. The two `high`-urgency rows keep a full-strength urgency-cell
residue — the flag reads as color, not a word. No sentences on screen.

## Locked scene list (~84s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera. The `tickets` grid assembles: header row
   (ticket/customer/category/urgency with type icons), five rows stagger
   in — ticket + customer filled, category/urgency empty. Row 1 takes a
   brief product range selection and releases.
   *Intent: the inbox is a Sim table — five incoming tickets, who sent
   them, and two empty columns waiting for the desk.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out; the table glides to the top. Below, the workflow
   assembles in flow order: Schedule (Run frequency Hourly / Minute 0) →
   edge → Read Inbox (Query Rows / Table tickets) → edge → the Triage
   container (yellow Split chip, inner Start pill) — and inside it, ONE
   lane: inner wire → Classify (Model claude-sonnet-4-6 / Messages
   `Classify <parallel.currentItem>`) → Update Inbox (Upsert Row /
   `{"category": "billing", …}`).
   *Intent: the desk is one workflow — a clock, a table read, and a
   container holding a single classify lane: read, decide, write it back.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <tickets.rows>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Intent: one reference wires the ticket read to the desk — one
   instance per open ticket.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot + `Every hour ·
   Next: Jun 13, 3:00 PM`. Ring releases; pill stays.
   *Intent: deploy once and the desk re-triages the inbox every hour.*

5. **the-read** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dips forward
   (3:00 → 4:00 PM). Pulse crosses edge 1; Read Inbox goes live and IN
   SYNC the five ticket+customer rows light as one product selection range
   (the read confirming the inbox; synchrony only). Range releases as the
   pulse crosses edge 2; the container's live ring comes on — HOLDS
   through the cut.
   *Intent: on the hour the clock fires, the Table block reads the open
   tickets, and the whole batch heads into the desk.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container. The
   single lane fans five wide AT RUNTIME: four compact instances separate
   above/below the followed lane. The Start pill blips once; five pulses
   leave together; five Classify blocks go live at the same moment; in the
   followed lane `<parallel.currentItem>` resolves to
   `[#4815 · login broken]`. HOLDS through the cut.
   *Intent: the parallel splits the batch — one classifier per ticket,
   isolated, all starting at once.*

7. **one-classifier** (~14s) — [camera lean-in + ChatPanel interior, same run]
   Camera onto the followed lane; the Classify block takes the blue ring
   and the world dims. The `ChatPanel` interior opens beside it: the
   ticket arrives as the user message (`<parallel.currentItem>` resolving
   to the ticket text), thinking dots, then the assistant answers with the
   structured `{ "category": "billing", "urgency": "high" }` — landing the
   SAME FRAME the Classify ring settles ok (synchrony = the link, no
   connector). Chat recedes, world undims; pulse → Update Inbox goes live;
   camera eases back out in time to see the lane close its loop: row 1's
   category dips in `billing`, urgency `high` — green tint pulse decaying
   to residue (urgency cell keeps it strong). Lane settles ok; tag
   reverts. Other four instances still live. HOLDS.
   *Intent: one classifier end to end — read the ticket, decide category
   and urgency, write it back. What the agent does inside is the structured
   classification; the row filling IS the classifier finishing.*

8. **the-classifications** (~10s) — [the money shot]
   Full frame, steady camera. The remaining instances finish in scramble
   order — each finish a pair: lane settles ok, category + urgency fill
   (`high` on the two urgent rows with a strong residue; lower urgencies
   quiet). The urgency column becomes a filled board with two flags
   burning. Then the fan folds back to ONE lane, the container settles ok,
   and the chain settles green in causal order — Schedule, Read Inbox,
   Triage.
   *Intent: the desk classifies ticket after ticket — order not
   guaranteed, every instance independent — and the urgent tickets flag
   themselves.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row classified, two urgency flags, the
   chain green, the pill armed. Camera eases back ~6% and holds.
   *Intent: an hour from now it does this again — the inbox is a living
   triage surface; it sorts and records, it doesn't reply.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the `tickets` SimTable
  (top), the chain Schedule → Read Inbox → Triage container (bottom), ONE
  lane (+ four runtime ghosts) inside, the pill above Schedule. Scenes
  render one `<Stage/>` and differ ONLY in state props and camera.
- Fan exists only between scene 6's fan-out and scene 8's fold; at every
  boundary inside that span fan = 1 exactly. Outside it the canvas shows
  exactly ONE inner lane.
- Per boundary (exit == enter, pixel-verified):
  - 1→2: table assembled, no selection, CAM_TABLE.
  - 2→3: chain assembled idle, CAM_ALL.
  - 3→4: same (card gone, ring released).
  - 4→5: armed — pill `Next: Jun 13, 3:00 PM`, CAM_ALL.
  - 5→6: freeze-cut — container live ring ON; pill reads 4:00 PM; range
    released; CAM_ALL.
  - 6→7: freeze-cut — fan = 1, five instances live, followed tag
    resolved, container live, CAM_CONT.
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 0 filled
    (billing / high + residue), chat gone, tag reverted, four ghosts live,
    container live, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green, pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, the chat, and resolutions revert before
  their scene ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on screen; narration is out of scope for this build.
