# Narration — workflows-v3 (draft for the director to massage)

Register: the gold KB script — clean condensed prose that explains what the
viewer is seeing. Calm and diagrammatic through the body; one brief lift at the
end. One tight sentence per scene.

## 1. the-workflow — min 9s

A workflow is how you build an AI system in Sim: a visual program of blocks, wired together, that runs from a trigger straight through to a response.

## 2. a-block-up-close — min 9s

Each block is a configured step — this Agent reads the incoming message, where `<start.input>` is a live reference to whatever the trigger received, and classifies it.

## 3. data-flows — min 10s

When the run starts, the Agent produces a category, and that one output flows by reference into every block downstream that needs it.

## 4. the-fan — min 9s

From there the run fans out: the Slack and Table blocks run in parallel on the result, the Table writes a new row, and both feed the Response.

## 5. one-run-logged — min 10s

Every run is recorded, so you can select any block and inspect exactly what it received and what it produced.

## 6. it-scales — min 9s

And the same primitives compose into bigger systems — add a few more blocks and the simple chain becomes a workflow that does far more, scaling with whatever you're building.
