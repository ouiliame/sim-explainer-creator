# The Lead Router (v1) — lead-router

Registered as `lead-router-v1` (new video, nothing overwritten). Built
from the new-explainer pipeline. The thesis is **the fork**: a workflow
doesn't have to be a straight line — a Condition picks exactly one
branch per run, and the others don't run.

**The one idea:** a lead router is five Sim primitives composed — a
Start trigger receives an inbound lead, an Agent classifies it as
hot / warm / cold, and a Condition block routes it down one of three
branches, each an Insert-Row Table write into a different table
(`hot-leads` / `warm-leads` / `cold-leads`). It classifies and files;
it does NOT send messages. The lesson lives in the Condition: three
branch rows, three source handles, three lanes — but on any one run a
single branch matches and runs, and the other two stay dark.

**Macro arc (market-desk's loved shape, new mechanism — a fork not a
fan):** the workflow assembles in flow order (Start → Classify →
Condition → the three Table lanes) → the Condition's branch rows are
read by reference (the classification wires the routing) → the run
fires: the lead enters, Classify produces its `tier`, the Condition
evaluates top-to-bottom and the `hot` branch matches → ONLY the hot
lane runs and writes its table; the other two branches dim and stay
dark → the destination table shows the lead landing as a row → settle.

**Run count: 1.** Scenes 1–3 are runless (assembly, the empty
destination table, wiring the branches). Scene 4 arms/fires; scenes
4→6 are that one run at the chain, the Condition, and the table. Scene
7 holds the settled router. The fork is shown once, honestly: one
branch lights, two go dark.

**Honesty line:** the router never messages a lead. Each branch is a
Table `Insert Row` — the lead is filed, not contacted. The Condition
picks exactly ONE branch (the product's if/else-if/else semantics:
first matching branch wins; the rest are not evaluated/run). The two
unmatched lanes never light, never write — their tables stay empty.

## Grounding (product truth, re-derived 2026-06-13 from the staging
checkout `_reference/sim`)

- **Start block**: registry `start_trigger.ts` — name `Start`, bgColor
  `#34B5FF` (registry; the docs' preview uses the slightly different
  `#2FB3FF`, and BLOCK_COLORS.start in SimBlock.tsx is `#2FB3FF` — the
  rig uses the component constant, consistent with the docs' authored
  CLASSIFY/CONDITION_ROUTE examples). subBlock title `Inputs`
  (input-format); displayed row `Input | Inbound lead` follows the
  docs' authored CONDITION_ROUTE_WORKFLOW (`Input | Ticket`) and
  CLASSIFY_WORKFLOW (`Input | Customer message`) row grammar. Target
  handle hidden (entry block).
- **Agent block** ("Classify"): registry `agent.ts` — name `Agent`,
  bgColor `#33C482` (BLOCK_COLORS.agent), subBlock titles `Model`,
  `Messages`. Model `claude-sonnet-4-6` (docs CLASSIFY_WORKFLOW
  authored value, verbatim). Messages `Classify <start.input>` (docs
  CLASSIFY_WORKFLOW verbatim). No tools — classification is the agent's
  own output, no external tool call (so no ChatPanel tool-call beat is
  needed; the lesson is the fork, not the agent interior). The agent's
  output is `<classify.tier>`, which the Condition reads.
- **Condition block**: registry `condition.ts` — name `Condition`,
  bgColor `#FF752F` (BLOCK_COLORS.condition), glyph ConditionGlyphW
  (ConditionalIcon port, in SimBlock.tsx). The subBlock is a
  `condition-input` that renders branch rows; the product labels them
  `if` / `else if` / `else` (first / middle / last — verified in
  condition-input.tsx:399,730). Branch values are JS expressions
  referencing prior outputs via `<>` syntax (registry bestPractices;
  docs CONDITION_ROUTE_WORKFLOW value `<start.priority> === 'high'`).
  Our three branches:
    - `if`      → `<classify.tier> === 'hot'`
    - `else if` → `<classify.tier> === 'warm'`
    - `else`    → (no value; the product renders `-` for the else row)
  Each branch row has its OWN source handle (SimBlockBranch); the
  header source handle is suppressed (docs preview-block-node:
  showHeaderSource = !hideSourceHandle && !hasBranches).
- **Table blocks** (3×, the branch targets): registry `table.ts` —
  name `Table`, bgColor `#10B981` (BLOCK_COLORS.table), glyph
  TableGlyphW (lucide Table, the docs/module-2 port). Operation
  `Insert Row` (`insert_row`, registry options line ~195 — the honest
  write op for filing a new lead, vs Upsert which is refresh-by-key).
  `Row Data (JSON)` shown truncated `{"lead": <start.input>, …}`
  (module-5 truncation rule). User-named `Hot leads` / `Warm leads` /
  `Cold leads` (user-named blocks are product-legal; the Table row
  `Table | hot-leads` names the destination table).
- **Destination table** (the `hot-leads` surface): `SimTable`
  (verbatim app table-grid port, native ×2). Columns
  `lead / company / tier`, pre-seeded with prior hot leads; the run's
  Insert Row appends ONE new row (the lead just routed). Lowercase
  cell vocabulary. The table changes ONLY when the Hot leads block
  runs (Sim-is-not-realtime; effect has a drawn cause).
- ⟨pending⟩ (not shown): real lead ids/timestamps, real table ids,
  the agent's full system prompt. No OutputBundle scene in v1.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws Start + Agent + Condition(3-way) + 3 Tables; the set piece
   composes the canonical rigs (SimBlock chain + branch rows +
   SimTable). The CONDITION_ROUTE_WORKFLOW (2-way) is the nearest
   authored source; we extend it to 3 branches (product-legal —
   condition-input supports N). Swap cost: n/a.
2. **The matched branch is `hot`.** The demo lead classifies hot, so
   the `if` branch (top) runs. Authored choice — any branch could win;
   hot reads as the clear "this one fired" while the other two dim.
   Swap cost: low (constants: which lane lights, which table fills).
3. **One destination table shown filling (hot-leads).** The other two
   Table blocks are drawn (they're real branch targets) but their
   tables are not shown — the run only writes one, so only one fills.
   Showing all three empty tables would be noise for zero story. Swap
   cost: low (geometry: add two table surfaces).
4. **3 branches / 3 lanes.** Hot/warm/cold is the topic's own count.
   Countable lanes; the three branch rows make the count a configured
   fact. Swap cost: trivial.
5. **No Schedule/trigger arming.** Unlike market-desk (scheduled), the
   lead arrives inbound; the run is fired manually in scene 4 (a play
   on the Start block, no pill). Swap cost: trivial.
6. **Plain `#1b1b1b` ground, no canvas dots** (default-off).

## Motion language

Values live in rows (the Condition's branch values; the Classify
output resolving; the Table Row Data) and in the destination table's
cells; wires carry light only (WirePulse on the chain + branch edges).
State via product language: blue live ring, green ok ring, 0.35 dim,
green branch `match` tint on the chosen branch, dim on the two
unchosen. The FORK is the money beat: the Condition evaluates, the
matched (`hot`) branch row takes a green match tint and its handle
glows, its lane pulse fires and lights its Table; the two unmatched
branch rows dim to 0.35 and their lanes/Tables stay dark (no pulse,
no ring) — exactly-one-branch shown as color, never a word.

## Locked scene list (~70s visual minimum)

1. **the-router-assembles** (~14s) — [assemble + camera ease]
   CAM_ALL. The workflow builds in flow order: Start (Input | Inbound
   lead) → edge → Classify (Model claude-sonnet-4-6 / Messages
   Classify <start.input>) → edge → Condition (three branch rows: if
   <classify.tier> === 'hot' / else if … 'warm' / else) — and from its
   three source handles, three edges fan to three Table blocks (Hot
   leads / Warm leads / Cold leads, each Insert Row / Row Data).
   *Beat intent: a lead router is five blocks — receive, classify, and
   a Condition that forks to three Table writes.*

2. **the-empty-table** (~7s) — [zoom-aside, freeze the geometry]
   World dims 0.35; camera leans toward the Hot leads block. Beside it
   (zoom-aside) the `hot-leads` destination SimTable: columns
   lead/company/tier, a few prior hot rows pre-seeded, the last row
   empty — the surface this branch writes to.
   *Beat intent: each branch files into a real table; here's the one
   the hot branch writes.*

3. **wired-by-reference** (~9s) — [zoom-aside]
   Condition takes the blue editing ring; world dims 0.35. The three
   branch rows read by reference: each `<classify.tier>` tag glows in
   turn (if/else-if), then releases. Ring releases, world undims.
   *Beat intent: the routing is one reference — the Condition reads the
   classifier's tier and branches on it.*

4. **the-lead-arrives** (~9s) — [run, freeze]
   CAM_ALL. The Start block fires on its own (blue ring, no incoming
   pulse — the inbound lead). Pulse crosses edge 1; Classify goes live;
   in sync the Messages `<start.input>` reference resolves to the lead
   `[Acme Corp — 250 seats, eval now]`. Classify settles ok; pulse
   crosses edge 2 into the Condition; Condition live ring latches —
   HOLDS through the cut.
   *Beat intent: a lead comes in, the agent classifies it, and the
   result heads into the Condition.*

5. **the-fork** (~12s) — [the money shot]
   Camera leans onto the Condition. It evaluates top-to-bottom: the
   `if` branch's `<classify.tier>` resolves to `hot` and the row takes
   a green match tint, its source handle glows; the `else if` and
   `else` rows dim to 0.35 (checked, not matched / not reached). ONE
   pulse leaves the matched handle down the hot lane; the other two
   lanes stay dark. The two unmatched Table blocks dim. HOLDS.
   *Beat intent: the Condition picks exactly one branch — hot matches,
   so only the hot lane runs; warm and cold don't.*

6. **the-write** (~9s) — [run continuation + table fill]
   Camera eases back to frame the Hot leads block beside its table.
   The hot lane's pulse reaches the Hot leads Table block; it goes live
   then ok (Insert Row); 0.7s later the destination table's empty row
   fills with the routed lead — green output tint pulsing to residue.
   The two dark lanes/tables stay untouched.
   *Beat intent: the hot branch writes its table — the lead is filed,
   and only that one table changed.*

7. **the-router-at-rest** (~10s) — [settle / bookend]
   CAM_ALL, ~5% ease-back. The settled frame: chain green (Start /
   Classify / Condition ok), the hot lane green with its row filled,
   the warm/cold branches + Tables still dimmed and dark. Holds for VO.
   *Beat intent: one lead, one branch, one write — the fork resolved.*

## Continuity contract

- **One set piece**, all geometry in `layout.ts`: Start → Classify →
  Condition (left chain), three Table blocks at three lanes (right),
  the `hot-leads` SimTable as a zoom-aside beside the Hot leads block.
  Scenes render one `<Stage/>` (scenes/_rig.tsx) and differ ONLY in
  state props + camera. Nothing relayouts, ever.
- Per boundary (exit == enter, pixel-verified):
  - 1→2: chain + three lanes assembled idle, CAM_ALL.
  - 2→3: same (table aside gone, camera back to CAM_ALL).
  - 3→4: same (card gone, ring released, CAM_ALL).
  - 4→5: freeze-cut — Classify ok, Condition live ring ON, Messages
    resolved, CAM_ALL.
  - 5→6: freeze-cut — hot branch matched (green tint + handle glow),
    warm/cold rows dimmed, hot lane pulse done, two Tables dimmed,
    Condition live; camera leaning to the table.
  - 6→7: settled — hot Table ok, destination row filled with residue,
    chain green, warm/cold dark, CAM_ALL.
- Cell residue + filled value persist to the final frame. Editing
  rings, glows, and the Messages resolution that should revert do so
  before their scene ends except the named freeze-cut carries (the
  Messages resolution and the branch match PERSIST — they're facts of
  this run).
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts lead-router-v1` (structural zero).
- No sentences on screen; narration carries the words (skipped in v1
  per the build mandate).
