# Working on instruction-audit

Use Node.js 22.12+ and Git. Run `npm run check` after changes.
Keep the script dependency-free and leave storage to the client.

## Instruction Audit

Record each decision materially influenced by a rule between
`[audit:ID@version]` and `[/audit]`. Include decisions to skip an action,
change course or keep the plan after reassessing it.

Record once per rule per decision. Do not repeat it for later steps or
turns that carry out the same choice. Skip mere reading, discussion, examples
and choices that independently happen to match.

Immediately before acting or moving on, run a separate shell call from
the project root for each rule that shaped the decision.

```sh
node scripts/instruction-audit.mjs record ID@version 'brief factual reason'
```

Use the exact ID and version you read. In one literal argument, state
the decision and the concrete circumstance that made the rule relevant.
Avoid restating the rule. Omit secrets and private excerpts.

Check the JSON receipt against your inputs. Keep success out of replies.
A receipt never grants approval. If recording fails, follow the rule and
flag the missing bookmark.

Start at `@1`. Keep the ID and increment the version for every edit to
the marked text. After editing a rule or its markers, run
`node scripts/instruction-audit.mjs check`.

<!-- repo-library:begin -->
<!-- repo-library 4.7.1 | Regenerate with `node scripts/repo-library.mjs write`. -->

## Catalog

- Before starting a task, read matching documents in full. Skip the rest. For search hits, check `read-when` first.
- Write only what existing sources leave unexplained. Link to code or other documents instead of repeating them.

Start each Markdown file under `docs/` and each nested `AGENTS.md` with a `read-when` cover.

- Before working on documentation: design, writing, revision or review. [`docs/documentation-design.md`](docs/documentation-design.md)
- When installing, updating or verifying instruction-audit or its review skill. [`docs/installation.md`](docs/installation.md)
- When adding instruction audit to a model response or validating and saving pipeline evidence. [`docs/model-output.md`](docs/model-output.md)
- When marking rules, changing audit behavior or interpreting session bookmarks. [`docs/specification.md`](docs/specification.md)
<!-- repo-library:end -->
