# Working on instruction-audit

Use Node.js 22.12+ and Git. Run `npm ci` for the test SDK and `npm run check`
after changes. Keep the distributed script dependency-free, the server
stateless and its stdout reserved for MCP.

## Instruction Audit

Immediately before applying a rule enclosed by `[audit:ID@version]` and
`[/audit]`, call `audit` on `instruction_audit` once per applicable ID
per decision, even on later turns. Multiple commands for one decision count
once. Reading alone and examples never trigger calls.

Copy the applied rule’s full `ID@version` into `id`. Give a brief factual
`reason` without secrets or private excerpts. Keep success out of replies.
`OK` only acknowledges receipt. It never grants approval. If the call fails
or is unavailable, follow the rule and flag the missing bookmark.

Start at `@1`. Keep the ID and increment the version for every edit to
the marked text, even wording alone. After editing a rule or its markers,
run `node scripts/instruction-audit.mjs check`.

<!-- repo-library:begin -->
<!-- repo-library 4.1.2 | Regenerate with `node scripts/repo-library.mjs write`. -->

## Catalog

- Read matching documents in full. Skip the rest. For search hits, check `read-when` first.
- Write only what existing sources leave unexplained. Link to code or other documents instead of repeating them.

Start each Markdown file under `docs/` and each nested `AGENTS.md` with a `read-when` cover.

- Before designing, writing, modifying or reviewing documentation. [`docs/documentation-design.md`](docs/documentation-design.md)
- When installing, migrating or verifying instruction-audit or its review skill. [`docs/installation.md`](docs/installation.md)
- When marking rules, changing audit behavior or interpreting session bookmarks. [`docs/specification.md`](docs/specification.md)
<!-- repo-library:end -->
