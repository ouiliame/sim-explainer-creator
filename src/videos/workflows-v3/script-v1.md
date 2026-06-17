# workflows-v3 — locked visual script (v1)

**Topic.** *Workflows: where AI systems become executable.*
**One idea.** A workflow is Sim's core executable unit — a visual program of
blocks that moves data, runs logic, calls AI, and produces inspectable outputs.

**Running example (the one set piece).** A single workflow on the builder canvas:

```
Start (Trigger) ─▶ Agent (Classify) ─┬─▶ Slack   ─┐
                                      └─▶ Table   ─┴─▶ Response
```

A fan **A → {B, C} → D**: the Agent classifies the incoming message, then BOTH
the Slack block and the Table block run on its result (parallel branches), and
both feed the Response. This is the whole machine; every scene is the same
`<Stage/>` at different camera + state props (market-desk rig discipline: one
geometry in `layout.ts`, scenes change only props/camera, never relayout).

**Register.** CALM / DIAGRAMMATIC body; one brief HYPE scale-up at the very end.
Real Sim surfaces only (SimBlock chain, SimTable, OutputBundle). No floating
labels, no abstract chips on the canvas.

**Timing.** Authored durations are visual minimums; `vo-sync` re-times each scene
to its narration (extend-only). Tight: 6 scenes, no dead holds, ~one short
narration sentence per scene.

---

## Grounding table (every on-screen string traces to product truth)

All from `docs/sim-block-schemas.md` (re-derived) + `BLOCK_COLORS`:

| surface | value | source |
|---|---|---|
| Start block | name `Start`, color `#34B5FF`, StartGlyph | `start_trigger` bgColor, triggers.available chat/manual/api |
| Start row | `Inputs` · `Customer message` → `I want a refund` | `start_trigger` inputFormat; canon run input |
| Agent block | name `Agent`, color **`#33C482` (GREEN, not purple)**, AgentGlyph | `agent` bgColor `var(--brand)` = #33c482 |
| Agent rows | `Model` · `claude-sonnet-4-6` ; `Messages` · `Classify <start.input>` ; `Format` · `category` | `agent` subblocks model (default), messages, responseFormat → field `category` (read at root) |
| Agent output ref downstream | `<agent.category>` | responseFormat top-level property read at root (best-practice) |
| Slack block | name `Slack`, color `#611f69`, SlackGlyph | `slack` bgColor |
| Slack row | `Channel` · `#support` ; `Text` · `New <agent.category> ticket` | slack `send` op: channel, text |
| Table block | name `Table`, color `#10B981`, TableGlyph | `table` bgColor |
| Table row | `Operation` · `Insert Row` ; `Data` · `<agent.category>` | table `insert_row` op (data req) |
| Response block | name `Response`, color `#2F55FF`, ResponseGlyph | `response` bgColor |
| Response rows | `Status` · `200` ; `Data` · `<agent.category>` | response status (default 200), data |
| Table grid | cols `id` · `message` · `category` ; row written `I want a refund` / `billing` | demo records (Table data); category = canon classification |
| run value | message `I want a refund` → category `"billing"` | series canon |
| Logs panel | `Start 18ms · Agent 1.2s · Slack 240ms · Table 95ms · Response 4ms` | OutputBundle run-record (representative durations, real run shape) |
| Agent output tree | `category: string` · `tokens: object` · `toolCalls: array` | `agent` OUTPUTS (+ responseFormat field at root) |

Marked deviation: the outro adds two extra blocks (a second Agent, a Knowledge
block) to *one richer workflow* — a reversible illustration of the documented
"compose more blocks" behavior, in the world's block grammar. Recorded here.

---

## Scene list (the contract — each entry describes its VISUAL, not its VO)

### 1 — `the-workflow` · archetype: **assemble** (≈ 9s)
Camera `CAM_ALL` (whole set piece). The five blocks assemble in flow order via
`chainAssembly` for the spine (Start → Agent) and `fanAssembly` for the fan
(Agent → {Slack, Table} → Response): block fades in, its edge draws toward the
next, the next lands at the tip (edge never hangs). Header-only-ish blocks at
rest. The frame ends balanced: the whole visual program, still. *Idea: a
workflow is a visual program of connected blocks.*

### 2 — `a-block-up-close` · archetype: **zoom-aside (config)** (≈ 9s)
Camera eases to `CAM_AGENT` (the Agent, hero-framed). The Agent's config rows
reveal under a blue selection ring: `Model` · `claude-sonnet-4-6`, then
`Messages` · `Classify <start.input>` (the `<start.input>` Tag glows — it's a
live reference, not literal text), then `Format` · `category`. The other blocks
sit dimmed (0.35). *Idea: blocks are configured units; a trigger starts the run,
the Agent's fields are its program.* (Start carries the trigger badge so "trigger
= entry point" is on screen.)

### 3 — `data-flows` · archetype: **run (handoff) + freeze** (≈ 10s)
Back to `CAM_ALL`. The run begins: `Customer message` dips to `I want a refund`
in Start, Start blips, a pulse crosses to the Agent, the Agent goes live; its
`category` output resolves. Then the SAME `<agent.category>` reference resolves
**downstream** — it glows in the Slack `Text` row and the Table `Data` row and
the Response `Data` row (one output, referenced in three places). Holds. *Idea:
one block's output flows by reference to every block that needs it.*

### 4 — `the-fan` · archetype: **fan run (A→{B,C}→D)** (≈ 9s)
Camera holds `CAM_ALL` (or eases slightly toward the fan). From the live Agent,
TWO pulses leave **together** down both fan edges (Agent→Slack, Agent→Table);
Slack and Table both go live on the same frame (synchrony = structural, one
clock). Table writes a row into the SimTable (`cellTint` output-green inside the
cell, decaying to residue — never an overlay). Then both branches' edges pulse
into Response; Response goes live; the chain settles green in causal order.
*Idea: execution flows — branches run in parallel, then converge.*

### 5 — `one-run-logged` · archetype: **logs / block-inspection** (≈ 10s)
Camera eases to `CAM_RUN` — the chain slides up (band 1) and the `OutputBundle`
run inspector rises below it (band 2): Logs column (Start/Agent/Slack/Table/
Response with real durations) beside the Output tree. Selecting the **Agent** log
row rings it AND the Agent block above (two surfaces in sync, no connector line);
its Output tree shows `category: string · tokens: object · toolCalls: array`.
*Idea: every run is recorded; you select any block and inspect its real input/
output.* This replays the scene-3/4 run as data — no fresh run conjured.

### 6 — `it-scales` · archetype: **scale-up outro (HYPE)** (≈ 9s)
The brief energy beat. Camera eases back to `CAM_OUT` (the whole board, smaller —
"one node in a bigger system"). Two new blocks swap in (a second Agent + a
Knowledge block) growing into the workflow by width/fade, edges drawing to them —
the simple chain becomes a richer system, same primitives. A compressed run blip
sweeps the now-larger graph once. Hold on the balanced, fuller workflow.
*Idea: simple primitives compose into complex systems; the platform scales with
your ambition.*

---

## Run economy
- **One run**, shown three ways: handoff (s3) → fan execution (s4) → logged record
  (s5). Scenes 3-4 are the live run; scene 5 replays it as data. Scene 6's blip is
  a compressed re-run of the enlarged graph (recap energy, not a new teach).
- Resolutions revert to template rest at each non-freeze scene end so boundaries
  are clean (s3→s4 is the one carried freeze: live Agent + resolved refs persist).

## Continuity contract
Every scene renders the SAME `<Stage/>`; geometry from `layout.ts`. Boundaries are
pixel-stable by construction (only camera + state props differ). The fan ghost
discipline isn't needed here — both branches are REAL, persistent blocks on the
canvas (Slack and Table are authored, not runtime instances), so they're drawn at
their fixed `layout.ts` slots in every scene.
