# Working on instruction-audit

Use Node.js 22.12+ and Git. Run `npm run check` after changes.
Keep the script dependency-free and leave storage to the client.

## Instruction Audit

Immediately before applying a rule between `[audit:ID@version]` and
`[/audit]`, run this as a separate shell call from the project root:

```sh
node scripts/instruction-audit.mjs record ID@version 'brief factual reason'
```

Copy the exact ID and version you read. Pass the reason as one literal
argument. Omit secrets and private excerpts. Record once per applicable
ID per decision, including later turns. Reading and examples do not count.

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
- When installing, migrating or verifying instruction-audit or its review skill. [`docs/installation.md`](docs/installation.md)
- When marking rules, changing audit behavior or interpreting session bookmarks. [`docs/specification.md`](docs/specification.md)
<!-- repo-library:end -->
