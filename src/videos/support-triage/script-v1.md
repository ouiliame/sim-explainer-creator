# The Support-Triage Desk (v1) — support-triage

Registered as `support-triage-v1` (new video, nothing overwritten).
Cold-start build, port-don't-design: every block, color, label, and
value is grounded in the product registry; the only original layer is
motion. The arc is ported beat-for-beat from the #1-ranked **market-desk**
(same shape: board → desk assembles → wire by reference → arm the clock →
the schedule fires → ONE run at three scales → settle), swapping the
mechanism (prediction markets → support tickets) and adding the
agent-interior beat the market-desk teardown flagged as its one gap.

**The one idea:** a support-inbox triage desk is five Sim primitives
composed — a Table holds the incoming tickets (subject + body excerpt,
`category`/`urgency` empty), a Schedule fires every 15 minutes, a Parallel
container turns ONE triage lane (an Agent that classifies the ticket, then
a Table block that writes the classification back) into one instance per
ticket. The table IS the desk: `category` and `urgency` fill row by row as
the run completes. It classifies and records — it never replies.

**Macro arc (market-desk's loved shape, new mechanism):** the inbox
(known object: a Table) → the triage workflow assembles (known grammar) →
one reference wires the ticket batch to the lane (`<parallel.currentItem>`)
→ the Schedule arms → the schedule fires, and the REST OF THE VIDEO is
that one run at three scales: the fan (container) → one ticket end-to-end
seen INSIDE the agent (ChatPanel) → pull back for the batch landing →
the at-rest bookend.

**Run count: 1.** A single scheduled traversal spans scenes 5→8 through
three freeze-cuts. Scenes 1–4 are runless (assembly); scene 9 holds the
settled state of the same run.

**Honesty line:** the desk never sends a reply. The Agent writes a
`category` and an `urgency`; the Table block records them by ticket id.
Nothing on screen claims an email, a response, or an outbound action —
the only side effect drawn is the write-back into the inbox table.

## Grounding (product truth, re-derived 2026-06-13 from `_reference/sim`
submodule @ `79d98b39`)

- **Inbox table** = `SimTable` (verbatim app table-grid port, native ×2;
  same derivation as market-desk). Columns ticket / subject / category /
  urgency, 5 rows — ticket + subject pre-seeded, category + urgency EMPTY
  until the run writes them. Lowercase cell vocabulary (`billing` /
  `high` / `urgent`) follows the docs-verbatim lowercase status style.
- **Schedule block**: registry `apps/sim/blocks/blocks/schedule.ts` —
  name `Schedule`, bgColor `#6366F1`, subBlock titles verbatim
  `Run frequency` (line 28) and `Minute` (the hourly-mode short-input,
  line 55). Displayed value `Every 15 min` for the demo cadence;
  `Minute | 0`. Armed pill: green dot + `Every 15 min · Next: 2:15 PM`
  (cronstrue-style phrase + schedule-info caption format, same grammar
  as market-desk's SchedulePill).
- **Parallel container**: identity from
  `app/workspace/.../subflows/parallel/parallel-config.ts` — name
  `Parallel`, `SplitIcon`, bgColor `#FEE12B`, DARK glyph on the light
  chip (the product's luminance rule). Anatomy = the docs'
  preview-container-node port (the same DeskContainer surface market-desk
  ported and Phase-A-approved). Editor labels verbatim from
  `subflow-editor.tsx` / `use-subflow-editor.ts`:
  `Parallel Type` / `Parallel Each` / `Parallel Items`. Semantics: the
  collection is distributed one item per instance as
  `<parallel.currentItem>`; instances are isolated; result order is not
  guaranteed — the scrambled finish order is the docs' own sentence,
  drawn. THE CANVAS SHOWS ONE LANE; the fan is runtime animation only.
  Container user-named `Triage` (user-named blocks are product-legal).
- **Agent block** ("Classifier"): registry
  `apps/sim/blocks/blocks/agent.ts` — name `Agent`, subBlock titles
  `Messages` (line 88), `Model` (line 129). Model `claude-sonnet-4-6`
  (registry `defaultValue`, line ~133). Chip color = `--brand-agent`
  `#701ffc` (dark) per the CLAUDE.md known-drift correction — NOT the
  stale `var(--brand)` green #33C482. The Classifier takes NO external
  tools (classification is a pure reasoning act over the ticket); its
  Messages row resolves `<parallel.currentItem>` to the followed ticket.
- **Table block** ("Record"): registry
  `apps/sim/blocks/blocks/table.ts` — name `Table`, bgColor `#10B981`,
  operation label verbatim `Upsert Row` (`upsert_row`, line 195 — the
  honest write-or-refresh by ticket key), `Row Data (JSON)` (line 242)
  shown truncated as `{"category": "billing", …}` (truncation rule —
  the full write is simultaneously visible in the table row it lands in).
  Glyph = lucide `Table` (block-icons port; same as market-desk).
- **`category` / `urgency` provenance:** both are VALUES the lane writes
  (inside the truncated Row Data), not invented UI — the Agent decides
  the category from a fixed set (billing / bug / account / how-to) and
  an urgency (urgent / high / normal / low) per its Messages instruction
  (which lives in the agent's system prompt, not drawn). The only surface
  they live on is the real inbox table.
- ⟨pending⟩ (not shown on screen): real ticket ids/timestamps, real run
  durations, a real workspace's next-run timestamp. No run-record
  (OutputBundle) scene in v1 — additive later with a real run artifact.

## Batch-mode assumptions (each reversible; swap cost noted)

1. **Composed set piece, no single product source.** No docs example
   draws table + schedule + parallel + agent + table; the set piece
   composes the canonical rigs (table-over-chain frame, the schedule
   pill, the loops/market-desk container, the run grammar). Composition
   is the video's subject. Swap cost: n/a.
2. **Lane = Classifier (Agent) → Record (Table) inside the container.**
   The classification is the agent's act; the write is the only drawn
   side effect. Swap cost: medium (lane geometry).
3. **Inbox pre-seeded with ticket + subject; the run writes
   category / urgency.** The inbox exists before the run (the desk's
   standing object); Upsert refreshes by ticket key. ticket + subject
   stay static during the run. Swap cost: low (data + flip columns).
4. **Container named `Triage`.** User-named blocks are product-legal;
   inner references are `<parallel.*>` by definition. Swap cost: trivial.
5. **5 tickets / 5 runtime instances.** Five-row precedent; countable
   lanes. Swap cost: low (constants).
6. **Agent-interior beat (scene 7).** Because the AGENT is what's being
   taught here (it classifies — the lesson is the decision), scene 7 uses
   the `ChatPanel` zoom-aside per the CLAUDE.md hard rule and the
   market-desk teardown's flagged gap: the ticket as the user message →
   thinking dots → the category + urgency as the assistant answer, synced
   same-frame to the Classifier block beside it. The Classifier carries
   NO tool chips, so there are no tool-call rows — the chat shows the pure
   classification (input → reasoning → structured output). Swap cost:
   medium (it replaces market-desk's tool-chip-ring beat).
7. **Ghost lanes compact** (header-only Classifier→Record pairs) when the
   runtime fan is open — state rings carry their progress, the TABLE
   carries their results. Same reversibility as market-desk assumption 7.
8. **Plain ground, no canvas dots** — table-over-chain precedent
   (CanvasDots default-off).

## Motion language (Phase B contract)

Values live in rows and cells (`ResolvedTag` in the Classifier's
Messages and the ChatPanel; cell text dips in table cells); wires carry
light only (`WirePulse` outer, a smooth-step path pulse on the curved
inner fan wires). State via product language (blue live ring, green ok
ring, 0.35 dim, no chip rings since the Classifier has no tools). Fills
land as cell dips with the green output tint pulsing to a 0.35 residue;
the accumulating residue across category/urgency IS the inbox getting
triaged. The two `urgent`/`high` rows keep a full-strength urgency-cell
residue — the priority reads as color, not a word you must parse. No
sentences on the canvas; the only on-screen words are the chat turns and
the table cell VALUES.

## Locked scene list (~81s visual minimum)

1. **the-inbox** (~8s) — [assemble]
   Table-centered camera. The `tickets` grid assembles: header row
   (ticket / subject / category / urgency with type icons), five rows
   stagger in — ticket + subject filled, category/urgency empty. Row 1
   takes a brief product range selection and releases.
   *Beat intent: the inbox is a Sim table — five incoming tickets, their
   subjects, and two empty columns waiting for the desk to triage.*

2. **the-desk-takes-shape** (~12s) — [assemble + camera ease]
   Camera eases out; the table glides to the top. Below, the workflow
   assembles in flow order: Schedule (Run frequency `Every 15 min` /
   Minute 0) → edge → the Triage container (yellow Split chip, inner
   Start pill) — and inside it, ONE lane: inner wire → Classifier
   (Messages `<parallel.currentItem>` / Model claude-sonnet-4-6) → Record
   (Upsert Row / `{"category": …}`).
   *Beat intent: the desk is one workflow — a clock and a container
   holding a single triage lane: read the ticket, classify it, write it
   back.*

3. **wired-by-reference** (~7s) — [zoom-aside]
   Container takes the blue editing ring; world dims 0.35. Editor card:
   header (Split chip + Triage), `Parallel Type | Parallel Each`,
   `Parallel Items | <inbox.tickets>` — the tag glows. Card leaves, ring
   releases, world undims.
   *Beat intent: one reference wires the whole inbox to the lane — every
   ticket that comes in, the parallel triages it.*

4. **armed** (~5s) — [morph at state level]
   Blue ring lands on Schedule; the pill rises: green dot +
   `Every 15 min · Next: 2:15 PM`. Ring releases; pill stays.
   *Beat intent: deploy once and the desk triages the inbox on a clock,
   attended or not.*

5. **the-pull** (~9s) — [run, freeze]
   The Schedule ring lights ON ITS OWN; the pill's Next dips forward
   (2:15 PM → 2:30 PM — fired and re-armed). Pulse crosses the edge; IN
   SYNC the five ticket+subject rows light as one product selection range
   (the run reading the inbox; synchrony only). Range releases as the
   pulse reaches the container; the container's live ring comes on —
   HOLDS through the cut.
   *Beat intent: on the clock the schedule fires and hands the whole
   batch of open tickets to the triage desk.*

6. **the-fan** (~8s) — [freeze-cut continuation + runtime fan]
   Opens inside the held moment. Camera eases onto the container. The
   single lane fans five wide AT RUNTIME: four compact instances separate
   above/below the followed lane. The Start pill blips once; five pulses
   leave together; five Classifiers go live at the same moment; in the
   followed lane `<parallel.currentItem>` resolves to
   `[Double charge on invoice]`. HOLDS through the cut.
   *Beat intent: the parallel splits the batch — one instance per ticket,
   isolated, all starting at once.*

7. **one-ticket** (~13s) — [zoom-aside: the agent interior]
   Camera onto the followed lane; the Classifier block keeps its blue
   live ring and the rest of the world dims. The `ChatPanel` rises beside
   it: the ticket arrives as the user message (subject + body) → thinking
   dots → the Classifier answers with the structured classification
   (category `billing`, urgency `urgent`) — same frame the block flips ok.
   Pulse → Record goes live; camera eases back out in time to see the
   lane close its loop: row 4's category dips in `billing`, urgency fills
   `urgent` — green tint pulse decaying to residue (urgency cell keeps it
   strong). Other four instances still live. HOLDS.
   *Beat intent: one ticket end-to-end, seen INSIDE the agent — the
   ticket goes in, the model reads it, and a category + urgency come out.
   The row filling IS the classification being recorded.*

8. **the-batch** (~10s) — [the money shot]
   Full frame, steady camera. The remaining four instances finish in
   scramble order — each finish a pair: lane settles ok, category +
   urgency fill (`urgent`/`high` on the two pressing rows with a strong
   residue; `normal`/`low` on the rest). The inbox becomes a fully
   triaged board with the priority flags burning. Then the fan folds back
   to ONE lane, the container settles ok, and the chain settles green in
   causal order — Schedule, Triage.
   *Beat intent: the desk records its classifications row after row —
   order not guaranteed, every instance independent — and the pressing
   tickets flag themselves.*

9. **the-desk-at-rest** (~10s) — [settle / bookend]
   The settled frame holds: every row triaged, two priority flags, the
   chain green, the pill armed for the next run. Camera eases back ~6%
   and holds for VO.
   *Beat intent: fifteen minutes from now it does this again — the inbox
   is a self-triaging surface, and nothing was ever sent.*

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
  - 4→5: armed — pill `Next: 2:15 PM`, CAM_ALL.
  - 5→6: freeze-cut — container live ring ON; pill reads 2:30 PM; range
    released; CAM_ALL.
  - 6→7: freeze-cut — fan = 1, five instances live, followed tag
    resolved, container live, CAM_CONT.
  - 7→8: freeze-cut — fan = 1, followed lane ok, row 4 filled
    (billing / urgent + residue), chat gone, four ghosts live, container
    live, CAM_ALL.
  - 8→9: settled — fan folded to one lane, all rows filled with residue,
    chain green (Schedule/Triage ok), pill armed, CAM_ALL.
- Cell residues and filled values persist to the final frame. All
  selections, editing rings, resolutions, and the chat revert before
  their scene ends except the named freeze-cut carries.
- Verification: `bun run lint`; opened stills at every key beat;
  `bun scripts/verify-boundaries.ts support-triage-v1` (structural zero).
- No sentences on the canvas; narration is OUT OF SCOPE for this build
  (visual test only).
