# The Lead Router (v1) — lead-router

Registered as `lead-router-v1` (new video, nothing overwritten). The fork
lesson: a workflow doesn't have to be a straight line — a Condition picks
exactly ONE branch per run, and the others don't run. It classifies and
files; it never sends a message.

**The one idea:** a lead router is four Sim primitives composed — a Start
trigger receives an inbound lead, an Agent classifies it `hot` / `warm` /
`cold`, a Condition block forks on that class into three branches, and each
branch ends in a Table block that inserts the lead into a different table
(`hot-leads` / `warm-leads` / `cold-leads`). The teaching object is the
fork: the Condition lights exactly ONE branch (the matched class), its edge
heats and its Table writes a row, while the other two branches dim — checked
or skipped, never run.

**Macro arc (port the assemble→run→settle shape from market-desk, new
mechanism — a fork instead of a fan):** the chain assembles in flow order
(Start → Agent → Condition → three Tables) → zoom-aside on the Condition to
read its three branches → ONE run: a lead arrives, the Agent classifies it
(ChatPanel interior — the agent-anatomy beat) → the Condition evaluates and
exactly the `hot` branch matches → that branch's edge heats, its pulse
crosses, `hot-leads` inserts the row → the two unmatched branches dim →
settle on the routed state, then a coda that the next lead could take a
different branch.

**Run count: 1.** A single lead (`Acme Corp, ...`) traverses Start → Agent →
Condition → the `hot` Table across scenes 5→7 through two freeze-cuts (Agent
done/classified → Condition matched + branch live). Scenes 1–4 are runless
(assembly, the branch read). Scene 8 holds the settled run; scene 9 is the
"different lead, different branch" coda — the SAME set piece, a warm lead
lighting the middle branch, to make "exactly one branch per run" land by
contrast (no new geometry; state props only).

**Honesty line:** the router only classifies and files. The three terminal
blocks are Table `Insert Row` writes — no Slack, no Gmail, no Response block,
no message anywhere. The Condition's branch values are JS expressions over
the Agent's class output, exactly as the product writes them.

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`
@ `79d98b3`)

- **Start trigger**: registry `start_trigger.ts` — name `Start`, registry
  bgColor `#34B5FF`; the docs' authored examples (CLASSIFY_WORKFLOW,
  CONDITION_ROUTE_WORKFLOW) and `BLOCK_COLORS.start` use `#2FB3FF` for the
  preview-block chip — I use `BLOCK_COLORS.start` (#2FB3FF) for consistency
  with the docs preview the set piece imitates (drift noted in CLAUDE.md).
  Row title `Input` with value `Lead` — the authored CONDITION_ROUTE example
  shows `{ title: 'Input', value: 'Ticket' }`; ours is `Lead`.
  `hideTargetHandle` (it's the entry block).
- **Agent block** ("Classifier"): registry `agent.ts` — name `Agent`,
  bgColor `var(--brand)` → `BLOCK_COLORS.agent` (#33C482), glyph
  `AgentGlyphW`. SubBlock titles verbatim `Model`, `Messages`. Rows from the
  authored CLASSIFY_WORKFLOW: `Model | claude-sonnet-4-6`,
  `Messages | Classify <start.input>` (the `<start.input>` reference resolves
  to the lead in the run beat via `ResolvedTag`). No tool chips — this agent
  reasons, it doesn't call tools.
- **Condition block**: registry `condition.ts` — name `Condition`, bgColor
  `#FF752F` (= `BLOCK_COLORS.condition`), glyph `ConditionGlyphW`. Branches
  render as `SimBlock.branches` (the docs' preview-block-node branch anatomy,
  already ported into `SimBlock`): each branch is a label/value row with its
  OWN source handle; the header source handle is suppressed when branches
  exist. Branch labels follow the product's `If` / `else if` / `else`
  convention (CONDITION_ROUTE_WORKFLOW uses exactly `If` / `else`; the docs
  have no 3-way example, so the third label `else if` is the product's own
  next rung, used between If and else). Branch values are JS expressions over
  the classifier output, the product's own syntax (condition.ts bestPractices:
  "referencing the outputs of previous blocks using <> syntax"):
  - `If` → `<classifier.class> === 'hot'`
  - `else if` → `<classifier.class> === 'warm'`
  - `else` (no value; product renders `-`)
  The `else` branch is the catch-all (cold). The Agent's output field is
  ⟨authored⟩ `class` — the registry's agent output is freeform JSON; `class`
  is the demo schema (off-screen except inside the JS expression, which is the
  product's own reference syntax).
- **Three Table blocks**: registry `table.ts` — name `Table`, bgColor
  `#10B981` (= `BLOCK_COLORS.table`), glyph `TableGlyphW` (lucide Table, the
  market-desk port). Operation label verbatim `Insert Row` (`insert_row`,
  registry options line 194). Table-selector subBlock title verbatim `Table`
  (line 210); values are the three target table names `hot-leads` /
  `warm-leads` / `cold-leads`. Named after their branch — `Insert Hot` /
  `Insert Warm` / `Insert Cold` (user-named blocks are product-legal). Each
  `hideSourceHandle` (terminal). The matched Table's row write lands in a
  small `OutputBundle`-style inspector? NO — there is no destination table
  surface on canvas; the write is shown as the Table block going live→ok with
  its `Insert Row` row glowing (the row is the value; the actual rows live in
  a Tables page not modelled here). ⟨pending⟩: the destination tables' real
  columns/rows — kept OFF screen (no table-grid surface; this video is the
  workflow graph, not the Tables page).
- ⟨pending⟩ (not shown): real lead payload fields beyond name, the
  destination Tables' grids, real run durations. The ChatPanel classify aside
  shows only what's grounded: the user message = the lead, the assistant
  bubble = the class.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source for the full graph.** The
   docs draw a 2-way CONDITION_ROUTE (If/else, two targets); ours is the
   3-way generalization (If/else if/else, three Table targets). Composition
   is the subject. Swap cost: n/a.
2. **Classifier = Agent, no tools.** Classification is the agent reasoning
   over the lead; the ChatPanel shows user(lead) → thinking → assistant(class)
   with no tool rows (this agent calls nothing). Swap cost: low (chat items).
3. **Terminal blocks = Table `Insert Row`, three of them.** The lesson is
   "files it" — the honest write op is Insert into the per-class table. No
   message block anywhere (the explicit constraint). Swap cost: medium (block
   identity + Insert row values).
4. **One branch matches per run (hot).** The run classifies the demo lead
   hot; the `If` branch matches (green), `else if`/`else` dim (not taken).
   The matched branch's edge + Table run; the others stay idle. Swap cost:
   low (which branch index matches).
5. **Scene 9 coda: a second lead lights the middle branch (warm).** Same
   geometry, state props only — `else if` matches, the warm Table runs, the
   others dim. Drives home "exactly one, and it can differ." Swap cost: low.
6. **Branch labels If / else if / else, values JS over `<classifier.class>`.**
   Product convention; the third label is the product's own rung. Swap cost:
   trivial (label strings).
7. **No destination-table grid on canvas.** The write shows as the Table
   block's live→ok + its Insert row; the actual rows live on a Tables page out
   of scope. Avoids inventing a surface (hard rule: outputs only in real
   surfaces; the block's own row IS the real surface here). Swap cost: n/a.
8. **Plain `#1b1b1b` ground, no canvas dots** (default-off per the harness).

## Motion language

Values live in rows: the Start `Input | Lead`, the Agent `Messages` tag
(`<start.input>` glowing then resolving to the lead in the run), the Table
`Insert Row` rows. Wires carry light only (`WirePulse` / `SimEdgePath`
progress + heat). State via product language: blue editing/live ring, green
ok ring, red never used (no failures here), 0.35 dim on un-taken branches,
branch `match` green tint on the matched branch, `handleGlow` on the matched
branch's handle. The Condition fork is the focal object: the matched branch
glows then matches (green), its handle lights, its edge heats and pulses, its
Table writes; the two other branches dim to 0.35 (`branch.dim`). The
agent-anatomy beat uses the `ChatPanel` interior beside the dimmed Agent
block (user message = the lead → thinking dots → assistant bubble = `hot`),
synced same-frame to the Agent block's live→ok. No sentences on screen,
no state words.

## Locked scene list (~74s visual minimum)

1. **the-router** (~7s) — [assemble]
   CAM_CHAIN (whole graph framed). The chain assembles in flow order: Start
   (`Input | Lead`) → edge → Agent "Classifier" (`Model claude-sonnet-4-6`,
   `Messages Classify <start.input>`) → edge → Condition (three branches
   `If`/`else if`/`else`) → three branch edges fan down/across to the three
   Table blocks (`Insert Hot`→hot-leads, `Insert Warm`→warm-leads,
   `Insert Cold`→cold-leads). Everything idle.
   *Beat intent: a lead router is one workflow — receive, classify, fork into
   three, file each lead in its own table.*

2. **three-branches** (~7s) — [zoom-aside on the Condition]
   World dims 0.35 except the Condition; blue editing ring on it. The three
   branch rows read one at a time (`branch.glow` sweeping If → else if → else),
   each value visible: `<classifier.class> === 'hot'`, `=== 'warm'`, `else`.
   Ring releases, world undims.
   *Beat intent: the Condition is the fork — three branches, each a simple
   test on the class, each wired to its own table.*

3. **the-lead** (~6s) — [the input arrives]
   CAM_CHAIN. The Start block takes a live ring; the lead appears as the
   resolved input — the Start `Input` row value dip-swaps `Lead` →
   `Acme Corp · 250 seats` (DipSwap; the concrete inbound payload). Pulse
   leaves Start across edge 1 toward the Agent; Agent goes live — HOLDS
   through the cut.
   *Beat intent: a real lead comes in — the trigger fires and hands it to the
   classifier.*

4. **classify** (~11s) — [agent-anatomy: ChatPanel interior, freeze-cut
   continuation]
   The Agent block dims; the `ChatPanel` opens beside it (zoom-aside grammar).
   User message = the lead (`Acme Corp · 250 seats · "need a demo this week"`)
   → thinking dots → assistant bubble resolves: `hot`. Synced SAME FRAME: the
   Agent block's `<start.input>` Messages tag resolves to the lead, then the
   block flips live→ok as the assistant bubble lands. Chat closes; the Agent's
   ok ring HOLDS through the cut. Pulse leaves the Agent toward the Condition.
   *Beat intent: inside the classifier — it reads the lead and decides one
   word, `hot`. That one word is what the fork branches on.*

5. **the-fork** (~10s) — [the run, the money beat: exactly one branch]
   CAM_CHAIN, lean slightly toward the Condition. The pulse arrives; the
   Condition goes live. Its three branches are CHECKED top-down (`glow` sweeps
   If → else if → else, ~0.4s apart) — then `If` MATCHES: green `branch.match`
   latches on the `If` row, its `handleGlow` lights, while `else if` and
   `else` DIM to 0.35 (`branch.dim`) — not taken. The matched branch's edge
   heats and a pulse crosses to `Insert Hot`. HOLDS through the cut (If matched,
   others dim, branch pulse mid-flight).
   *Beat intent: the Condition tests the branches in order and exactly one
   matches — `hot`. The other two don't fire. A fork picks one path.*

6. **files-it** (~9s) — [freeze-cut continuation: the write]
   Opens inside the held moment. The `Insert Hot` Table block goes live as the
   branch pulse is absorbed; its `Insert Row` / `hot-leads` rows glow with the
   green output tint; the block settles ok. The two un-taken Tables
   (`Insert Warm`, `Insert Cold`) stay dimmed 0.35 — they never ran. The
   matched branch keeps its green; the Condition settles ok.
   *Beat intent: the matched branch files the lead — one Insert into
   `hot-leads`. The other two tables are untouched; their branches never ran.*

7. **routed** (~8s) — [settle / bookend of run 1]
   CAM_CHAIN, ~5% ease-back. The settled routed state holds: Start ok, Agent
   ok, Condition ok with the `If` branch green + matched, the `hot` edge
   green, `Insert Hot` green/ok, the `else if`/`else` branches + their Tables
   dimmed. Latched.
   *Beat intent: one lead, one path — classified hot, filed in hot-leads, the
   rest of the graph quiet.*

8. **a-different-lead** (~9s) — [coda: contrast, same set piece]
   CAM_CHAIN. The graph resets to idle (all branches un-dimmed, all blocks
   neutral) over a brief beat, then a SECOND lead runs fast: Start live → Agent
   ok (Messages tag resolves to `Globex · trial signup`, assistant in a small
   re-opened chat says `warm`) → Condition live → branches checked → this time
   `else if` MATCHES (green), `If` and `else` dim → `Insert Warm` runs into
   `warm-leads` → settle. The fork picked the MIDDLE path.
   *Beat intent: a different lead takes a different branch — still exactly one.
   The fork isn't a fixed road; it chooses per run.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: Start → Agent → Condition
  (top axis), three Table blocks stacked right of the Condition (top = hot,
  mid = warm, bottom = cold), three branch edges from the Condition's three
  branch handles to the three Tables. Scenes render one `<Stage/>` and differ
  ONLY in state props + camera. Nothing relayouts, ever.
- The ChatPanel (scenes 4, 8) is a viewport-space sibling overlay over the
  dimmed Agent (zoom-aside grammar; no connector lines). It does not move the
  graph geometry.
- Per boundary (exit == enter, pixel-verified):
  - 1→2: chain assembled idle, CAM_CHAIN.
  - 2→3: same (card/ring gone, branches un-glowed, world undimmed).
  - 3→4: freeze-cut — Start ok, lead resolved in Start row, Agent live,
    pulse1 absorbed; CAM_CHAIN. Scene 4 opens with the same (Agent live, chat
    about to slide in).
  - 4→5: freeze-cut — Agent ok, chat gone, pulse2 mid/absorbed toward
    Condition; CAM_CHAIN.
  - 5→6: freeze-cut — Condition live, `If` matched (green), `else if`/`else`
    dimmed, branch-hot pulse mid-flight; CAM_CHAIN (lean held).
  - 6→7: settled run 1 — Insert Hot ok, hot branch green, others dim,
    Condition ok; CAM_CHAIN.
  - 7→8: scene 8 opens on the same settled state, then resets — the
    boundary frame (last of 7 == first of 8) is the settled routed state;
    8's reset begins AFTER frame 0.
- Cell glows / matched-branch green / dims persist within a run; scene 8's
  reset is internal (after its frame 0).
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts lead-router-v1` (structural zero).
- No sentences on screen; narration (skipped this build) would carry words.
