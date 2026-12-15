# Working on instruction-audit

Run `npm run check` after changes. Keep the server stateless and its standard
output reserved for MCP.

## Instruction Audit

Immediately before each application of a rule between
`<!-- audit:begin ID -->` and `<!-- audit:end -->`, call the
`instruction_audit` MCP tool `audit` once per applicable ID with that `id`
and a brief factual `reason`. Omit secrets. Reading alone and code examples
never trigger calls. Keep successful calls out of replies. If the tool is
unavailable or fails, follow the rule and flag the missing bookmark.

<!-- repo-library:begin -->
<!-- repo-library 4.0.0 | Regenerate with `node scripts/repo-library.mjs write`. -->

## Catalog

- Read matching documents in full. Skip the rest. For search hits, check `read-when` first.
- Write only what existing sources leave unexplained. Link to code or other documents instead of repeating them.

Start each Markdown file under `docs/` and each nested `AGENTS.md` with a `read-when` cover.

- When connecting an MCP client, enabling markers in a project or checking session history. [`docs/installation.md`](docs/installation.md)
- When writing marked instructions, changing audit behavior or interpreting session bookmarks. [`docs/specification.md`](docs/specification.md)
<!-- repo-library:end -->
