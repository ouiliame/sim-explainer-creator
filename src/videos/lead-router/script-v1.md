# The Lead Router (v1) — lead-router

Registered as `lead-router-v1` (new video, nothing overwritten).

**The one idea:** a lead router is four Sim primitives composed — a Start
trigger receives an inbound lead, an Agent classifies it `hot / warm / cold`,
a Condition forks three branches on `<agent.tier>`, and each branch ends in a
Table block (`Insert Row`) that files the lead into a different table
(`hot-leads` / `warm-leads` / `cold-leads`). It classifies and files; it does
not send messages. **The lesson is the fork: a workflow doesn't have to be a
straight line — a Condition picks exactly ONE branch per run, and the others
don't run.**

**Macro arc (market-desk's loved shape, branch mechanism):** the chain (known
grammar) → the fork is read (the Condition's three branches + their tables
assemble) → ONE run threads a HOT lead down ONE branch at three scales (the
classify, the branch match, the file) — the unmatched branches stay dark — then
a SECOND, contrasting run sends a COLD lead down a DIFFERENT branch, proving the
selection. Bookend at rest.

**Run count: 2 (justified).** Unlike market-desk (1 run), the one idea here —
*branch selection* — is legible only by contrast: one run shows a hot lead
taking the hot branch while two branches stay dark; the second run shows a cold
lead taking a different branch. Two runs is the minimum that teaches "a
different branch each time, the others don't run." Each run is a single
left-to-right traversal; no fan, no parallelism.

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`
@ `79d98b3`; block registry wins over docs on conflicts)

- **Start block**: `start_trigger.ts` — name `Start`, bgColor `#34B5FF`
  (registry; the docs' preview uses `#2FB3FF`, registry wins). StartGlyphW
  (component port). Input-format row `Input | Lead` (docs CONDITION_ROUTE uses
  `Input | Ticket`; ours is a Lead). `hideTargetHandle` (it's the entry).
- **Agent block**: `agent.ts` — name `Agent`, bgColor `var(--brand)` = `#33C482`
  (`BLOCK_COLORS.agent`; the dark `--brand-agent` #701ffc note in CLAUDE.md is
  the chip-on-canvas brand, but the docs' authored examples and the component
  library render Agent green #33C482 — we match the component library, the
  paved road). Rows `Model | claude-sonnet-4-6` and `Messages | Classify
  <start.input>` — verbatim from `CLASSIFY_WORKFLOW`. `<start.input>` resolves
  to the inbound lead at run time (`ResolvedTag`).
- **Condition block**: `condition.ts` — name `Condition`, bgColor `#FF752F`,
  ConditionGlyphW (`ConditionalIcon` port). subBlock `conditions`
  (condition-input): JS expressions over `<block.output>` refs. Branch rows
  `If` / `else if` / `else` (the docs draw `If`/`else`; the registry's
  condition-input allows N rows, so a 3-way `If / else if / else` is
  product-legal). Branch values `<agent.tier> === 'hot'` / `=== 'warm'` / the
  trailing `else` renders `-` (docs: empty branch value → `-`). Each branch has
  its OWN source handle (`SimBlock` branch anatomy; docs preview-block-node);
  the header source handle is suppressed when branches exist.
- **Table block** (×3): `table.ts` — name `Table`, bgColor `#10B981`, operation
  label verbatim `Insert Row` (`insert_row`). Row `Table | hot-leads` etc.
  (tableSelector, title `Table`). Glyph = DatabaseGlyphW (the component's
  table/db port). `hideSourceHandle` (the branch terminates here).
- **Destination surface**: `SimTable` (verbatim app table-grid port, native ×2;
  module-2 derivation). Columns `lead` / `score`, pre-seeded with 4 rows; the
  run appends row 5. ONE surface; its caption (the table name) swaps between
  runs. A row appends ONLY when that branch's Table block runs (Sim is not
  realtime: a table changes only on a write).
- ⟨pending⟩ (off screen): the real classifier's full system prompt, real lead
  payloads, real table IDs / run timestamps. No OutputBundle scene (no real run
  artifact) — the file lands in the table surface, the real downstream.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single docs source draws the full router.** The
   docs' CONDITION_ROUTE draws Start → Condition → 2 agents; we extend it to
   Agent-classify-first + a 3-way fork to 3 Table writes. Swap cost: n/a.
2. **2 runs (hot then cold) to teach selection by contrast.** Swap cost: medium
   (the second run is its own scene; dropping it loses the lesson).
3. **3-way branch `If / else if / else` on `<agent.tier>`.** A 2-way If/else
   would match the docs exactly but can't show "hot / warm / cold." Swap cost:
   low (BRANCHES constant + one branch row).
4. **One destination surface, caption swaps per run** (not 3 surfaces on
   canvas). Keeps the frame balanced and avoids 3 tables overflowing; the three
   *Table blocks* still name all three tables on canvas. Swap cost: low.
5. **Warm branch never runs in this video.** Hot (run 1) and cold (run 2) are
   shown; warm stays as the un-taken middle branch — which is itself part of the
   lesson ("the others don't run"). Swap cost: trivial (RUNS constant).
6. **Plain `#1b1b1b` ground, no canvas dots** (series default-off).

## Locked scene list (~70s visual minimum)

1. **the-chain** (~9s) — [assemble]
   CAM_CHAIN. The chain assembles in flow order: Start (`Input | Lead`) → edge
   → Agent (`Model` / `Messages: Classify <start.input>`) → edge → Condition
   (header only at first, then its three branch rows grow in: `If` / `else if` /
   `else`, each value `<agent.tier> === '…'`). Each branch's source handle
   appears on the right.
   *Beat intent: the router is one chain — receive a lead, classify it, and a
   Condition with three ways out.*

2. **the-fork** (~9s) — [assemble, fork-framed]
   Camera eases CAM_CHAIN → CAM_ALL. The three branch edges draw on, one per
   branch, fanning to three Table blocks (`Insert Row` into hot-leads /
   warm-leads / cold-leads) that grow in. The destination surface appears,
   empty-but-seeded, captioned by the first table. HOLDS on the full router.
   *Beat intent: each branch goes its own way — three Table blocks, three
   tables. Nothing has run yet.*

3. **classify** (~9s) — [run, scale 1: the classify]
   Camera leans to the chain. A lead arrives at Start (pulse Start→Agent); the
   Agent goes live, then ok; its `Messages` reference resolves `<start.input>`
   to the hot lead, and the classification surfaces — `<agent.tier>` resolves to
   `"hot"` in the branch values. Pulse Agent→Condition; the Condition goes live.
   HOLDS (Condition live, classified) through the cut.
   *Beat intent: the agent reads the lead and labels it — one of three tiers.
   That label is what the Condition will test.*

4. **the-branch** (~10s) — [freeze-cut, scale 2: selection — THE money beat]
   Opens inside the held live Condition. The three branches are CHECKED top to
   bottom: `If hot` glows, MATCHES (green) — its source handle lights, its edge
   heats, a pulse crosses to the hot Table block, which runs. The two unmatched
   branches (`else if warm`, `else`) DIM to 0.35; their edges and Table blocks
   stay dark (no pulse, no ring). HOLDS: hot path live, two branches dark.
   *Beat intent: the Condition tests the branches in order and takes the FIRST
   that matches — exactly one. The other two don't run.*

5. **the-file** (~10s) — [freeze-cut, scale 3: the write]
   Camera onto the hot branch's Table block + the destination surface (caption
   `hot-leads`). The Table block runs → ok; a row appends to `hot-leads`:
   `Hyperion AI | hot` dips in with a green tint pulse decaying to a residue.
   Camera eases back to CAM_ALL. The hot path settles green; the two dark
   branches hold. HOLDS on the filed lead.
   *Beat intent: the hot branch's Table block files the lead into `hot-leads` —
   and only that table changes.*

6. **a-different-lead** (~11s) — [second run — the contrast that proves it]
   CAM_ALL, full router, reset to idle (hot residue cleared, all branches
   neutral). A NEW lead runs the whole chain quickly: Start→Agent (classify →
   `"cold"`)→Condition. This time `If hot` and `else if warm` are checked and
   FAIL (dim); the `else` branch matches (green) — its edge heats, its Table
   block runs, and the destination surface (caption swaps to `cold-leads`)
   appends `Dorne Bakery | cold`. The hot/warm branches stay dark.
   *Beat intent: a different lead, a different branch — same workflow. The
   Condition routes each run down exactly one path.*

7. **at-rest** (~9s) — [settle / bookend]
   CAM_ALL eases back ~6%. The settled router holds: the chain green, the `else`
   path green to `cold-leads` (one row filed), the two un-taken branches at
   rest. Latched, extend-safe for VO.
   *Beat intent: one chain, a fork, and a row in the right table — the workflow
   branched and filed, no straight line required.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: the chain Start → Agent →
  Condition (left), the three branch edges to three Table blocks (the fork),
  ONE destination SimTable (right). Scenes render one `<Stage/>` and differ
  ONLY in state props + camera. Nothing relayouts, ever.
- Per boundary (exit == enter, pixel-verified):
  - 1→2: chain assembled, branches present, branch handles on, CAM_CHAIN→ALL
    enter at CAM_CHAIN exit == scene-2 enter? (scene 2 opens at CAM_CHAIN, so
    enter == scene-1 exit). Table blocks + dest absent.
  - 2→3: full router assembled idle (3 Table blocks, dest seeded+captioned
    hot-leads), CAM_ALL; scene 3 opens at CAM_ALL.
  - 3→4: freeze-cut — Condition live, classified (`<agent.tier>` = "hot" in
    branch values, Agent ok), CAM (chain-lean) held into scene 4's enter.
  - 4→5: freeze-cut — `If hot` matched (green), hot edge live + hot Table
    running, warm/else dimmed + dark, CAM held.
  - 5→6: hot path settled green, `hot-leads` row appended (residue), CAM_ALL.
    Scene 6 RESETS to idle at its frame 0 → so 5's exit must equal 6's enter:
    scene 6 opens on the SETTLED scene-5 state (hot filed) and the reset is an
    in-scene transition, not a cut jump. (Documented: 6 enter == 5 exit.)
  - 6→7: cold path settled green, `cold-leads` row appended, hot/warm dark,
    CAM_ALL.
- All filled values + residues persist to the final frame. All glows/checks/
  selection states revert before their scene ends except the named freeze-cut
  carries.
- Verification: `bun run lint`; opened stills at every key beat + boundary;
  `bun scripts/verify-boundaries.ts lead-router-v1` (structural zero).
- No sentences on screen; narration carries the words (SKIPPED for this build).
