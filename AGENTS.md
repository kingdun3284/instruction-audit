# Working on instruction-audit

Use Node.js 22.12+ and Git. Run `npm ci` on first setup and `npm run check`
after changes. Keep the server stateless and reserve stdout for MCP.

## Instruction Audit

Immediately before applying a rule enclosed by `<!-- audit:begin ID -->` and
`<!-- audit:end -->`, call `audit` on `instruction_audit` once per applicable ID
per decision, even on later turns. Multiple commands for one decision count
once. Reading alone and examples never trigger calls.

Pass the exact `id` and a brief factual `reason` without secrets or private
excerpts. Keep success out of replies. `OK` acknowledges receipt only and
never grants approval. If unavailable or unsuccessful, follow the rule and
flag the missing bookmark.

After changing audit markers, run `node scripts/instruction-audit.mjs check`.

<!-- repo-library:begin -->
<!-- repo-library 4.1.2 | Regenerate with `node scripts/repo-library.mjs write`. -->

## Catalog

- Read matching documents in full. Skip the rest. For search hits, check `read-when` first.
- Write only what existing sources leave unexplained. Link to code or other documents instead of repeating them.

Start each Markdown file under `docs/` and each nested `AGENTS.md` with a `read-when` cover.

- Before designing, writing, modifying or reviewing documentation. [`docs/documentation-design.md`](docs/documentation-design.md)
- When installing instruction-audit or verifying an existing installation. [`docs/installation.md`](docs/installation.md)
- When marking rules, changing audit behavior or interpreting session bookmarks. [`docs/specification.md`](docs/specification.md)
<!-- repo-library:end -->
